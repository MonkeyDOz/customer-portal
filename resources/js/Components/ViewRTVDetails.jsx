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
  Download,
  File,
  Eye,
  Upload,
  Trash2,
  AlertCircle,
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useEffect, useState, useRef } from 'react'
import { router } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/Components/ui/dialog'

const csrfToken = typeof document !== 'undefined'
  ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  : null

// Get status display value from status object (tbl_customer_status)
const getStatusDisplay = (rtv) => {
  if (!rtv) return 'Pending'
  if (rtv.status?.status_name) return rtv.status.status_name
  if (rtv.status?.name) return rtv.status.name
  if (typeof rtv.status === 'string') return rtv.status
  if (rtv.status_id !== null && rtv.status_id !== undefined) {
    return `Status ${rtv.status_id}`
  }
  return 'Pending'
}

// Format created by user name
const formatCreatedBy = (rtv) => {
  if (rtv?.created_by_user) {
    const user = rtv.created_by_user
    const fullName = `${user.user_firstname || ''} ${user.user_lastname || ''}`.trim()
    if (fullName) return fullName
    return user.display_name || user.username || `User #${user.id || 'N/A'}`
  }
  const createdBy = rtv?.created_by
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

// Extract series number from doc_num (strip prefix before the first colon)
const extractSeriesNumber = (docNum) => {
  if (!docNum) return '—'
  const colonIndex = docNum.indexOf(':')
  if (colonIndex === -1) return docNum
  const result = docNum.slice(colonIndex + 1).trim()
  return result || docNum
}

// Helper function to format numbers for display (remove trailing zeros for decimals)
const formatNumber = (value) => {
  if (!value && value !== 0) return ''
  const num = parseFloat(value)
  if (isNaN(num)) return ''
  // If it's a whole number, display without decimals, otherwise show up to 2 decimals
  return num % 1 === 0 ? num.toString() : num.toFixed(2).replace(/\.?0+$/, '')
}

// Format backend validation errors for display
const formatServerErrors = (errors) => {
  if (!errors || typeof errors !== 'object') return ''

  const messages = Object.values(errors)
    .flat()
    .filter((message) => typeof message === 'string' && message.trim().length > 0)

  if (messages.length === 0) return ''

  return messages.map((msg) => `• ${msg}`).join('\n')
}

// Format file size for display
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

// Get file icon based on file type
const getFileIcon = (fileType) => {
  if (!fileType) return File
  const type = fileType.toLowerCase()
  if (type.includes('pdf')) return File
  if (type.includes('image')) return Eye
  if (type.includes('word') || type.includes('document')) return File
  return File
}

// Check if file can be viewed in browser
const canViewInBrowser = (fileType) => {
  if (!fileType) return false
  const type = fileType.toLowerCase()
  return type.includes('pdf') || type.includes('image')
}

const emptyArticle = {
  articleNo: '',
  articleDescription: '',
  endingInvtyQty: '',
  endingInvtyUom: '',
  salesOrderQty: '',
  salesOrderUom: ''
}

const createInitialFormData = (rtv) => {
  if (!rtv) {
    return {
      branch: '',
      seriesNumber: '',
      vendorCode: '',
      vendorName: '',
      rtvReferenceNum: '',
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

  const items = Array.isArray(rtv.items) ? rtv.items : []
  const seriesNumber = extractSeriesNumber(rtv.doc_num)

  const articles = items.map(item => ({
    articleNo: item.article_num || '',
    articleDescription: item.article_description || '',
    endingInvtyQty: item.ending_inv_qty || '',
    endingInvtyUom: item.ending_inv_uom || '',
    salesOrderQty: item.sales_order_qty || '',
    salesOrderUom: item.sales_order_uom || ''
  }))

  return {
    branch: rtv.branch || '',
    seriesNumber: seriesNumber,
    vendorCode: rtv.vendor_code || '',
    vendorName: rtv.vendor_name || '',
    rtvReferenceNum: rtv.rtv_reference_num || '',
    deliveryDate: '',
    datePrepared: rtv.date_created ? new Date(rtv.date_created).toISOString().split('T')[0] : '',
    articles: articles.length > 0 ? articles : [{ ...emptyArticle }],
    preparedByName: '',
    preparedByRole: 'SC/Merchandiser',
    checkedByName: '',
    checkedByRole: 'Selling Supervisor',
    approvedByName: '',
    approvedByRole: 'Store Manager /ASM',
    receivedByRole: 'RDU Checker',
    createdByDisplay: formatCreatedBy(rtv),
    statusDisplay: getStatusDisplay(rtv),
    dateCreatedDisplay: rtv.date_created ? formatDateForPrint(rtv.date_created) : ''
  }
}

export default function ViewRTVDetails({ auth, rtv, vendors = [], articleDescriptions = [] }) {
  const { theme } = useTheme()
  const [showPrintPreview, setShowPrintPreview] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [formData, setFormData] = useState(() => createInitialFormData(rtv))
  const [newAttachments, setNewAttachments] = useState([]) // New files to upload
  const [attachmentsToDelete, setAttachmentsToDelete] = useState([]) // Attachment IDs to delete
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)
  const [errorModal, setErrorModal] = useState({ open: false, title: '', message: '' })
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    onConfirm: null,
  })

  useEffect(() => {
    setFormData(createInitialFormData(rtv))
    setNewAttachments([])
    setAttachmentsToDelete([])
  }, [rtv])

  if (!rtv) {
    return (
      <Layout auth={auth}>
        <div className="flex items-center justify-center min-h-screen">
          <p className={`text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
            RTV not found
          </p>
        </div>
      </Layout>
    )
  }

  const displayArticles = formData.articles && formData.articles.length > 0 ? formData.articles : [{ ...emptyArticle }]
  const currentStatusDisplay = getStatusDisplay(rtv)
  const normalizedStatusDisplay = currentStatusDisplay?.toLowerCase()
  const isProtectedStatus = ['approved', 'rejected', 'cancelled'].includes(normalizedStatusDisplay)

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
  const permanentlyDisabledClasses = 'cursor-not-allowed opacity-80 select-none'
  const isRtvCancelled = rtv?.status_id === 5 || normalizedStatusDisplay === 'cancelled'

  const handleEdit = () => {
    setFormData(createInitialFormData(rtv))
    setIsEditing(true)
  }

  const handleCancel = () => {
    setFormData(createInitialFormData(rtv))
    setNewAttachments([])
    setAttachmentsToDelete([])
    setIsEditing(false)
  }

  const handleFileUpload = (files) => {
    if (!files || files.length === 0) return
    
    const fileArray = Array.from(files)
    
    // Filter valid file types
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    const validFiles = fileArray.filter(file => {
      return allowedTypes.includes(file.type) || 
             ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'].some(ext => 
               file.name.toLowerCase().endsWith(ext)
             )
    })
    
    if (validFiles.length === 0) {
      setErrorModal({
        open: true,
        title: 'Invalid File Type',
        message: 'Please upload only PDF, JPG, PNG, DOC, or DOCX files.'
      })
      return
    }
    
    setNewAttachments(prev => [...prev, ...validFiles])
    
    // Clear the input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFileInputChange = (e) => {
    handleFileUpload(e.target.files)
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    handleFileUpload(files)
  }

  const removeNewAttachment = (index) => {
    setNewAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const markAttachmentForDeletion = (attachmentId) => {
    setAttachmentsToDelete(prev => [...prev, attachmentId])
  }

  const unmarkAttachmentForDeletion = (attachmentId) => {
    setAttachmentsToDelete(prev => prev.filter(id => id !== attachmentId))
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

  const handleSaveClick = () => {
    openConfirmDialog({
      title: 'Save changes?',
      description: 'This will update the RTV with your latest edits.',
      confirmLabel: 'Save',
      onConfirm: submitSave,
    })
  }

  const submitSave = async () => {
    if (isSaving) return

    if (!rtv?.id) {
      setErrorModal({
        open: true,
        title: 'Error',
        message: 'Unable to save changes because the RTV id is missing.'
      })
      return
    }

    const trimmedBranch = formData.branch?.trim()
    const trimmedVendorCode = formData.vendorCode?.trim()

    if (!trimmedBranch) {
      setErrorModal({
        open: true,
        title: 'Validation Error',
        message: 'Branch is required.'
      })
      return
    }

    if (!trimmedVendorCode) {
      setErrorModal({
        open: true,
        title: 'Validation Error',
        message: 'Vendor code is required.'
      })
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
      salesOrderQty: parseNumericValue(article.salesOrderQty),
    }))

    const payload = {
      branch: trimmedBranch,
      seriesNumber: formData.seriesNumber?.trim() || rtv.doc_num || null,
      vendorCode: trimmedVendorCode,
      vendorName: formData.vendorName?.trim() || null,
      rtvReferenceNum: formData.rtvReferenceNum?.trim() || null,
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
      
      // Prepare FormData if there are new attachments
      const hasNewAttachments = newAttachments.length > 0
      const hasAttachmentsToDelete = attachmentsToDelete.length > 0
      
    let requestBody
    let requestMethod = 'PUT'
      let headers = {
        'X-CSRF-TOKEN': csrfToken || '',
        'X-Requested-With': 'XMLHttpRequest',
      }
      
      if (hasNewAttachments || hasAttachmentsToDelete) {
        // Use FormData for file uploads
        const formData = new FormData()
        
        // Laravel can't parse multipart payloads when the HTTP verb is PUT.
        // We tunnel the method via _method and send as POST.
        formData.append('_method', 'PUT')
        requestMethod = 'POST'

        // Add all regular fields
        Object.keys(payload).forEach(key => {
          if (key === 'articles') {
            formData.append(key, JSON.stringify(payload[key]))
          } else {
            formData.append(key, payload[key] || '')
          }
        })
        
        // Add new attachments
        newAttachments.forEach((file) => {
          formData.append('attachments[]', file)
        })
        
        // Add attachments to delete
        attachmentsToDelete.forEach((id, index) => {
          formData.append(`attachmentsToDelete[${index}]`, id)
        })
        
        requestBody = formData
        // Don't set Content-Type header - browser will set it with boundary for FormData
      } else {
        // Use JSON for regular updates
        headers['Content-Type'] = 'application/json'
        requestBody = JSON.stringify(payload)
      }
      
      const response = await fetch(`/api/rtv/${rtv.id}`, {
        method: requestMethod,
        headers: headers,
        credentials: 'same-origin',
        body: requestBody,
      })

      if (!response.ok) {
        if (response.status === 422) {
          let errorPayload = null
          try {
            errorPayload = await response.json()
          } catch (parseError) {
            console.warn('Unable to parse validation errors:', parseError)
          }

          const formattedErrors = formatServerErrors(errorPayload?.errors)
          const validationMessage = errorPayload?.message || 'Validation failed. Please review your entries.'
          throw new Error(
            formattedErrors ? `${validationMessage}\n${formattedErrors}` : validationMessage
          )
        }

        const errorText = await response.text().catch(() => '')
        throw new Error(errorText || 'Failed to update RTV.')
      }

      setIsEditing(false)
      window.location.reload()
    } catch (error) {
      console.error('RTV update failed:', error)
      setErrorModal({
        open: true,
        title: 'Error',
        message: error?.message || 'Failed to update RTV. Please try again.'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelRtvClick = () => {
    if (isRtvCancelled) return
    openConfirmDialog({
      title: 'Cancel RTV?',
      description: 'Are you sure you want to cancel this RTV? This action cannot be undone.',
      confirmLabel: 'Confirm',
      onConfirm: performCancelRtv,
    })
  }

  const performCancelRtv = async () => {
    if (isCancelling || !rtv?.id) return
    try {
      setIsCancelling(true)
      const response = await fetch(`/api/rtv/${rtv.id}/cancel`, {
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
        throw new Error(errorText || 'Failed to cancel RTV.')
      }

      window.location.reload()
    } catch (error) {
      console.error('RTV cancel failed:', error)
      setErrorModal({
        open: true,
        title: 'Error',
        message: error?.message || 'Failed to cancel RTV. Please try again.'
      })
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
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
              onClick={() => router.visit('/RTV')}
                className={`transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'text-slate-200 hover:text-white hover:bg-slate-700'
                    : 'text-white hover:bg-slate-500'
                }`}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                  View RTV {rtv?.doc_num ? `#${rtv.doc_num}` : ''}
                </h1>
            </div>
            <div className="ml-auto flex flex-col items-end gap-3">
              {/* Status Display */}
              <div className={`px-3 py-1.5 rounded-full text-sm font-semibold shadow-sm ${
                normalizedStatusDisplay === 'approved' 
                  ? 'bg-green-500/90 text-white'
                  : normalizedStatusDisplay === 'rejected' || normalizedStatusDisplay === 'cancelled'
                  ? 'bg-red-500/90 text-white'
                  : normalizedStatusDisplay === 'pending'
                  ? 'bg-yellow-500/90 text-white'
                  : theme === 'dark'
                  ? 'bg-slate-700/90 text-slate-100'
                  : 'bg-white/20 text-white'
              }`}>
                Status: {currentStatusDisplay}
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {!isProtectedStatus && (
                  !isEditing ? (
                    <Button
                      type="button"
                      onClick={handleEdit}
                      disabled={isCancelling}
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-70"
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
                        className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-70"
                      >
                        <Save className="h-4 w-4" />
                        {isSaving ? 'Saving...' : 'Save'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={isSaving || isCancelling}
                        className="inline-flex items-center gap-2"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </Button>
                    </>
                  )
                )}
                {!isProtectedStatus && !isRtvCancelled && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleCancelRtvClick}
                    disabled={isCancelling || isSaving}
                    className="inline-flex items-center gap-2"
                  >
                    {isCancelling ? 'Cancelling...' : 'Cancel RTV'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Form Section - View Mode */}
        <div className={`rounded-2xl border shadow-lg p-6 transition-colors duration-200 ${
            theme === 'dark'
              ? 'border-slate-700 bg-slate-800'
              : 'border-slate-200 bg-white'
        }`}>
          <div className="space-y-6">
            {/* Header Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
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
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  RTV Reference Number
                </Label>
                <Input
                  value={formData.rtvReferenceNum}
                  readOnly
                  disabled
                  className={`transition-colors duration-200 ${inputStateClasses} ${permanentlyDisabledClasses}`}
                />
              </div>
            </div>

            {/* Vendor Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  VENDOR CODE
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
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  VENDOR NAME
                </Label>
                <Input
                  value={formData.vendorName}
                  onChange={(e) => handleFieldChange('vendorName', e.target.value)}
                  disabled={isReadOnly}
                  className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                />
              </div>

            </div>

            {/* Article Details Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Article Details
                </Label>
              </div>

              <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'border-slate-600 bg-slate-800' 
                  : 'border-slate-200 bg-white'
              }`}>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                      }`}>
                    <TableHead className={`font-semibold transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>ARTICLE NO.</TableHead>
                    <TableHead className={`font-semibold transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>ARTICLE DESCRIPTION</TableHead>
                    <TableHead className={`font-semibold transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>RTV QTY</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                      {displayArticles.map((article, index) => (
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
                              value={article.salesOrderQty}
                              onChange={(e) => handleArticleChange(index, 'salesOrderQty', e.target.value)}
                              disabled={isReadOnly}
                              className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
                            />
                          </TableCell>
                </TableRow>
                      ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

            {/* Attachments Section */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <Label className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Uploaded Files
                </Label>
                <span className={`text-sm ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  {(() => {
                    const existingCount = rtv?.attachments?.filter(a => !attachmentsToDelete.includes(a.id)).length || 0
                    const newCount = newAttachments.length
                    const total = existingCount + newCount
                    return `${total} file${total !== 1 ? 's' : ''}`
                  })()}
                </span>
              </div>

              {/* Existing Attachments */}
              {rtv?.attachments && rtv.attachments.filter(a => !attachmentsToDelete.includes(a.id)).length > 0 && (
                <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'border-slate-600 bg-slate-800' 
                    : 'border-slate-200 bg-white'
                }`}>
                  <div className="divide-y divide-slate-200 dark:divide-slate-700">
                    {rtv.attachments
                      .filter(attachment => !attachmentsToDelete.includes(attachment.id))
                      .map((attachment, index) => {
                        const fileUrl = `/storage/${attachment.attachment_path}`
                        const FileIcon = getFileIcon(attachment.file_type)
                        const canView = canViewInBrowser(attachment.file_type)
                        const isMarkedForDeletion = attachmentsToDelete.includes(attachment.id)
                        
                        return (
                          <div 
                            key={attachment.id || index}
                            className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${
                              isMarkedForDeletion 
                                ? 'opacity-50 bg-red-50 dark:bg-red-900/10' 
                                : theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className={`flex-shrink-0 p-2 rounded ${
                                  theme === 'dark' 
                                    ? 'bg-slate-700 text-slate-300' 
                                    : 'bg-slate-100 text-slate-600'
                                }`}>
                                  <FileIcon className="h-5 w-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`font-medium truncate ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-900'
                                  }`}>
                                    {attachment.attachment_name || 'Untitled File'}
                                    {isMarkedForDeletion && (
                                      <span className={`ml-2 text-xs ${
                                        theme === 'dark' ? 'text-red-400' : 'text-red-600'
                                      }`}>
                                        (Will be deleted)
                                      </span>
                                    )}
                                  </p>
                                  <div className="flex items-center gap-3 mt-1">
                                    {attachment.file_size && (
                                      <span className={`text-xs ${
                                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                      }`}>
                                        {formatFileSize(attachment.file_size)}
                                      </span>
                                    )}
                                    {attachment.file_type && (
                                      <span className={`text-xs px-2 py-0.5 rounded ${
                                        theme === 'dark' 
                                          ? 'bg-slate-700 text-slate-300' 
                                          : 'bg-slate-100 text-slate-600'
                                      }`}>
                                        {attachment.file_type.split('/')[1]?.toUpperCase() || 'FILE'}
                                      </span>
                                    )}
                                    {attachment.created_at && (
                                      <span className={`text-xs ${
                                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                      }`}>
                                        {formatDateForPrint(attachment.created_at)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {!isReadOnly && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      if (isMarkedForDeletion) {
                                        unmarkAttachmentForDeletion(attachment.id)
                                      } else {
                                        markAttachmentForDeletion(attachment.id)
                                      }
                                    }}
                                    className={`gap-2 ${
                                      isMarkedForDeletion
                                        ? theme === 'dark'
                                          ? 'text-green-300 hover:text-green-100 hover:bg-green-900/20'
                                          : 'text-green-600 hover:text-green-800 hover:bg-green-50'
                                        : theme === 'dark'
                                          ? 'text-red-300 hover:text-red-100 hover:bg-red-900/20'
                                          : 'text-red-600 hover:text-red-800 hover:bg-red-50'
                                    }`}
                                    title={isMarkedForDeletion ? "Restore file" : "Delete file"}
                                  >
                                    {isMarkedForDeletion ? (
                                      <X className="h-4 w-4" />
                                    ) : (
                                      <Trash2 className="h-4 w-4" />
                                    )}
                                    {isMarkedForDeletion ? 'Restore' : 'Delete'}
                                  </Button>
                                )}
                                {canView && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => window.open(fileUrl, '_blank')}
                                    className={`gap-2 ${
                                      theme === 'dark' 
                                        ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700' 
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                                    title="View file"
                                  >
                                    <Eye className="h-4 w-4" />
                                    View
                                  </Button>
                                )}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const link = document.createElement('a')
                                    link.href = fileUrl
                                    link.download = attachment.attachment_name || 'download'
                                    document.body.appendChild(link)
                                    link.click()
                                    document.body.removeChild(link)
                                  }}
                                  className={`gap-2 ${
                                    theme === 'dark' 
                                      ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700' 
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                  }`}
                                  title="Download file"
                                >
                                  <Download className="h-4 w-4" />
                                  Download
                                </Button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              )}

              {/* New Attachments (in edit mode) */}
              {isEditing && newAttachments.length > 0 && (
                <div className="space-y-2">
                  <Label className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    New Files to Upload ({newAttachments.length})
                  </Label>
                  <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'border-slate-600 bg-slate-800' 
                      : 'border-slate-200 bg-white'
                  }`}>
                    <div className="divide-y divide-slate-200 dark:divide-slate-700">
                      {newAttachments.map((file, index) => (
                        <div 
                          key={index}
                          className={`p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${
                            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className={`flex-shrink-0 p-2 rounded ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 text-slate-300' 
                                  : 'bg-slate-100 text-slate-600'
                              }`}>
                                <File className="h-4 w-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`font-medium truncate ${
                                  theme === 'dark' ? 'text-slate-200' : 'text-slate-900'
                                }`}>
                                  {file.name}
                                </p>
                                <p className={`text-xs mt-0.5 ${
                                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                }`}>
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeNewAttachment(index)}
                              className={`h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 ${
                                theme === 'dark' ? 'hover:bg-red-900/20' : 'hover:bg-red-50'
                              }`}
                              title="Remove file"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* File Upload Zone (in edit mode) */}
              {isEditing && (
                <div
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 cursor-pointer ${
                    isDragging
                      ? theme === 'dark'
                        ? 'border-blue-500 bg-blue-900/20'
                        : 'border-blue-500 bg-blue-50'
                      : theme === 'dark'
                      ? 'border-slate-600 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800'
                      : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                  
                  <div className="flex flex-col items-center justify-center text-center space-y-3">
                    <div className={`p-3 rounded-full ${
                      theme === 'dark' 
                        ? 'bg-slate-700 text-slate-300' 
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isDragging ? (
                        <Upload className="h-6 w-6" />
                      ) : (
                        <File className="h-6 w-6" />
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <p className={`text-sm font-medium ${
                        theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                      }`}>
                        {isDragging ? 'Drop files here' : 'Click to add files or drag and drop'}
                      </p>
                      <p className={`text-xs ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>
                        Any file type is allowed except videos. Maximum size is determined by the server.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {(!rtv?.attachments || rtv.attachments.filter(a => !attachmentsToDelete.includes(a.id)).length === 0) && 
               newAttachments.length === 0 && !isEditing && (
                <div className={`text-center py-8 rounded-lg border ${
                  theme === 'dark' 
                    ? 'border-slate-600 bg-slate-800/50' 
                    : 'border-slate-200 bg-slate-50'
                }`}>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    No files uploaded
                  </p>
                </div>
              )}
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Created By
                </Label>
                <Input
                  value={formData.createdByDisplay}
                  readOnly
                  disabled
                  className={`transition-colors duration-200 ${inputStateClasses} ${permanentlyDisabledClasses}`}
                />
        </div>
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Status
                </Label>
                <Input
                  value={formData.statusDisplay}
                  readOnly
                  disabled
                  className={`transition-colors duration-200 ${inputStateClasses} ${permanentlyDisabledClasses}`}
                />
    </div>
    <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Date Created
                </Label>
                <Input
                  value={formData.dateCreatedDisplay}
                  readOnly
                  disabled
                  className={`transition-colors duration-200 ${inputStateClasses} ${permanentlyDisabledClasses}`}
                />
              </div>
      </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPrintPreview(true)}
                className={`transition-colors duration-200 ${
          theme === 'dark'
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
        }`}
      >
                <Printer className="h-4 w-4 mr-2" />
                Print Preview
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Modal */}
      <Dialog open={errorModal.open} onOpenChange={(open) => setErrorModal(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              {errorModal.title || 'Error'}
            </DialogTitle>
            {errorModal.message && (
              <DialogDescription className="sr-only">
                {errorModal.message}
              </DialogDescription>
            )}
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <p
              className={`text-base whitespace-pre-line transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              {errorModal.message}
            </p>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              onClick={() => setErrorModal({ open: false, title: '', message: '' })}
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100' 
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{confirmDialog.title}</DialogTitle>
            {confirmDialog.description && (
              <DialogDescription>
                {confirmDialog.description}
              </DialogDescription>
            )}
          </DialogHeader>
          {!confirmDialog.description && (
            <DialogDescription className="sr-only">
              Confirm action dialog
            </DialogDescription>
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
                  padding: 20px;
                }
                #print-preview table {
                  border-collapse: collapse;
                  width: 100%;
                  margin: 0 auto;
                }
                #print-preview table th,
                #print-preview table td {
                  border: 1px solid black !important;
                  padding: 8px !important;
                }
                #print-preview table th {
                  background-color: #f0f0f0 !important;
                  font-weight: bold;
                }
                #print-preview .grid {
                  display: grid;
                }
                #print-preview .flex {
                  display: flex;
                }
                .no-print {
                  display: none !important;
                }
                @page {
                  margin: 1cm;
                }
              }
            `}</style>
            
            {/* Header */}
            <div className="mb-6">
              <div className="flex justify-end items-start mb-4">
                <div className="text-right">
                  <div className="text-sm font-semibold">Series#-{formData.seriesNumber || '—'}</div>
                </div>
              </div>
              <div className="text-center mb-4">
                <h1 className="text-3xl font-bold uppercase tracking-wide">RETURN TO VENDOR (RTV)</h1>
              </div>
              <div className="text-center mb-3">
                <div className="text-base font-semibold">Branch: {formData.branch || '—'}</div>
              </div>
              <div className="text-center text-xs mb-4 italic">
                <div>Note: Please attach this RTV form to the Delivery Receipt (DR) upon delivery to the store or DC.</div>
              </div>
            </div>

            {/* Vendor and Delivery Information */}
            <div className="grid grid-cols-2 gap-8 mb-6 text-sm">
              <div className="space-y-2">
                <div className="flex items-start">
                  <strong className="min-w-[140px]">VENDOR CODE:</strong>
                  <span className="ml-2">{formData.vendorCode || '—'}</span>
                </div>
                <div className="flex items-start">
                  <strong className="min-w-[140px]">VENDOR NAME:</strong>
                  <span className="ml-2">{formData.vendorName || '—'}</span>
                </div>
                <div className="flex items-start">
                  <strong className="min-w-[140px]">RTV REFERENCE NUM:</strong>
                  <span className="ml-2">{formData.rtvReferenceNum || '—'}</span>
                </div>
              </div>
              <div className="text-right space-y-2">
                <div>
                  <strong>DELIVERY SCHEDULE:</strong>
                </div>
                <div>
                  <strong>DELIVERY DATE:</strong>
                </div>
                <div>
                  <strong>DATE PREPARED:</strong> {formData.datePrepared ? formatDateForPrint(formData.datePrepared) : '—'}
                </div>
              </div>
            </div>

            {/* Article Details Table */}
            <div className="mb-6">
              <table className="w-full border-collapse border border-black text-sm" style={{ borderWidth: '1px', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '60%' }} />
                  <col style={{ width: '20%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="border border-black p-2 text-left font-semibold bg-gray-100" style={{ borderWidth: '1px' }}>ARTICLE NO.</th>
                    <th className="border border-black p-2 text-left font-semibold bg-gray-100" style={{ borderWidth: '1px' }}>ARTICLE DESCRIPTION</th>
                    <th className="border border-black p-2 text-center font-semibold bg-gray-100" style={{ borderWidth: '1px' }}>RTV QTY</th>
                  </tr>
                </thead>
                <tbody>
                  {displayArticles && displayArticles.length > 0 && displayArticles.some(a => a.articleNo || a.articleDescription || a.salesOrderQty) ? (
                    displayArticles
                      .filter(a => a.articleNo || a.articleDescription || a.salesOrderQty)
                      .map((article, index) => (
                        <tr key={`article-${index}-${article.articleNo || ''}-${article.articleDescription || ''}`}>
                          <td className="border border-black p-2 align-top" style={{ borderWidth: '1px' }}>{article.articleNo || '—'}</td>
                          <td className="border border-black p-2 align-top" style={{ borderWidth: '1px' }}>{article.articleDescription || '—'}</td>
                          <td className="border border-black p-2 text-center align-top" style={{ borderWidth: '1px' }}>{formatNumber(article.salesOrderQty) || '—'}</td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="border border-black p-4 text-center" style={{ borderWidth: '1px' }}>
                        No articles found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Page Number */}
            <div className="text-center mt-8 text-sm text-gray-600">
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
