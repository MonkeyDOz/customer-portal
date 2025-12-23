import Layout from '@/Layouts/Layout'
import { Button } from "@/Components/ui/button"
import { Input } from "@/Components/ui/input"
import { Label } from "@/Components/ui/label"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select"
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
  Edit as EditIcon,
  Printer,
  Save,
  X,
  FileText,
  Download,
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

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

// Format created by user name
const formatCreatedBy = (orderSlip) => {
  if (orderSlip?.created_by_user) {
    const user = orderSlip.created_by_user
    const fullName = `${user.user_firstname || ''} ${user.user_lastname || ''}`.trim()
    if (fullName) return fullName
    return user.display_name || user.username || `User #${user.id || 'N/A'}`
  }
  const createdBy = orderSlip?.created_by
  if (!createdBy) return '—'
  if (typeof createdBy === 'object') {
    const fullName = `${createdBy.user_firstname || ''} ${createdBy.user_lastname || ''}`.trim()
    if (fullName) return fullName
    return createdBy.name || 
           createdBy.display_name || 
           createdBy.full_name || 
           createdBy.username ||
           `User #${createdBy.id || 'N/A'}`
  }
  if (typeof createdBy === 'string' && createdBy.trim() !== '') {
    return createdBy
  }
  if (typeof createdBy === 'number' || (typeof createdBy === 'string' && !isNaN(createdBy))) {
    return `User #${createdBy}`
  }
  return '—'
}

// Format approver user name
const formatApprover = (orderSlip) => {
  if (orderSlip?.approved_by_user) {
    const user = orderSlip.approved_by_user
    const fullName = `${user.user_firstname || ''} ${user.user_lastname || ''}`.trim()
    if (fullName) return fullName
    return user.display_name || user.username || `User #${user.id || 'N/A'}`
  }
  const approvedBy = orderSlip?.approved_by
  if (!approvedBy) {
    // Fallback to approvedByName if available
    if (orderSlip?.approvedByName && orderSlip.approvedByName.trim() !== '') {
      return orderSlip.approvedByName
    }
    return '—'
  }
  if (typeof approvedBy === 'object') {
    const fullName = `${approvedBy.user_firstname || ''} ${approvedBy.user_lastname || ''}`.trim()
    if (fullName) return fullName
    return approvedBy.name || 
           approvedBy.display_name || 
           approvedBy.full_name || 
           approvedBy.username ||
           `User #${approvedBy.id || 'N/A'}`
  }
  if (typeof approvedBy === 'string' && approvedBy.trim() !== '') {
    return approvedBy
  }
  if (typeof approvedBy === 'number' || (typeof approvedBy === 'string' && !isNaN(approvedBy))) {
    return `User #${approvedBy}`
  }
  return '—'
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

// Format date for print display
const formatDateForPrint = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''
  const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.']
  const month = months[date.getMonth()]
  const day = date.getDate().toString().padStart(2, '0')
  const year = date.getFullYear()
  return `${month} ${day}-${year}`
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

// Extract series number from doc_num (format: OS:YYYYMMDDHHMMSS####)
const extractSeriesNumber = (docNum) => {
  if (!docNum) return '—'
  if (docNum.startsWith('OS:')) {
    return docNum.substring(3)
  }
  return docNum
}

// Format number for display
const formatNumber = (value) => {
  if (!value && value !== 0) return '—'
  const num = parseFloat(value)
  if (isNaN(num)) return '—'
  return num % 1 === 0 ? num.toString() : num.toFixed(2).replace(/\.?0+$/, '')
}

const emptyArticle = {
  articleNo: '',
  articleDescription: '',
  endingInvtyQty: '',
  endingInvtyUom: '',
  salesOrderQty: '',
  salesOrderUom: ''
}

const createInitialFormData = (orderSlip) => {
  if (!orderSlip) {
    return {
      branch: '',
      seriesNumber: '',
      vendorCode: '',
      vendorName: '',
      deliveryDate: '',
      datePrepared: '',
      articles: [{ ...emptyArticle }],
      preparedByName: '',
      preparedByRole: 'SC/Merchandiser',
      checkedByName: '',
      checkedByRole: 'Selling Supervisor',
      approvedByName: '',
      approvedByRole: 'Store Manager /ASM',
      receivedByRole: 'RDU Checker',
      createdByDisplay: '',
      statusDisplay: '',
      dateCreatedDisplay: ''
    }
  }

  const items = Array.isArray(orderSlip.items) ? orderSlip.items : []
  const seriesNumber = extractSeriesNumber(orderSlip.doc_num)

  const articles = items.map(item => ({
    articleNo: item.article_num || '',
    articleDescription: item.article_description || '',
    endingInvtyQty: item.ending_inv_qty || '',
    endingInvtyUom: item.ending_inv_uom || '',
    salesOrderQty: item.sales_order_qty || '',
    salesOrderUom: item.sales_order_uom || ''
  }))

  return {
    branch: orderSlip.branch || '',
    seriesNumber: seriesNumber,
    vendorCode: orderSlip.vendor_code || '',
    vendorName: orderSlip.vendor_name || '',
    deliveryDate: '',
    datePrepared: orderSlip.date_created ? new Date(orderSlip.date_created).toISOString().split('T')[0] : '',
    articles: articles.length > 0 ? articles : [{ ...emptyArticle }],
    preparedByName: '',
    preparedByRole: 'SC/Merchandiser',
    checkedByName: '',
    checkedByRole: 'Selling Supervisor',
    approvedByName: '',
    approvedByRole: 'Store Manager /ASM',
    receivedByRole: 'RDU Checker',
    createdByDisplay: formatCreatedBy(orderSlip),
    statusDisplay: getStatusDisplay(orderSlip),
    dateCreatedDisplay: orderSlip.date_created ? formatDateForPrint(orderSlip.date_created) : ''
  }
}

export default function ViewOrderSlipDetails({ auth, orderSlip, vendors = [], articleDescriptions = [] }) {
  const { theme } = useTheme()
  const [showPrintPreview, setShowPrintPreview] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [formData, setFormData] = useState(() => createInitialFormData(orderSlip))
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    onConfirm: null,
  })
  const [successDialog, setSuccessDialog] = useState({
    open: false,
    title: '',
    message: '',
  })

  useEffect(() => {
    setFormData(createInitialFormData(orderSlip))
  }, [orderSlip])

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

  const displayArticles = formData.articles && formData.articles.length > 0 ? formData.articles : [{ ...emptyArticle }]
  const statusDisplay = getStatusDisplay(orderSlip)
  const statusStyling = getStatusStyling(statusDisplay)
  const articles = orderSlip.articles || orderSlip.items || []
  const normalizedStatusDisplay = statusDisplay?.toLowerCase()
  const isProtectedStatus = ['APPROVED', 'REJECTED', 'CANCELLED'].includes(statusDisplay?.toUpperCase() || '')
  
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
    formatCreatedBy(orderSlip) ||
    '—'

  const handlePrint = () => {
    window.print()
  }

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleArticleChange = (index, field, value) => {
    setFormData(prev => {
      const updatedArticles = [...prev.articles]
      updatedArticles[index] = {
        ...updatedArticles[index],
        [field]: value
      }
      return {
        ...prev,
        articles: updatedArticles
      }
    })
  }

  const inputStateClasses = theme === 'dark'
    ? 'bg-slate-700/50 border-slate-600 text-slate-300'
    : 'bg-slate-50 border-slate-300 text-slate-600'

  const isReadOnly = !isEditing || isSaving

  const interactiveStateClasses = isReadOnly ? 'cursor-not-allowed opacity-80' : ''
  const isOrderSlipCancelled = orderSlip?.status_id === 5 || normalizedStatusDisplay === 'cancelled'

  const handleEdit = () => {
    setFormData(createInitialFormData(orderSlip))
    setIsEditing(true)
  }

  const handleCancel = () => {
    setFormData(createInitialFormData(orderSlip))
    setIsEditing(false)
  }

  const openConfirmDialog = ({ title, description, confirmLabel = 'Confirm', onConfirm }) => {
    setConfirmDialog({
      open: true,
      title,
      description,
      confirmLabel,
      onConfirm,
    })
  }

  const closeConfirmDialog = () => {
    setConfirmDialog((prev) => ({
      ...prev,
      open: false,
    }))
  }

  const handleConfirmDialogConfirm = () => {
    const callback = confirmDialog.onConfirm
    closeConfirmDialog()
    if (typeof callback === 'function') {
      callback()
    }
  }

  const openSuccessDialog = ({ title, message }) => {
    setSuccessDialog({
      open: true,
      title,
      message,
    })
  }

  const closeSuccessDialog = () => {
    setSuccessDialog((prev) => ({
      ...prev,
      open: false,
    }))
  }

  const handleSaveClick = () => {
    openConfirmDialog({
      title: 'Save changes?',
      description: 'This will update the order slip with your latest edits.',
      confirmLabel: 'Save',
      onConfirm: submitSave,
    })
  }

  const submitSave = async () => {
    if (isSaving) return

    if (!orderSlip?.id) {
      alert('Unable to save changes because the order slip id is missing.')
      return
    }

    const trimmedBranch = formData.branch?.trim()
    const trimmedVendorCode = formData.vendorCode?.trim()

    if (!trimmedBranch) {
      alert('Branch is required.')
      return
    }

    if (!trimmedVendorCode) {
      alert('Vendor code is required.')
      return
    }

    const parseNumericValue = (value) => {
      if (value === '' || value === null || value === undefined) return null
      const parsed = Number(value)
      return Number.isNaN(parsed) ? null : parsed
    }

    const normalizedArticles = (formData.articles || []).map(article => ({
      articleNo: article.articleNo?.trim() || '',
      articleDescription: article.articleDescription?.trim() || '',
      endingInvtyQty: parseNumericValue(article.endingInvtyQty),
      endingInvtyUom: article.endingInvtyUom?.trim() || '',
      salesOrderQty: parseNumericValue(article.salesOrderQty),
      salesOrderUom: article.salesOrderUom?.trim() || ''
    }))

    const payload = {
      branch: trimmedBranch,
      seriesNumber: formData.seriesNumber?.trim() || orderSlip.doc_num || null,
      vendorCode: trimmedVendorCode,
      vendorName: formData.vendorName?.trim() || null,
      articles: normalizedArticles,
      preparedByName: formData.preparedByName || '',
      preparedByRole: formData.preparedByRole || '',
      checkedByName: formData.checkedByName || '',
      checkedByRole: formData.checkedByRole || '',
      approvedByName: formData.approvedByName || '',
      approvedByRole: formData.approvedByRole || '',
      receivedByRole: formData.receivedByRole || '',
      datePrepared: formData.datePrepared || '',
    }

    try {
      setIsSaving(true)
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
        throw new Error(errorText || 'Failed to update order slip.')
      }

      setIsEditing(false)
      
      // Show success message
      openSuccessDialog({
        title: 'Order Slip Updated',
        message: 'The order slip has been successfully updated.',
      })
      
      // Reload after a short delay to show the success message
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      console.error('Order slip update failed:', error)
      alert(error?.message || 'Failed to update order slip. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelOrderSlipClick = () => {
    if (isOrderSlipCancelled) return
    openConfirmDialog({
      title: 'Cancel order slip?',
      description: 'Are you sure you want to cancel this order slip? This action cannot be undone.',
      confirmLabel: 'Confirm',
      onConfirm: performCancelOrderSlip,
    })
  }

  const performCancelOrderSlip = async () => {
    if (isCancelling || !orderSlip?.id) return
    try {
      setIsCancelling(true)
      const response = await fetch(`/api/order-slips/${orderSlip.id}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken || '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        throw new Error(errorText || 'Failed to cancel order slip.')
      }

      // Show success message
      openSuccessDialog({
        title: 'Order Slip Cancelled',
        message: 'The order slip has been successfully cancelled.',
      })
      
      // Reload after a short delay to show the success message
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      console.error('Order slip cancel failed:', error)
      alert(error?.message || 'Failed to cancel order slip. Please try again.')
    } finally {
      setIsCancelling(false)
    }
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
                onClick={() => router.visit('/OrderSlip')}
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
                  Order Slip 
                </h1>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              {!isProtectedStatus && (
                !isEditing ? (
                  <Button
                    type="button"
                    onClick={handleEdit}
                    disabled={isCancelling}
                    className={`inline-flex items-center gap-2 transition-colors duration-200 ${
                      theme === 'dark' 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <EditIcon className="h-4 w-4" />
                    Edit
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      onClick={handleSaveClick}
                      disabled={isSaving || isCancelling}
                      className={`inline-flex items-center gap-2 transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      <Save className="h-4 w-4" />
                      {isSaving ? 'Saving...' : 'Save'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      disabled={isSaving || isCancelling}
                      className={`inline-flex items-center gap-2 transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </>
                )
              )}
              {!isProtectedStatus && !isOrderSlipCancelled && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleCancelOrderSlipClick}
                  disabled={isCancelling || isSaving}
                  className="inline-flex items-center gap-2"
                >
                  {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                </Button>
              )}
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
                onClick={() => setShowPrintPreview(true)}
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
            {isEditing ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    Branch
                  </Label>
                  <Input
                    value={formData.branch}
                    onChange={(e) => handleFieldChange('branch', e.target.value)}
                    disabled={isReadOnly}
                    className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    Vendor Code
                  </Label>
                  <Select
                    value={formData.vendorCode}
                    disabled={isReadOnly}
                    onValueChange={(value) => {
                      setFormData(prev => {
                        const selectedVendor = vendors.find(v => v.code === value)
                        return {
                          ...prev,
                          vendorCode: value,
                          vendorName: selectedVendor ? (selectedVendor.name || '') : prev.vendorName
                        }
                      })
                    }}
                  >
                    <SelectTrigger className={`transition-colors duration-200 ${inputStateClasses} ${isReadOnly ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}>
                      <SelectValue placeholder="Select vendor code" />
                    </SelectTrigger>
                    <SelectContent>
                      {vendors.map((vendor) => (
                        <SelectItem key={vendor.id || vendor.code} value={vendor.code}>
                          {vendor.code} - {vendor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    Vendor Name
                  </Label>
                  <Input
                    value={formData.vendorName}
                    onChange={(e) => handleFieldChange('vendorName', e.target.value)}
                    disabled={isReadOnly}
                    className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    Date Prepared
                  </Label>
                  <Input
                    type="date"
                    value={formData.datePrepared}
                    onChange={(e) => handleFieldChange('datePrepared', e.target.value)}
                    disabled={isReadOnly}
                    className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>Branch:</span>
                  <span className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                  }`}>{orderSlip.branch || formData.branch || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>Vendor Code:</span>
                  <span className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                  }`}>{orderSlip.vendorCode || orderSlip.vendor_code || formData.vendorCode || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>Vendor Name:</span>
                  <span className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                  }`}>{orderSlip.vendorName || orderSlip.vendor_name || formData.vendorName || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>Prepared By:</span>
                  <span className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                  }`}>{orderSlip.preparedByName || requestorFullName || '—'}</span>
                </div>
              </div>
            )}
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
                {isEditing ? (
                  displayArticles.map((article, index) => (
                    <TableRow key={index} className={`transition-colors ${
                      theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                    }`}>
                      <TableCell>
                        <Input
                          value={article.articleNo}
                          onChange={(e) => handleArticleChange(index, 'articleNo', e.target.value)}
                          disabled={isReadOnly}
                          className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={article.articleDescription || ''}
                          disabled={isReadOnly}
                          onValueChange={(value) => handleArticleChange(index, 'articleDescription', value)}
                        >
                          <SelectTrigger className={`transition-colors duration-200 ${inputStateClasses} ${isReadOnly ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}>
                            <SelectValue placeholder="Select article description" />
                          </SelectTrigger>
                          <SelectContent>
                            {articleDescriptions.length > 0 ? (
                              articleDescriptions.map((desc, descIndex) => (
                                <SelectItem key={descIndex} value={desc}>
                                  {desc}
                                </SelectItem>
                              ))
                            ) : (
                              <div className="px-2 py-1.5 text-sm text-slate-500">
                                No descriptions available
                              </div>
                            )}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={article.endingInvtyQty}
                          onChange={(e) => handleArticleChange(index, 'endingInvtyQty', e.target.value)}
                          disabled={isReadOnly}
                          className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={article.endingInvtyUom}
                          onChange={(e) => handleArticleChange(index, 'endingInvtyUom', e.target.value)}
                          disabled={isReadOnly}
                          className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={article.salesOrderQty}
                          onChange={(e) => handleArticleChange(index, 'salesOrderQty', e.target.value)}
                          disabled={isReadOnly}
                          className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={article.salesOrderUom}
                          onChange={(e) => handleArticleChange(index, 'salesOrderUom', e.target.value)}
                          disabled={isReadOnly}
                          className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  articles && articles.length > 0 ? (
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
                  )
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
                  {orderSlip.approvedByName || '—'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Approval Signature & Date (placed after article details) */}
        {(String(orderSlip.status_id) === '3' || statusDisplay?.toUpperCase() === 'APPROVED') && (
          <div className={`rounded-lg transition-colors duration-200 p-4 sm:p-6 ${
            theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
          }`}>
            <h4 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
              Approval Details
            </h4>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                Date Approved: {orderSlip.approved_date ? formatDateSafe(orderSlip.approved_date) : (orderSlip.approvedDate || orderSlip.approved_at || orderSlip.dateApproved ? formatDateSafe(orderSlip.approvedDate || orderSlip.approved_at || orderSlip.dateApproved) : '—')}
              </div>
              <div className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                <span className={`text-xs font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Approver:</span>{' '}
                {formatApprover(orderSlip)}
              </div>
              {(orderSlip.signature || orderSlip.signature_url || orderSlip.signatureUrl) ? (
                <div className="flex items-center gap-3">
                  <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Signature:</span>
                  <img
                    src={orderSlip.signature || orderSlip.signature_url || orderSlip.signatureUrl || ''}
                    alt="Signature"
                    className="h-16 bg-white rounded-sm p-1 border border-slate-200/70"
                    onError={(e) => {
                      const currentSrc = e.target.src
                      const baseUrl = window.location.origin
                      const currentPath = currentSrc.replace(baseUrl, '')
                      const docNum = orderSlip.doc_num || orderSlip.seriesNumber
                      
                      if (docNum) {
                        const altPaths = [
                          `/storage/order-slip-signatures/${encodeURIComponent(docNum)}.png`,
                          `/storage/order-slip-signatures/${docNum.replace(/:/g, '%3A')}.png`,
                          `/storage/order-slip-signatures/${docNum}.png`
                        ].filter(path => !currentPath.includes(path))
                        
                        if (altPaths.length > 0 && !e.target.dataset.triedAlt) {
                          e.target.dataset.triedAlt = 'true'
                          e.target.src = altPaths[0]
                        } else {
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

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{confirmDialog.title}</DialogTitle>
          </DialogHeader>
          {confirmDialog.description && (
            <p className="text-sm text-slate-600 dark:text-slate-300">{confirmDialog.description}</p>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={closeConfirmDialog}
              disabled={isSaving || isCancelling}
            >
              No
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDialogConfirm}
              disabled={isSaving || isCancelling}
            >
              {confirmDialog.confirmLabel || 'Confirm'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={successDialog.open} onOpenChange={(open) => setSuccessDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-emerald-600 dark:text-emerald-400">{successDialog.title}</DialogTitle>
          </DialogHeader>
          {successDialog.message && (
            <p className="text-sm text-slate-600 dark:text-slate-300">{successDialog.message}</p>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <Button
              type="button"
              onClick={() => {
                closeSuccessDialog()
                window.location.reload()
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Print Preview Dialog */}
      <Dialog open={showPrintPreview} onOpenChange={setShowPrintPreview}>
        <DialogContent 
          className="max-w-5xl max-h-[90vh] overflow-auto"
          key={`preview-${formData.seriesNumber}-${formData.branch}-${formData.vendorCode}`}
        >
          <DialogHeader>
            <DialogTitle>Print Preview</DialogTitle>
          </DialogHeader>
          
          {/* Print Preview Content */}
          <div 
            className="bg-white p-6 print:p-4 text-black" 
            id="print-preview"
            style={{ fontFamily: 'Arial, sans-serif' }}
          >
            <style>{`
              @media print {
                body * {
                  visibility: hidden;
                }
                #print-preview, #print-preview * {
                  visibility: visible;
                  color: black !important;
                  font-family: Arial, sans-serif !important;
                }
                #print-preview {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                }
                #print-preview table {
                  border-collapse: collapse;
                }
                #print-preview table th,
                #print-preview table td {
                  border: 1px solid black !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            `}</style>
            
            {/* Header */}
            <div className="mb-4">
              <div className="flex justify-end items-start mb-3">
                <div className="text-right">
                  <div className="text-sm">Series#-{formData.seriesNumber || '—'}</div>
                </div>
              </div>
              <div className="text-center mb-3">
                <h1 className="text-3xl font-bold uppercase tracking-wide">STOCK ORDER SLIP</h1>
              </div>
              <div className="text-center mb-3">
                <div className="text-sm">Branch: {formData.branch || '—'}</div>
              </div>
              <div className="text-center text-xs mb-4">
                <div>Note: Please attach this Sales Order Slip to the Delivery Receipt (DR) upon delivery to the store or DC.</div>
              </div>
            </div>

            {/* Vendor and Delivery Information */}
            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <div className="mb-1"><strong>VENDOR CODE:</strong> {formData.vendorCode || '—'}</div>
                <div><strong>VENDOR NAME:</strong> {formData.vendorName || '—'}</div>
              </div>
              <div className="text-right">
                <div className="mb-1"><strong>DELIVERY SCHEDULE:</strong></div>
                <div className="mb-1"><strong>DELIVERY DATE:</strong></div>
                <div><strong>DATE PREPARED:</strong> {formData.datePrepared ? formatDateForPrint(formData.datePrepared) : '—'}</div>
              </div>
            </div>

            {/* Article Details Table */}
            <div className="mb-4">
              <table className="w-full border-collapse border border-black text-sm" style={{ borderWidth: '1px' }}>
                <thead>
                  <tr>
                    <th className="border border-black p-2 text-left font-semibold" style={{ borderWidth: '1px' }}>ARTICLE NO.</th>
                    <th className="border border-black p-2 text-left font-semibold" style={{ borderWidth: '1px' }}>ARTICLE DESCRIPTION</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>ENDING INVTY QTY</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>ENDING INVTY UOM</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>SALES ORDER QTY</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>SALES ORDER UOM</th>
                  </tr>
                </thead>
                <tbody>
                  {displayArticles && displayArticles.length > 0 && displayArticles.some(a => a.articleNo || a.articleDescription || a.endingInvtyQty || a.salesOrderQty) ? (
                    displayArticles
                      .filter(a => a.articleNo || a.articleDescription || a.endingInvtyQty || a.salesOrderQty)
                      .map((article, index) => (
                        <tr key={`article-${index}-${article.articleNo || ''}-${article.articleDescription || ''}`}>
                          <td className="border border-black p-2" style={{ borderWidth: '1px' }}>{article.articleNo || '—'}</td>
                          <td className="border border-black p-2" style={{ borderWidth: '1px' }}>{article.articleDescription || '—'}</td>
                          <td className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>{formatNumber(article.endingInvtyQty)}</td>
                          <td className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>{article.endingInvtyUom || '—'}</td>
                          <td className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>{formatNumber(article.salesOrderQty)}</td>
                          <td className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>{article.salesOrderUom || '—'}</td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>
                        No articles found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Page Number */}
            <div className="text-center mt-6 text-sm">
              Page 1
            </div>
          </div>
          
          {/* Print Button - Bottom */}
          <div className="flex justify-end mt-4 pt-4 border-t no-print">
            <Button
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
    </div>
        </DialogContent>
      </Dialog>
    </Layout>
  )
}
