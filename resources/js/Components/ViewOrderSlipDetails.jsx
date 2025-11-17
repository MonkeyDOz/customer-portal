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
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

const csrfToken = typeof document !== 'undefined'
  ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  : null

// Get status display value from status object (tbl_customer_status)
const getStatusDisplay = (orderSlip) => {
  if (!orderSlip) return 'Pending'
  if (orderSlip.status?.status_name) return orderSlip.status.status_name
  if (orderSlip.status?.name) return orderSlip.status.name
  if (typeof orderSlip.status === 'string') return orderSlip.status
  if (orderSlip.status_id !== null && orderSlip.status_id !== undefined) {
    return `Status ${orderSlip.status_id}`
  }
  return 'Pending'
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

// Extract series number from doc_num (format: OS:YYYYMMDDHHMMSS####)
const extractSeriesNumber = (docNum) => {
  if (!docNum) return '—'
  if (docNum.startsWith('OS:')) {
    return docNum.substring(3)
  }
  return docNum
}

// Helper function to format numbers for display (remove trailing zeros for decimals)
const formatNumber = (value) => {
  if (!value && value !== 0) return ''
  const num = parseFloat(value)
  if (isNaN(num)) return ''
  // If it's a whole number, display without decimals, otherwise show up to 2 decimals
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
  const currentStatusDisplay = getStatusDisplay(orderSlip)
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
      window.location.reload()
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

      window.location.reload()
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
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
              onClick={() => router.visit('/OrderSlip')}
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
                View Order Slip {orderSlip.doc_num ? `#${orderSlip.doc_num}` : ''}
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
                  Series Number
                </Label>
                <Input
                  value={formData.seriesNumber}
                  onChange={(e) => handleFieldChange('seriesNumber', e.target.value)}
                  disabled={isReadOnly}
                  className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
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
                        }`}>ENDING INVTY QTY</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>ENDING INVTY UOM</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>SALES ORDER QTY</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>SALES ORDER UOM</TableHead>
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
                      ))}
              </TableBody>
            </Table>
          </div>
        </div>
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
                  onChange={(e) => handleFieldChange('createdByDisplay', e.target.value)}
                  disabled={isReadOnly}
                  className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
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
                  onChange={(e) => handleFieldChange('statusDisplay', e.target.value)}
                  disabled={isReadOnly}
                  className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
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
                  onChange={(e) => handleFieldChange('dateCreatedDisplay', e.target.value)}
                  disabled={isReadOnly}
                  className={`transition-colors duration-200 ${inputStateClasses} ${interactiveStateClasses}`}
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
              <div className="flex justify-between items-start mb-3">
                <div className="text-left">
                  <div className="text-xl font-bold">SM SUPERMARKET</div>
                </div>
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
