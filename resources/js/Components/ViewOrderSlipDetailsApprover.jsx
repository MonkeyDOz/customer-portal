import Layout from '@/Layouts/Layout'
import { Button } from "@/Components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/Components/ui/table"
import {
  ArrowLeft,
  Check,
  X,
  Printer,
  Download,
  FileText,
  History,
  Users,
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Components/ui/dialog'
import api from '@/lib/api'

const csrfToken = typeof document !== 'undefined'
  ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  : null

// Get status display value (align with backend mapping)
const getStatusDisplay = (orderSlip) => {
  if (!orderSlip) return 'Pending'
  const statusId = Number(orderSlip.status_id)
  const statusFromObject = orderSlip.status?.status_name || orderSlip.status?.name
  const statusFromString = typeof orderSlip.status === 'string' ? orderSlip.status : null

  const mapById = (id) => {
    switch (id) {
      case 1: return 'NEW'
      case 2: return 'APPROVED' // backend maps ongoing to approved for UI
      case 3: return 'APPROVED'
      case 4: return 'REJECTED'
      case 5: return 'CANCELLED'
      default: return null
    }
  }

  return (
    mapById(statusId) ||
    (statusFromObject && statusFromObject.toUpperCase()) ||
    (statusFromString && statusFromString.toUpperCase()) ||
    'PENDING'
  )
}

// Format date for display
const formatDate = (dateString) => {
  if (!dateString) return '—'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '—'
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${mm}/${dd}/${yyyy}`
}

// Safe formatter that falls back to the raw string when parsing fails
const formatDateSafe = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (isNaN(date.getTime())) {
    return typeof value === 'string' ? value : '—'
  }
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${mm}/${dd}/${yyyy}`
}

// Format number for display
const formatNumber = (value) => {
  if (!value && value !== 0) return '—'
  const num = parseFloat(value)
  if (isNaN(num)) return '—'
  return num % 1 === 0 ? num.toString() : num.toFixed(2).replace(/\.?0+$/, '')
}

// Get status styling
const getStatusStyling = (status) => {
  const statusUpper = String(status || '').toUpperCase()
  const statusConfig = {
    'NEW': {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      border: 'border-blue-200',
      dot: 'bg-blue-500'
    },
    'PENDING': {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      border: 'border-yellow-200',
      dot: 'bg-yellow-500'
    },
    'APPROVED': {
      bg: 'bg-emerald-100',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      dot: 'bg-emerald-500'
    },
    'REJECTED': {
      bg: 'bg-red-100',
      text: 'text-red-800',
      border: 'border-red-200',
      dot: 'bg-red-500'
    },
    'CANCELLED': {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      border: 'border-gray-200',
      dot: 'bg-gray-500'
    }
  }
  
  return statusConfig[statusUpper] || statusConfig['PENDING']
}

export default function ViewOrderSlipDetailsApprover({ auth, orderSlip }) {
  const { theme } = useTheme()
  const { props } = usePage()
  const currentUser = props.auth?.user
  const [showApproveConfirm, setShowApproveConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [showReturnRequestorConfirm, setShowReturnRequestorConfirm] = useState(false)
  const [showReturnApproverConfirm, setShowReturnApproverConfirm] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [signatureData, setSignatureData] = useState(null)
  const [signatureError, setSignatureError] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [remarks, setRemarks] = useState('')
  const [pendingAction, setPendingAction] = useState(null)
  const [transactionHistory, setTransactionHistory] = useState([])
  const [approverSteps, setApproverSteps] = useState({})
  const [processStatus, setProcessStatus] = useState({})
  const [activeSequence, setActiveSequence] = useState(null)
  const [workflowError, setWorkflowError] = useState(null)
  const [workflowLoading, setWorkflowLoading] = useState(false)
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)

  // Initialize signature canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.strokeStyle = theme === 'dark' ? '#e2e8f0' : '#0f172a'
  }, [theme, showApproveConfirm])

  const startDrawing = (e) => {
    drawingRef.current = true
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { offsetX, offsetY } = getOffset(e)
    ctx.beginPath()
    ctx.moveTo(offsetX, offsetY)
  }

  const draw = (e) => {
    if (!drawingRef.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { offsetX, offsetY } = getOffset(e)
    ctx.lineTo(offsetX, offsetY)
    ctx.stroke()
    // Mark that we have drawn something
    setSignatureData('pending')
  }

  const stopDrawing = () => {
    if (!drawingRef.current) return
    drawingRef.current = false
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL()
      // Avoid treating blank canvas as signature
      if (!isCanvasBlank(canvasRef.current)) {
        setSignatureData(dataUrl)
        setSignatureError(null) // Clear error when signature is added
      } else {
        setSignatureData(null)
      }
    }
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setSignatureData(null)
    setSignatureError(null) // Clear error when signature is cleared
  }

  const getOffset = (e) => {
    if ('touches' in e && e.touches.length > 0) {
      const rect = e.target.getBoundingClientRect()
      const touch = e.touches[0]
      return { offsetX: touch.clientX - rect.left, offsetY: touch.clientY - rect.top }
    }
    return { offsetX: e.nativeEvent.offsetX, offsetY: e.nativeEvent.offsetY }
  }

  const isCanvasBlank = (canvas) => {
    const ctx = canvas.getContext('2d')
    const pixelBuffer = new Uint32Array(
      ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer
    )
    return !pixelBuffer.some(color => color !== 0)
  }

  // Load workflow data (transaction history + approver steps) for this order slip
  useEffect(() => {
    const loadWorkflowData = async () => {
      const docNum = orderSlip?.doc_num || orderSlip?.seriesNumber
      if (!docNum) return

      setWorkflowLoading(true)
      setWorkflowError(null)

      try {
        const { data } = await api.get(`/api/order-workflow/${encodeURIComponent(docNum)}`)

        if (!data?.success) {
          setTransactionHistory([])
          setApproverSteps({})
          setProcessStatus({})
          setActiveSequence(null)
          setWorkflowError(data?.message || 'Workflow data not available for this order slip.')
          return
        }

        setTransactionHistory(Array.isArray(data.transactionHistory) ? data.transactionHistory : [])
        setApproverSteps(data.approverSteps || {})
        setProcessStatus(data.processStatus || {})
        setActiveSequence(data.activeSequence ?? null)
      } catch (e) {
        console.error('Failed to load order workflow data', e)
        setTransactionHistory([])
        setApproverSteps({})
        setProcessStatus({})
        setActiveSequence(null)
        setWorkflowError('Unable to load workflow information. Please contact system administrator.')
      } finally {
        setWorkflowLoading(false)
      }
    }

    loadWorkflowData()
  }, [orderSlip?.doc_num, orderSlip?.seriesNumber])

  // Check if current user is the active approver for the active sequence
  const isCurrentUserActiveApprover = useCallback(() => {
    if (!activeSequence || !currentUser || !approverSteps[activeSequence]) return false

    const currentUsername = String(currentUser.username || '').trim()
    if (!currentUsername) return false

    const activeApprovers = approverSteps[activeSequence]
    return activeApprovers.some(approver => {
      const actorId = String(approver.actor_id || '').trim()
      return actorId && currentUsername.toLowerCase() === actorId.toLowerCase()
    })
  }, [activeSequence, currentUser, approverSteps])

  // Get current approver info object for workflow payload
  const getCurrentApproverInfo = useCallback(() => {
    if (!activeSequence || !approverSteps[activeSequence] || !currentUser) return null

    const currentUsername = String(currentUser.username || '').trim()
    if (!currentUsername) return null

    const activeApprovers = approverSteps[activeSequence]
    for (const approver of activeApprovers) {
      const actorId = String(approver.actor_id || '').trim()
      if (actorId && currentUsername.toLowerCase() === actorId.toLowerCase()) {
        return approver
      }
    }
    return null
  }, [activeSequence, currentUser, approverSteps])

  // Common helper to post a workflow decision (APPROVE, DECLINE, RETURN_*)
  const postWorkflowDecision = useCallback(
    async (decision) => {
      const docNum = orderSlip?.doc_num || orderSlip?.seriesNumber
      if (!docNum || !activeSequence) return

      const approverInfo = getCurrentApproverInfo()
      if (!approverInfo) {
        alert('You are not authorized to perform this action.')
        return
      }

      const payload = {
        doc_type: 'OS',
        doc_number: docNum,
        sequence: activeSequence,
        actor_id: approverInfo.actor_id,
        action: approverInfo.action,
        decision,
        remarks: remarks || null,
      }

      try {
        const { data } = await api.post('/api/workflow/action', payload)
        if (!data?.success) {
          throw new Error(data?.message || 'Workflow action failed.')
        }
        // Reload to reflect updated status/history
        window.location.reload()
      } catch (e) {
        console.error('Order workflow decision failed', e)
        alert(e?.message || 'Failed to process workflow action. Please try again.')
      }
    },
    [orderSlip?.doc_num, orderSlip?.seriesNumber, activeSequence, getCurrentApproverInfo, remarks]
  )

  if (!orderSlip) {
    return (
      <Layout auth={auth}>
        <div className="flex items-center justify-center min-h-screen">
          <p className={`text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
            Order slip not found
          </p>
        </div>
      </Layout>
    )
  }

  const statusDisplay = getStatusDisplay(orderSlip)
  const statusStyling = getStatusStyling(statusDisplay)
  const articles = orderSlip.articles || orderSlip.items || []
  const canAct = !['APPROVED', 'REJECTED', 'CANCELLED'].includes(statusDisplay?.toUpperCase() || '')
  
  // Helper function to get full name (firstname + lastname)
  const getFullName = (user) => {
    if (!user) return null
    if (user.user_firstname && user.user_lastname) {
      return `${user.user_firstname} ${user.user_lastname}`.trim()
    }
    return null
  }
  
  // Get requestor full name
  const requestorFullName = orderSlip.preparedByName || 
    (orderSlip.created_by_user ? getFullName(orderSlip.created_by_user) : null) ||
    orderSlip.preparedBy || 
    '—'
  
  // Get approver full name (if available)
  const approverFullName = orderSlip.approvedByName || 
    (orderSlip.approved_by_user ? getFullName(orderSlip.approved_by_user) : null) ||
    '—'
  // Support multiple possible signature/approvedDate shapes from backend
  const signatureUrlRaw = orderSlip.signature || orderSlip.signature_url || orderSlip.signatureUrl || null
  // Convert signature path to full URL if it's a relative path
  let signatureUrl = null
  if (signatureUrlRaw) {
    if (signatureUrlRaw.startsWith('http://') || signatureUrlRaw.startsWith('https://')) {
      signatureUrl = signatureUrlRaw
    } else if (signatureUrlRaw.startsWith('/')) {
      signatureUrl = signatureUrlRaw
    } else {
      // If it's a relative path without leading slash, add /storage/
      signatureUrl = `/storage/${signatureUrlRaw}`
    }
  }
  const approvedDate =
    orderSlip.approved_date ||
    orderSlip.approvedDate ||
    orderSlip.approved_at ||
    orderSlip.dateApproved ||
    null
  const isApprovedById = String(orderSlip.status_id) === '3'
  // Try multiple signature path formats
  const docNum = orderSlip.doc_num || orderSlip.seriesNumber || null
  const derivedSignaturePaths = docNum ? [
    `/storage/order-slip-signatures/${encodeURIComponent(docNum)}.png`,
    `/storage/order-slip-signatures/${docNum.replace(/:/g, '%3A')}.png`,
    `/storage/order-slip-signatures/${docNum}.png`
  ] : []
  const signatureImage = signatureUrl || derivedSignaturePaths[0] || null
  const approvedDateDisplay = approvedDate ? formatDateSafe(approvedDate) : '—'

  // Build the minimal payload required by the Order Slip API (branch, vendorCode, articles, etc.)
  const buildPayload = (statusId) => {
    const sourceArticles = Array.isArray(orderSlip.items)
      ? orderSlip.items
      : Array.isArray(orderSlip.articles)
        ? orderSlip.articles
        : []

    const normalizedArticles = sourceArticles.map(item => ({
      articleNo: item.articleNo || item.article_num || '',
      articleDescription: item.articleDescription || item.article_description || '',
      endingInvtyQty: item.endingInvtyQty ?? item.ending_inv_qty ?? null,
      endingInvtyUom: item.endingInvtyUom || item.ending_inv_uom || '',
      salesOrderQty: item.salesOrderQty ?? item.sales_order_qty ?? null,
      salesOrderUom: item.salesOrderUom || item.sales_order_uom || ''
    }))

    return {
      branch: orderSlip.branch || '',
      seriesNumber: orderSlip.seriesNumber || orderSlip.doc_num || '',
      vendorCode: orderSlip.vendorCode || orderSlip.vendor_code || '',
      vendorName: orderSlip.vendorName || orderSlip.vendor_name || '',
      datePrepared: orderSlip.datePrepared || orderSlip.date_created || '',
      articles: normalizedArticles,
      status_id: statusId,
      signature: statusId === 3 ? signatureData : null,
      approvedDate: statusId === 3 ? new Date().toISOString() : null,
    }
  }

  const handleApprove = async () => {
    if (isProcessing || !orderSlip?.id) return
    if (!signatureData) {
      setSignatureError('Please add your signature before approving.')
      return
    }
    
    try {
      const payload = buildPayload(3)
      if (!payload.branch || !payload.vendorCode || !payload.articles?.length) {
        alert('Missing required data (branch, vendor code, or articles).')
        return
      }

      setIsProcessing(true)
      setSignatureError(null)

      // First update the order slip document (status, signature, etc.)
      const response = await fetch(`/api/order-slips/${orderSlip.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken || '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        throw new Error(errorText || 'Failed to approve order slip.')
      }

      // Then record the workflow decision
      await postWorkflowDecision('APPROVE')
    } catch (error) {
      console.error('Order slip approval failed:', error)
      setSignatureError(error?.message || 'Failed to approve order slip. Please try again.')
      setIsProcessing(false)
    }
  }

  const handleReject = async () => {
    if (isProcessing || !orderSlip?.id) return

    // Remarks are required for decline/return in the workflow layer (UI guard)
    if (!remarks.trim()) {
      alert('Remarks are required to reject this order slip.')
      return
    }
    
    try {
      const payload = buildPayload(4)
      if (!payload.branch || !payload.vendorCode || !payload.articles?.length) {
        alert('Missing required data (branch, vendor code, or articles).')
        return
      }

      setIsProcessing(true)

      // Keep document status in sync with workflow
      const response = await fetch(`/api/order-slips/${orderSlip.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken || '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        throw new Error(errorText || 'Failed to reject order slip.')
      }

      await postWorkflowDecision('DECLINE')
    } catch (error) {
      console.error('Order slip rejection failed:', error)
      alert(error?.message || 'Failed to reject order slip. Please try again.')
    } finally {
      setIsProcessing(false)
      setShowRejectConfirm(false)
      setRemarks('')
    }
  }

  const handleReturnRequestor = async () => {
    if (isProcessing) return
    if (!remarks.trim()) {
      alert('Remarks are required to return to requestor.')
      return
    }
    setIsProcessing(true)
    try {
      await postWorkflowDecision('RETURN_REQUESTOR')
    } finally {
      setIsProcessing(false)
      setShowReturnRequestorConfirm(false)
      setRemarks('')
    }
  }

  const handleReturnApprover = async () => {
    if (isProcessing) return
    if (!remarks.trim()) {
      alert('Remarks are required to return to previous approver.')
      return
    }
    setIsProcessing(true)
    try {
      await postWorkflowDecision('RETURN_APPROVER')
    } finally {
      setIsProcessing(false)
      setShowReturnApproverConfirm(false)
      setRemarks('')
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.visit('/order-slips/approval')}
                className={`inline-flex items-center gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'text-slate-200 hover:text-white hover:bg-slate-700/50' 
                    : 'text-white hover:bg-white/20'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                  Order Slip Approval 
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium px-2 py-1 rounded bg-white/10">
                    Doc No: {orderSlip.seriesNumber || orderSlip.doc_num || '—'}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusStyling.bg} ${statusStyling.text} border ${statusStyling.border}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full mr-2 ${statusStyling.dot}`} />
                    {statusDisplay || 'Pending'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                onClick={handlePrint}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                variant="outline"
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </div>

        {/* Order Information Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Series Number</p>
                <p className="text-2xl font-bold">{orderSlip.seriesNumber || orderSlip.doc_num || '—'}</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Status</p>
                <p className={`text-2xl font-bold ${
                  statusDisplay?.toUpperCase() === 'APPROVED' ? 'text-emerald-400' :
                  statusDisplay?.toUpperCase() === 'REJECTED' ? 'text-red-400' :
                  statusDisplay?.toUpperCase() === 'NEW' ? 'text-blue-400' :
                  statusDisplay?.toUpperCase() === 'PENDING' ? 'text-yellow-400' :
                  statusDisplay?.toUpperCase() === 'CANCELLED' ? 'text-gray-400' :
                  'text-yellow-400'
                }`}>{statusDisplay || 'Pending'}</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Items</p>
                <p className="text-3xl font-bold">{articles.length || 0}</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Date Prepared</p>
                <p className="text-lg font-bold">{formatDate(orderSlip.datePrepared || orderSlip.created_at)}</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className={`rounded-lg border shadow-sm overflow-hidden transition-colors duration-200 ${
          theme === 'dark' 
            ? 'border-slate-700 bg-slate-800' 
            : 'border-slate-200 bg-white'
        }`}>
          <div className={`px-4 py-2.5 border-b transition-colors duration-200 ${
            theme === 'dark' 
              ? 'bg-slate-700/50 border-slate-600' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <h3 className={`text-base font-semibold transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            }`}>Order Slip Details</h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Branch:</span>
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{orderSlip.branch || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Vendor Code:</span>
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{orderSlip.vendorCode || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Vendor Name:</span>
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{orderSlip.vendorName || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Prepared By:</span>
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{orderSlip.preparedByName || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Article Details Table */}
        <div className={`rounded-2xl border shadow-lg overflow-hidden transition-colors duration-200 ${
          theme === 'dark' 
            ? 'border-slate-700 bg-slate-800' 
            : 'border-slate-200 bg-white'
        }`}>
          <div className={`px-4 sm:px-6 py-4 border-b transition-colors duration-200 ${
            theme === 'dark' 
              ? 'bg-slate-700 border-slate-600' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <h3 className={`text-lg font-semibold transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            }`}>Article Details</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                }`}>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Article No.</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Article Description</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Ending Invty Qty</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Ending Invty UOM</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Sales Order Qty</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Sales Order UOM</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {articles && articles.length > 0 ? (
                  articles.map((article, index) => (
                    <TableRow key={index} className={`transition-colors ${
                      theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                    }`}>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {article.articleNo || article.article_num || '—'}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {article.articleDescription || article.article_description || '—'}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatNumber(article.endingInvtyQty || article.ending_inv_qty)}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {article.endingInvtyUom || article.ending_inv_uom || '—'}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatNumber(article.salesOrderQty || article.sales_order_qty)}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {article.salesOrderUom || article.sales_order_uom || '—'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className={`text-center py-8 transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`}>
                      No articles found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Request Details Section (for NEW status) */}
        {statusDisplay?.toUpperCase() === 'NEW' && (
          <div className={`rounded-lg transition-colors duration-200 p-4 sm:p-6 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <h4 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
              Request Details
            </h4>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
              <div className="flex items-center gap-2">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                  Requested by:
                </p>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>
                  {requestorFullName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                  Date Filed:
                </p>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>
                  {formatDateSafe(orderSlip.datePrepared || orderSlip.created_at || orderSlip.date_created)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                  Approver Name:
                </p>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>
                  {approverFullName}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons Section (gated by workflow + active approver) */}
        {canAct && !workflowLoading && !workflowError && isCurrentUserActiveApprover() && activeSequence && (
          <div className={`rounded-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 flex-wrap">
                <Button
                  onClick={() => setShowApproveConfirm(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-base font-medium rounded-lg border transition-colors duration-200 bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-700 w-full sm:w-auto"
                  disabled={isProcessing}
                >
                  <Check className="h-5 w-5" />
                  Approve
                </Button>
                <Button
                  onClick={() => setShowReturnRequestorConfirm(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-base font-medium rounded-lg border transition-colors duration-200 bg-yellow-600 hover:bg-yellow-700 text-white border-yellow-600 hover:border-yellow-700 w-full sm:w-auto"
                  disabled={isProcessing}
                >
                  <ArrowLeft className="h-5 w-5" />
                  Return to Requestor
                </Button>
                {activeSequence > 1 && (
                  <Button
                    onClick={() => setShowReturnApproverConfirm(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 text-base font-medium rounded-lg border transition-colors duration-200 bg-orange-600 hover:bg-orange-700 text-white border-orange-600 hover:border-orange-700 w-full sm:w-auto"
                    disabled={isProcessing}
                  >
                    <ArrowLeft className="h-5 w-5" />
                    Return to Approver
                  </Button>
                )}
                <Button
                  onClick={() => setShowRejectConfirm(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-base font-medium rounded-lg border transition-colors duration-200 bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700 w-full sm:w-auto"
                  disabled={isProcessing}
                >
                  <X className="h-5 w-5" />
                  Decline
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Workflow unavailable state */}
        {canAct && (workflowLoading || workflowError) && (
          <div className={`rounded-lg transition-colors duration-200 p-4 sm:p-6 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              {workflowLoading
                ? 'Loading workflow information...'
                : workflowError || 'Workflow template or steps are missing. Approval actions are temporarily disabled.'}
            </p>
          </div>
        )}

        {/* Transaction History Section */}
        <div className={`mt-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <div className={`p-4 sm:p-6 border-b ${
            theme === 'dark' ? 'border-slate-700' : 'border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-semibold flex items-center gap-2 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                <History className="h-5 w-5" />
                Transaction History
              </h3>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {transactionHistory.length === 0 ? (
              <div className={`p-4 rounded-lg ${
                theme === 'dark' 
                  ? 'bg-blue-900/20 border border-blue-800 text-blue-300' 
                  : 'bg-blue-50 border border-blue-200 text-blue-800'
              }`}>
                No transaction history recorded.
              </div>
            ) : (
              <div className="overflow-x-auto" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <table className={`w-full border-collapse ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-900'
                }`}>
                  <thead>
                    <tr className={`${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-600'} text-white`}>
                      <th className="px-4 py-3 text-left text-sm font-semibold border border-slate-500">Step</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold border border-slate-500">Actor</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold border border-slate-500">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold border border-slate-500">Date &amp; Time</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold border border-slate-500">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactionHistory.map((txn, idx) => {
                      const sequence = parseInt(txn.sequence || 0)
                      const status = String(txn.new_status || '').trim()
                      const actor = txn.actor_display_name || txn.actor_id || 'Unknown'
                      const remarksValue = String(txn.remarks || '').trim()
                      const createdAt = txn.created_at || ''

                      let statusClass = theme === 'dark' 
                        ? 'bg-slate-700 text-slate-300' 
                        : 'bg-gray-100 text-gray-800'
                      const statusUpper = status.toUpperCase()
                      if (statusUpper.includes('APPROVED') || statusUpper === 'DONE') {
                        statusClass = theme === 'dark'
                          ? 'bg-green-900/30 text-green-300 border border-green-700'
                          : 'bg-green-100 text-green-800'
                      } else if (statusUpper.includes('SUBMITTED') || statusUpper.includes('SUBMIT')) {
                        statusClass = theme === 'dark'
                          ? 'bg-blue-900/30 text-blue-300 border border-blue-700'
                          : 'bg-blue-100 text-blue-800'
                      } else if (statusUpper.includes('DECLINED') || statusUpper.includes('REJECTED')) {
                        statusClass = theme === 'dark'
                          ? 'bg-red-900/30 text-red-300 border border-red-700'
                          : 'bg-red-100 text-red-800'
                      } else if (statusUpper.includes('RETURN')) {
                        statusClass = theme === 'dark'
                          ? 'bg-yellow-900/30 text-yellow-300 border border-yellow-700'
                          : 'bg-yellow-100 text-yellow-800'
                      } else if (statusUpper.includes('WAITING')) {
                        statusClass = theme === 'dark'
                          ? 'bg-blue-900/30 text-blue-300 border border-blue-700'
                          : 'bg-blue-100 text-blue-800'
                      }

                      let remarksDisplay = remarksValue || 'No remarks'
                      let dateDisplay = 'N/A'
                      if (createdAt) {
                        try {
                          const date = new Date(createdAt)
                          if (!isNaN(date.getTime())) {
                            dateDisplay = date.toLocaleString('en-US', {
                              month: '2-digit',
                              day: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            })
                          }
                        } catch {
                          dateDisplay = createdAt
                        }
                      }

                      return (
                        <tr
                          key={idx}
                          className={`${
                            theme === 'dark'
                              ? 'border-b border-slate-700 hover:bg-slate-700/50'
                              : 'border-b border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <td className={`px-4 py-3 border ${
                            theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                          }`}>
                            <strong>{sequence || '—'}</strong>
                          </td>
                          <td className={`px-4 py-3 border ${
                            theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                          }`}>
                            <strong>{actor}</strong>
                          </td>
                          <td className={`px-4 py-3 border ${
                            theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                          }`}>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusClass}`}>
                              {status || '—'}
                            </span>
                          </td>
                          <td className={`px-4 py-3 border ${
                            theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                          }`}>
                            {dateDisplay}
                          </td>
                          <td className={`px-4 py-3 border ${
                            theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                          }`}>
                            {remarksDisplay}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Approvers (Workflow) Section */}
        <div className={`mt-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <div className={`p-4 sm:p-6 border-b ${
            theme === 'dark' ? 'border-slate-700' : 'border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-semibold flex items-center gap-2 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                <Users className="h-5 w-5" />
                Approvers
              </h3>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {Object.keys(approverSteps).length === 0 ? (
              <div className={`p-4 rounded-lg ${
                theme === 'dark' 
                  ? 'bg-blue-900/20 border border-blue-800 text-blue-300' 
                  : 'bg-blue-50 border border-blue-200 text-blue-800'
              }`}>
                No approvers assigned.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {Object.keys(approverSteps)
                  .sort((a, b) => parseInt(a) - parseInt(b))
                  .map((seq) => {
                    const actors = approverSteps[seq]
                    return (
                      <div key={seq} className="text-center">
                        {actors.map((a, idx) => {
                          const key = `${seq}|${String(a.actor_id).trim()}|${String(a.action).trim()}`
                          const status = processStatus[key] || ''
                          const actorLabel = String(a.actor_id || a.action || '').trim() || 'Approver'
                          const isActiveSeq = parseInt(seq) === activeSequence

                          let badgeClass = theme === 'dark'
                            ? 'bg-slate-700 text-slate-300'
                            : 'bg-gray-100 text-gray-800'
                          const statusUpper = String(status || '').toUpperCase()
                          if (statusUpper.includes('APPROVED')) {
                            badgeClass = theme === 'dark'
                              ? 'bg-green-900/30 text-green-300 border border-green-700'
                              : 'bg-green-100 text-green-800'
                          } else if (statusUpper.includes('DECLINED') || statusUpper.includes('REJECTED')) {
                            badgeClass = theme === 'dark'
                              ? 'bg-red-900/30 text-red-300 border border-red-700'
                              : 'bg-red-100 text-red-800'
                          } else if (statusUpper.includes('RETURN')) {
                            badgeClass = theme === 'dark'
                              ? 'bg-yellow-900/30 text-yellow-300 border border-yellow-700'
                              : 'bg-yellow-100 text-yellow-800'
                          } else if (statusUpper.includes('WAITING')) {
                            badgeClass = theme === 'dark'
                              ? 'bg-blue-900/30 text-blue-300 border border-blue-700'
                              : 'bg-blue-100 text-blue-800'
                          }

                          return (
                            <div key={idx} className="mb-3">
                              <div className={`text-xs h-4 overflow-hidden text-ellipsis whitespace-nowrap ${
                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                              }`}>
                                {actorLabel}
                              </div>
                              <div className={`border-b w-3/4 mx-auto my-1.5 ${
                                isActiveSeq
                                  ? (theme === 'dark' ? 'border-emerald-500' : 'border-emerald-500')
                                  : (theme === 'dark' ? 'border-slate-600' : 'border-slate-300')
                              }`} />
                              <div className={`text-xs ${
                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                              }`}>
                                {String(a.action || '').replace(/_/g, ' ')}
                              </div>
                              <div className="mt-1.5">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeClass}`}>
                                  {status || (isActiveSeq ? 'Waiting for Approval' : 'Pending')}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Approval Signature & Date (placed after article details) */}
        {(isApprovedById || statusDisplay?.toUpperCase() === 'APPROVED') && (
          <div className={`rounded-lg transition-colors duration-200 p-4 sm:p-6 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <h4 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
              Approval Details
            </h4>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                Date Approved: {orderSlip.approved_date ? formatDateSafe(orderSlip.approved_date) : approvedDateDisplay}
              </div>
              {signatureImage ? (
                <div className="flex items-center gap-3">
                  <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Signature:</span>
                  <img
                    src={signatureImage}
                    alt="Signature"
                    className="h-16 bg-white rounded-sm p-1 border border-slate-200/70"
                    onError={(e) => {
                      // Try alternative paths if first attempt fails
                      const currentSrc = e.target.src
                      const baseUrl = window.location.origin
                      const currentPath = currentSrc.replace(baseUrl, '')
                      const docNum = orderSlip.doc_num || orderSlip.seriesNumber
                      
                      if (docNum) {
                        // Try different encoding formats
                        const altPaths = [
                          `/storage/order-slip-signatures/${encodeURIComponent(docNum)}.png`,
                          `/storage/order-slip-signatures/${docNum.replace(/:/g, '%3A')}.png`,
                          `/storage/order-slip-signatures/${docNum}.png`
                        ].filter(path => !currentPath.includes(path))
                        
                        if (altPaths.length > 0 && !e.target.dataset.triedAlt) {
                          e.target.dataset.triedAlt = 'true'
                          e.target.src = altPaths[0]
                        } else {
                          // All paths tried, hide the image
                          e.target.style.display = 'none'
                        }
                      } else {
                        e.target.style.display = 'none'
                      }
                    }}
                  />
                </div>
              ) : (
                <div className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>
                  Signature not available
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Approve confirmation */}
      <Dialog open={showApproveConfirm} onOpenChange={(open) => {
        setShowApproveConfirm(open)
        if (open) {
          setSignatureError(null)
        } else {
          setRemarks('')
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Approval</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this order slip?
            </DialogDescription>
          </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Sign below to confirm approval.
          </p>
          {signatureError && (
            <div className={`p-3 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-red-900/20 border-red-700 text-red-300' 
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              <p className="text-sm font-medium">{signatureError}</p>
            </div>
          )}
          <div
            className={`border rounded-lg p-3 ${theme === 'dark' ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}
          >
            <canvas
              ref={canvasRef}
              width={480}
              height={160}
              className="w-full border border-dashed border-slate-300 dark:border-slate-600 rounded-md touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <div className="mt-2 flex justify-between items-center">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Use your mouse or touch to e-sign.
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={clearSignature}
                className="h-8"
              >
                Clear
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              Remarks (Optional)
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
              }`}
              rows={3}
              placeholder="Enter remarks..."
              maxLength={500}
            />
          </div>
        </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowApproveConfirm(false)
                setRemarks('')
              }}
              className="w-full sm:w-auto"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApprove}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={isProcessing}
            >
              <Check className="h-4 w-4 mr-2" />
              {isProcessing ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject confirmation */}
      <Dialog
        open={showRejectConfirm}
        onOpenChange={(open) => {
          setShowRejectConfirm(open)
          if (!open) setRemarks('')
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Rejection</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this order slip?
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              Remarks (Required)
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
              }`}
              rows={3}
              placeholder="Please provide reason for declining this order slip..."
              maxLength={500}
              required
            />
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectConfirm(false)
                setRemarks('')
              }}
              className="w-full sm:w-auto"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white"
              disabled={isProcessing || !remarks.trim()}
            >
              <X className="h-4 w-4 mr-2" />
              {isProcessing ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return to Requestor confirmation */}
      <Dialog
        open={showReturnRequestorConfirm}
        onOpenChange={(open) => {
          setShowReturnRequestorConfirm(open)
          if (!open) setRemarks('')
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Return to Requestor</DialogTitle>
            <DialogDescription>
              This will return the order slip to the original requestor for revisions.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              Remarks (Required)
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
              }`}
              rows={3}
              placeholder="Please provide reason for returning to requestor..."
              maxLength={500}
              required
            />
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowReturnRequestorConfirm(false)
                setRemarks('')
              }}
              className="w-full sm:w-auto"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReturnRequestor}
              disabled={isProcessing || !remarks.trim()}
              className="w-full sm:w-auto bg-yellow-600 hover:bg-yellow-700 text-white disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Requestor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return to Approver confirmation */}
      <Dialog
        open={showReturnApproverConfirm}
        onOpenChange={(open) => {
          setShowReturnApproverConfirm(open)
          if (!open) setRemarks('')
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Return to Previous Approver</DialogTitle>
            <DialogDescription>
              This will return the order slip to the previous approver in the workflow.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              Remarks (Required)
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className={`w-full p-3 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 border-slate-600 text-slate-100 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
              }`}
              rows={3}
              placeholder="Please provide reason for returning to previous approver..."
              maxLength={500}
              required
            />
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowReturnApproverConfirm(false)
                setRemarks('')
              }}
              className="w-full sm:w-auto"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReturnApprover}
              disabled={isProcessing || !remarks.trim()}
              className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Approver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success message */}
      <Dialog open={showSuccessMessage} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-emerald-600" />
              Approval Successful
            </DialogTitle>
            <DialogDescription>
              The order slip has been successfully approved.
            </DialogDescription>
          </DialogHeader>
          <div className={`p-4 rounded-lg ${
            theme === 'dark' 
              ? 'bg-emerald-900/20 border border-emerald-700' 
              : 'bg-emerald-50 border border-emerald-200'
          }`}>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-emerald-300' : 'text-emerald-700'
            }`}>
              The order slip will be reloaded shortly.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  )
}
