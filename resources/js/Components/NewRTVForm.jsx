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
  ShoppingCart,
  ArrowLeft,
  Save,
  X,
  Plus,
  Trash2,
  Building2,
  Printer,
  PenTool,
  CheckCircle,
  AlertCircle,
  Search,
  ChevronDown,
  Check,
  Upload,
  File
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useEffect, useRef } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

export default function NewRTVForm({ auth, branches = [], vendors = [], articleDescriptions = [], errors: pageErrors = {} }) {
  const { theme } = useTheme()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showPrintPreview, setShowPrintPreview] = useState(false)
  const [showConfirmationModal, setShowConfirmationModal] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [errorModal, setErrorModal] = useState({ open: false, title: '', message: '' })
  const [signatureModal, setSignatureModal] = useState(null) // 'prepared', 'checked', 'approved', 'received'
  const [signatures, setSignatures] = useState({
    prepared: null,
    checked: null,
    approved: null,
    received: null
  })
  const [articleDropdownOpen, setArticleDropdownOpen] = useState({}) // Track which dropdown is open
  const [articleSearchTerms, setArticleSearchTerms] = useState({}) // Track search terms for each article
  const [dropdownPosition, setDropdownPosition] = useState({}) // Track dropdown positions
  const dropdownRefs = useRef({}) // Refs for dropdown inputs
  const fileInputRef = useRef(null) // Ref for file input
  const [isBranchNumericMode, setIsBranchNumericMode] = useState(false)
  const [isDragging, setIsDragging] = useState(false) // Track drag and drop state
  const [formData, setFormData] = useState({
    branch: '',
    seriesNumber: '', // maps to tbl_rtv.doc_num
    vendorCode: '',   // maps to tbl_rtv.vendor_code
    vendorName: '',   // maps to tbl_rtv.vendor_name
    rtvReferenceNum: '', // RTV reference number
    deliveryDate: '',
    datePrepared: new Date().toISOString().split('T')[0],
    articles: [{
      articleNo: '',             // maps to tbl_rtv.article_num
      articleDescription: '',    // maps to tbl_rtv.article_description
      endingInvtyQty: '',        // maps to tbl_rtv.ending_inv_qty
      endingInvtyUom: '',        // maps to tbl_rtv.ending_inv_uom
      salesOrderQty: '',         // maps to tbl_rtv.sales_order_qty
      // salesOrderUom removed from UI; keep column optional in DB if needed
    }],
    preparedByName: '',
    preparedByRole: 'SC/Merchandiser',
    checkedByName: '',
    checkedByRole: 'Selling Supervisor',
    approvedByName: '',
    approvedByRole: 'Store Manager /ASM',
    receivedByRole: 'RDU Checker',
    attachments: []
  })

  // Helper function to format numbers for display (remove trailing zeros for decimals)
  const formatNumber = (value) => {
    if (!value && value !== 0) return ''
    const num = parseFloat(value)
    if (isNaN(num)) return ''
    // If it's a whole number, display without decimals, otherwise show up to 2 decimals
    return num % 1 === 0 ? num.toString() : num.toFixed(2).replace(/\.?0+$/, '')
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const isBranchBpInvalid = isBranchNumericMode && formData.branch.length !== 10

  const handleBranchChange = (value) => {
    if (isBranchNumericMode) {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10)
      setFormData(prev => ({ ...prev, branch: digitsOnly }))
    } else {
      handleInputChange('branch', value)
    }
  }

  const handleArticleChange = (index, field, value) => {
    const updatedArticles = [...formData.articles]
    updatedArticles[index] = {
      ...updatedArticles[index],
      [field]: value
    }
    setFormData(prev => ({ ...prev, articles: updatedArticles }))
  }

  const addArticle = () => {
    setFormData(prev => ({
      ...prev,
      articles: [...prev.articles, {
        articleNo: '',
        articleDescription: '',
        endingInvtyQty: '',
        endingInvtyUom: '',
        salesOrderQty: '',
        salesOrderUom: ''
      }]
    }))
  }

  const removeArticle = (index) => {
    if (formData.articles.length > 1) {
      setFormData(prev => ({
        ...prev,
        articles: prev.articles.filter((_, i) => i !== index)
      }))
    }
  }

  const handleFileUpload = (files) => {
    if (!files || files.length === 0) return
    
    const fileArray = Array.from(files)

    // Filter valid file types
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ]
    const validFiles = []
    const errors = []
    
    fileArray.forEach(file => {
      // Check file type
      const isValidType = allowedTypes.includes(file.type) || 
                         ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx', '.xls', '.xlsx', '.csv'].some(ext => 
                           file.name.toLowerCase().endsWith(ext)
                         )
      
      if (!isValidType) {
        errors.push(`${file.name}: Invalid file type`)
        return
      }
      
      validFiles.push(file)
    })
    
    if (validFiles.length === 0 && errors.length > 0) {
      setErrorModal({
        open: true,
        title: 'File Upload Error',
        message: 'No files were uploaded:\n\n' + errors.join('\n')
      })
      return
    }
    
    if (errors.length > 0) {
      setErrorModal({
        open: true,
        title: 'Some Files Skipped',
        message: errors.join('\n') + `\n\n${validFiles.length} file(s) were successfully added.`
      })
    }
    
    if (validFiles.length > 0) {
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...validFiles]
      }))
    }
    
    // Clear the input so users can select the same files again or add more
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

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }))
  }

  const handleVendorChange = (vendorCode) => {
    const vendor = vendors.find(v => v.code === vendorCode)
    setFormData(prev => ({
      ...prev,
      vendorCode: vendorCode,
      vendorName: vendor ? vendor.name : ''
    }))
  }

  const validateForm = () => {
    setErrorMessage('')

    if (!formData.branch || formData.branch.trim() === '') {
      setErrorMessage('Branch is required.')
      return { valid: false, validArticles: [] }
    }

    if (isBranchNumericMode && formData.branch.length !== 10) {
      setErrorMessage('BP code must be exactly 10 digits.')
      return { valid: false, validArticles: [] }
    }

    if (!formData.rtvReferenceNum || formData.rtvReferenceNum.trim() === '') {
      setErrorMessage('RTV reference number is required.')
      return { valid: false, validArticles: [] }
    }

    // Validate articles - all fields except articleNo are required
    const validationErrors = []
    const validArticles = formData.articles.filter((article, index) => {
      const hasData = article.articleDescription || 
                     article.salesOrderQty
      
      if (!hasData) return false
      
      // Check required fields (all except articleNo)
      const missingFields = []
      if (!article.articleDescription || article.articleDescription.trim() === '') {
        missingFields.push('Article Description')
      }
      if (!article.salesOrderQty || article.salesOrderQty === '') {
        missingFields.push('RTV Quantity')
      }
      if (missingFields.length > 0) {
        validationErrors.push(`Article ${index + 1}: Missing ${missingFields.join(', ')}`)
        return false
      }
      
      return true
    })

    if (validArticles.length === 0) {
      if (validationErrors.length > 0) {
        setErrorModal({
          open: true,
          title: 'Validation Error',
          message: 'Please complete all required fields for each article:\n\n' + validationErrors.join('\n')
        })
      } else {
        setErrorModal({
          open: true,
          title: 'No Articles Added',
          message: 'Please add at least one article with all required fields before submitting.'
        })
      }
      return { valid: false, validArticles: [] }
    }

    return { valid: true, validArticles }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate form first
    const validation = validateForm()
    if (!validation.valid) {
      return
    }

    // Show confirmation modal
    setShowConfirmationModal(true)
  }

  const handleConfirmSubmit = async () => {
    setShowConfirmationModal(false)
    setIsSubmitting(true)
    
    try {
      const validation = validateForm()
      if (!validation.valid) {
        setIsSubmitting(false)
        return
      }

      // Prepare data for submission based on tbl_rtv structure
      const rtvData = {
        seriesNumber: formData.seriesNumber,
        branch: formData.branch,
        vendorCode: formData.vendorCode,
        vendorName: formData.vendorName,
        rtvReferenceNum: formData.rtvReferenceNum,
        attachments: formData.attachments,
        // Backend will typically loop over these and insert into tbl_rtv
        articles: validation.validArticles.map(article => ({
          articleNo: article.articleNo || '',
          articleDescription: article.articleDescription || '',
          endingInvtyQty: article.endingInvtyQty || null,
          endingInvtyUom: article.endingInvtyUom || '',
          salesOrderQty: article.salesOrderQty || 0,
          salesOrderUom: article.salesOrderUom || '',
        })),
      }
      
      console.log('Submitting RTV:', rtvData)
      
      // Submit form data using Inertia router
      // Only use forceFormData if there are attachment files
      router.post('/rtv', rtvData, {
        forceFormData: formData.attachments && formData.attachments.length > 0,
        onSuccess: () => {
          console.log('RTV created successfully!')
          setErrorMessage('')
          setIsSubmitting(false)
          setShowSuccessModal(true)
        },
        onError: (errors) => {
          console.error('Validation errors:', errors)
          
          // Check for PostTooLargeException
          const errorMessage = errors.error || 
                               errors.message ||
                               errors.branch || 
                               errors.vendorCode || 
                               errors.articles || 
                               Object.values(errors)[0] || 
                               'Failed to create RTV. Please check the form and try again.'
          
          // Check if it's a size-related error
          if (errorMessage.includes('too large') || 
              errorMessage.includes('PostTooLarge') ||
              errorMessage.includes('POST data is too large')) {
            const totalSize = formData.attachments.reduce((sum, file) => sum + file.size, 0)
            setErrorModal({
              open: true,
              title: 'Upload Size Error',
              message: `The total size of your files (${(totalSize / 1024 / 1024).toFixed(2)}MB) exceeds the server limit.\n\nPlease reduce the number of files or compress them before uploading.\n\nRecommended: Keep total size under 20MB for best results.`
            })
          } else {
            setErrorMessage(errorMessage)
          }
          setIsSubmitting(false)
        },
        onFinish: () => {
          setIsSubmitting(false)
        }
      })
    } catch (error) {
      console.error('Error creating RTV:', error)
      setErrorModal({
        open: true,
        title: 'Error',
        message: 'An error occurred while creating the RTV. Please try again.'
      })
      setIsSubmitting(false)
    }
  }

  const formatDateForPrint = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.']
    const month = months[date.getMonth()]
    const day = date.getDate().toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${month} ${day}-${year}`
  }

  const handlePrint = () => {
    window.print()
  }

  // Signature Pad handlers
  const canvasRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [tempSignature, setTempSignature] = useState(null)

  const getCoordinates = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    }
  }

  const startDrawing = (e) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    
    const coords = getCoordinates(e)
    if (!coords) return
    
    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(coords.x, coords.y)
    setIsDrawing(true)
  }

  const draw = (e) => {
    e.preventDefault()
    if (!isDrawing) return
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const coords = getCoordinates(e)
    if (!coords) return
    
    const ctx = canvas.getContext('2d')
    ctx.lineTo(coords.x, coords.y)
    ctx.stroke()
  }

  const stopDrawing = (e) => {
    e.preventDefault()
    setIsDrawing(false)
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setTempSignature(null)
  }

  const saveSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const signatureData = canvas.toDataURL('image/png')
    setSignatures(prev => ({
      ...prev,
      [signatureModal]: signatureData
    }))
    setSignatureModal(null)
    setTempSignature(null)
  }

  // Initialize canvas when modal opens
  useEffect(() => {
    if (signatureModal) {
      // Small delay to ensure modal is rendered
      setTimeout(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        
        // Set canvas size based on container width
        const container = canvas.parentElement
        let width = 600
        if (container) {
          const rect = container.getBoundingClientRect()
          width = rect.width - 32 // Account for padding
        }
        
        canvas.width = width
        canvas.height = 200
        canvas.style.width = '100%'
        canvas.style.height = '200px'
        
        const ctx = canvas.getContext('2d')
        ctx.strokeStyle = '#000000'
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        
        // Load existing signature if available
        if (signatures[signatureModal]) {
          const img = new Image()
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          }
          img.src = signatures[signatureModal]
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
        }
      }, 100)
    }
  }, [signatureModal, signatures])

  // Debug: Log formData when print preview opens
  useEffect(() => {
    if (showPrintPreview) {
      console.log('Print Preview - Current formData:', formData)
    }
  }, [showPrintPreview, formData])

  // Display errors from page props
  useEffect(() => {
    if (pageErrors && Object.keys(pageErrors).length > 0) {
      const firstError = pageErrors.error || 
                        pageErrors.branch || 
                        pageErrors.vendorCode || 
                        pageErrors.articles || 
                        Object.values(pageErrors)[0]
      if (firstError) {
        setErrorMessage(firstError)
      }
    }
  }, [pageErrors])

  // Update dropdown positions on scroll or resize
  useEffect(() => {
    const updatePositions = () => {
      Object.keys(articleDropdownOpen).forEach(index => {
        if (articleDropdownOpen[index] && dropdownRefs.current[index]) {
          const rect = dropdownRefs.current[index].getBoundingClientRect()
          setDropdownPosition(prev => ({
            ...prev,
            [index]: {
              top: rect.bottom + window.scrollY,
              left: rect.left + window.scrollX,
              width: rect.width
            }
          }))
        }
      })
    }

    window.addEventListener('scroll', updatePositions, true)
    window.addEventListener('resize', updatePositions)

    return () => {
      window.removeEventListener('scroll', updatePositions, true)
      window.removeEventListener('resize', updatePositions)
    }
  }, [articleDropdownOpen])

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div
          className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
          }`}
        >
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
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                Create RTV
              </h1>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className={`rounded-2xl border shadow-lg p-6 transition-colors duration-200 ${
          theme === 'dark' 
            ? 'border-slate-700 bg-slate-800' 
            : 'border-slate-200 bg-white'
        }`}>
          {/* Error Message Display */}
          {errorMessage && (
            <div className={`mb-4 p-4 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-red-900/20 border-red-700 text-red-300' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center gap-2">
                <X className="h-5 w-5" />
                <p className="font-medium">{errorMessage}</p>
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Header Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Branch <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    value={formData.branch}
                    onChange={(e) => handleBranchChange(e.target.value)}
                    placeholder={isBranchNumericMode ? "0000000000" : "Enter branch name"}
                    inputMode={isBranchNumericMode ? "numeric" : "text"}
                    maxLength={isBranchNumericMode ? 10 : undefined}
                    pattern={isBranchNumericMode ? "\\d{10}" : undefined}
                    className={`pr-32 transition-colors duration-200 ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-100' 
                        : 'bg-white border-slate-300'
                    } ${
                      isBranchBpInvalid && formData.branch.length > 0
                        ? 'border-red-500 focus-visible:ring-red-500' 
                        : isBranchNumericMode && formData.branch.length === 10
                        ? 'border-green-500 focus-visible:ring-green-500'
                        : ''
                    }`}
                  />
                  <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
                    <Button
                      type="button"
                      variant={isBranchNumericMode ? "outline" : "default"}
                      size="sm"
                      className="text-xs px-2 py-1 h-7"
                      onClick={() => {
                        if (isBranchNumericMode && formData.branch) {
                          setFormData(prev => ({ ...prev, branch: '' }))
                        }
                        setIsBranchNumericMode(false)
                      }}
                    >
                      Name
                    </Button>
                    <Button
                      type="button"
                      variant={isBranchNumericMode ? "default" : "outline"}
                      size="sm"
                      className="text-xs px-2 py-1 h-7"
                      onClick={() => {
                        if (!isBranchNumericMode && formData.branch) {
                          setFormData(prev => ({ ...prev, branch: '' }))
                        }
                        setIsBranchNumericMode(true)
                      }}
                    >
                      Code
                    </Button>
                  </div>
                  {/* Validation indicator icon */}
                  {isBranchNumericMode && formData.branch.length > 0 && (
                    <div className="absolute right-36 top-1/2 -translate-y-1/2">
                      {formData.branch.length === 10 ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  )}
                </div>
                {/* Helpful validation messages */}
                {isBranchNumericMode ? (
                  <div className="space-y-1">
                    {formData.branch.length === 0 ? (
                      <p className={`text-xs transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>
                        Enter exactly 10 digits for the branch code
                      </p>
                    ) : formData.branch.length < 10 ? (
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-3 w-3 text-amber-500 flex-shrink-0" />
                        <p className={`text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
                        }`}>
                          {10 - formData.branch.length} more digit{10 - formData.branch.length !== 1 ? 's' : ''} needed
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                        <p className={`text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-green-400' : 'text-green-600'
                        }`}>
                          Branch code is valid
                        </p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  RTV reference num <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.rtvReferenceNum}
                  onChange={(e) => handleInputChange('rtvReferenceNum', e.target.value)}
                  placeholder="Enter RTV reference number"
                  required
                  className={`transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-100' 
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>
            </div>

            {/* Vendor Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  VENDOR CODE <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.vendorCode}
                  onValueChange={handleVendorChange}
                >
                  <SelectTrigger className={`transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-100' 
                      : 'bg-white border-slate-300'
                  }`}>
                    <SelectValue placeholder="Select vendor code" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((vendor) => (
                      <SelectItem key={vendor.id || vendor.code} value={vendor.code}>
                        {vendor.code} - {vendor.name}
                      </SelectItem>
                    ))}
                    {vendors.length === 0 && (
                      <SelectItem value="200508">200508 - CARMEN'S BEST</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  VENDOR NAME <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.vendorName}
                  onChange={(e) => handleInputChange('vendorName', e.target.value)}
                  placeholder="Vendor name"
                  required
                  className={`transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-100' 
                      : 'bg-white border-slate-300'
                  }`}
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
                <Button
                  type="button"
                  onClick={addArticle}
                  variant="outline"
                  size="sm"
                  className={`gap-2 transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  Add Line
                </Button>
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
                        }`}>ARTICLE DESCRIPTION <span className="text-red-500">*</span></TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>RTV QTY <span className="text-red-500">*</span></TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.articles.map((article, index) => (
                        <TableRow key={index} className={`transition-colors ${
                          theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                        }`}>
                          <TableCell>
                            <Input
                              value={article.articleNo}
                              onChange={(e) => handleArticleChange(index, 'articleNo', e.target.value)}
                              placeholder="Article No."
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="relative">
                              <div className="relative">
                                <Input
                                  ref={(el) => { if (el) dropdownRefs.current[index] = el }}
                                  type="text"
                                  value={article.articleDescription || ''}
                                  readOnly
                                  onFocus={(e) => {
                                    const rect = e.target.getBoundingClientRect()
                                    setDropdownPosition(prev => ({
                                      ...prev,
                                      [index]: {
                                        top: rect.bottom + window.scrollY,
                                        left: rect.left + window.scrollX,
                                        width: rect.width
                                      }
                                    }))
                                    setArticleDropdownOpen(prev => ({ ...prev, [index]: true }))
                                    if (!articleSearchTerms[index]) {
                                      setArticleSearchTerms(prev => ({ ...prev, [index]: '' }))
                                    }
                                  }}
                                  onClick={(e) => {
                                    const rect = e.target.getBoundingClientRect()
                                    setDropdownPosition(prev => ({
                                      ...prev,
                                      [index]: {
                                        top: rect.bottom + window.scrollY,
                                        left: rect.left + window.scrollX,
                                        width: rect.width
                                      }
                                    }))
                                    setArticleDropdownOpen(prev => ({ ...prev, [index]: true }))
                                    if (!articleSearchTerms[index]) {
                                      setArticleSearchTerms(prev => ({ ...prev, [index]: '' }))
                                    }
                                  }}
                                  placeholder="Select article description *"
                                  required
                                  className={`pr-8 cursor-pointer transition-colors duration-200 ${
                                    theme === 'dark' 
                                      ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                      : 'bg-white border-slate-300'
                                  }`}
                                />
                                <ChevronDown className={`absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none transition-transform ${
                                  articleDropdownOpen[index] ? 'rotate-180' : ''
                                } ${
                                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                }`} />
                              </div>
                              
                              {/* Dropdown - Using fixed positioning to escape overflow constraints */}
                              {articleDropdownOpen[index] && dropdownPosition[index] && (
                                <>
                                  <div 
                                    className="fixed inset-0 z-[100]" 
                                    onClick={() => {
                                      setArticleDropdownOpen(prev => ({ ...prev, [index]: false }))
                                      setArticleSearchTerms(prev => ({ ...prev, [index]: '' }))
                                    }}
                                  />
                                  <div 
                                    className={`fixed z-[101] rounded-md border shadow-lg max-h-60 overflow-auto transition-colors duration-200 ${
                                      theme === 'dark' 
                                        ? 'bg-slate-800 border-slate-600' 
                                        : 'bg-white border-slate-300'
                                    }`}
                                    style={{
                                      top: `${dropdownPosition[index].top}px`,
                                      left: `${dropdownPosition[index].left}px`,
                                      width: `${dropdownPosition[index].width}px`,
                                      marginTop: '4px'
                                    }}
                                  >
                                    {/* Search Input */}
                                    <div className="sticky top-0 p-2 border-b bg-inherit z-10">
                                      <div className="relative">
                                        <Search className={`absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 ${
                                          theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                        }`} />
                                        <Input
                                          type="text"
                                          value={articleSearchTerms[index] || ''}
                                          onChange={(e) => setArticleSearchTerms(prev => ({ ...prev, [index]: e.target.value }))}
                                          placeholder="Search article description..."
                                          className={`pl-8 transition-colors duration-200 ${
                                            theme === 'dark' 
                                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                              : 'bg-white border-slate-300'
                                          }`}
                                          onClick={(e) => e.stopPropagation()}
                                          onFocus={(e) => e.stopPropagation()}
                                          autoFocus
                                        />
                                      </div>
                                    </div>
                                    
                                    {/* Filtered Results */}
                                    <div className="p-1">
                                      {(() => {
                                        const searchTerm = (articleSearchTerms[index] || '').toLowerCase()
                                        const filtered = articleDescriptions.filter(desc => 
                                          desc.toLowerCase().includes(searchTerm)
                                        )
                                        
                                        if (filtered.length === 0) {
                                          return (
                                            <div className={`px-2 py-3 text-sm text-center ${
                                              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                            }`}>
                                              No descriptions found
                                            </div>
                                          )
                                        }
                                        
                                        return filtered.map((desc, descIndex) => (
                                          <div
                                            key={descIndex}
                                            onClick={() => {
                                              handleArticleChange(index, 'articleDescription', desc)
                                              setArticleDropdownOpen(prev => ({ ...prev, [index]: false }))
                                              setArticleSearchTerms(prev => ({ ...prev, [index]: '' }))
                                            }}
                                            className={`flex items-center gap-2 px-2 py-2 cursor-pointer rounded-sm transition-colors ${
                                              article.articleDescription === desc
                                                ? theme === 'dark'
                                                  ? 'bg-slate-700 text-slate-100'
                                                  : 'bg-slate-100 text-slate-900'
                                                : theme === 'dark'
                                                  ? 'hover:bg-slate-700 text-slate-300'
                                                  : 'hover:bg-slate-100 text-slate-700'
                                            }`}
                                          >
                                            {article.articleDescription === desc && (
                                              <Check className="h-4 w-4 flex-shrink-0" />
                                            )}
                                            <span className="text-sm flex-1">{desc}</span>
                                          </div>
                                        ))
                                      })()}
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={article.salesOrderQty}
                              onChange={(e) => handleArticleChange(index, 'salesOrderQty', e.target.value)}
                              placeholder="0 *"
                              required
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            {formData.articles.length > 1 && (
                              <Button
                                type="button"
                                onClick={() => removeArticle(index)}
                                variant="ghost"
                                size="sm"
                                className={`text-red-500 hover:text-red-700 transition-colors duration-200 ${
                                  theme === 'dark' 
                                    ? 'hover:bg-red-900/20' 
                                    : 'hover:bg-red-50'
                                }`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            {/* File Upload Section - Drag and Drop */}
            <div className="space-y-4">
              <Label className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
              }`}>
                Upload Files
              </Label>
              
              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-lg p-8 transition-all duration-200 cursor-pointer ${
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
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                
                <div className="flex flex-col items-center justify-center text-center space-y-4">
                  <div className={`p-4 rounded-full ${
                    theme === 'dark' 
                      ? 'bg-slate-700 text-slate-300' 
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isDragging ? (
                      <Upload className="h-8 w-8" />
                    ) : (
                      <File className="h-8 w-8" />
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <p className={`text-base font-medium ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                    }`}>
                      {isDragging ? 'Drop files here' : 'Drag and drop files here, or click to select'}
                    </p>
                      <p className={`text-sm ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>
                        PDF, JPG, PNG, DOC, DOCX, XLS, XLSX only. Upload size depends on server limits.
                      </p>
                  </div>
                </div>
              </div>

              {/* Uploaded Files List */}
              {formData.attachments && formData.attachments.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className={`text-sm font-medium transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      Selected Files ({formData.attachments.length})
                    </Label>
                    {(() => {
                      const totalSize = formData.attachments.reduce((sum, file) => sum + file.size, 0)
                      const totalSizeMB = totalSize / 1024 / 1024
                      return (
                        <div className={`text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                        }`}>
                          Total size: {totalSizeMB.toFixed(2)}MB
                        </div>
                      )
                    })()}
                  </div>
                  <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'border-slate-600 bg-slate-800' 
                      : 'border-slate-200 bg-white'
                  }`}>
                    <div className="divide-y divide-slate-200 dark:divide-slate-700">
                      {formData.attachments.map((file, index) => (
                        <div 
                          key={index}
                          className={`flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${
                            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                          }`}
                        >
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
                            onClick={(e) => {
                              e.stopPropagation()
                              removeAttachment(index)
                            }}
                            className={`h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 ${
                              theme === 'dark' ? 'hover:bg-red-900/20' : 'hover:bg-red-50'
                            }`}
                            title="Remove file"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Approval Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* <div className="space-y-4">
                <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>Received by:</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className={`transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>Role</Label>
                    <Input
                      value={formData.receivedByRole}
                      onChange={(e) => handleInputChange('receivedByRole', e.target.value)}
                      placeholder="RDU Checker"
                      className={`transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-100' 
                          : 'bg-white border-slate-300'
                      }`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSignatureModal('received')}
                      className={`gap-2 transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <PenTool className="h-4 w-4" />
                      {signatures.received ? 'Update Signature' : 'Add Signature'}
                    </Button>
                    {signatures.received && (
                      <div className="mt-2 p-2 border rounded">
                        <img src={signatures.received} alt="Signature" className="max-h-16" />
                      </div>
                    )}
                  </div>
                </div>
              </div> */}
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
              <Button
                type="button"
                variant="outline"
                onClick={() => router.visit('/RTV')}
                className={`transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !formData.branch || !formData.vendorCode || !formData.rtvReferenceNum || formData.articles.length === 0}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100' 
                    : 'bg-slate-600 hover:bg-slate-500 text-white'
                }`}
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Creating...' : 'Create RTV'}
              </Button>
            </div>
          </form>
        </div>
      </div>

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
                <h1 className="text-3xl font-bold uppercase tracking-wide">RETURN TO VENDOR (RTV)</h1>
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
                <div className="mb-1"><strong>DELIVERY DATE:</strong> {formData.deliveryDate ? formatDateForPrint(formData.deliveryDate) : '—'}</div>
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
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>RTV QTY</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.articles && formData.articles.length > 0 && formData.articles.some(a => a.articleNo || a.articleDescription || a.salesOrderQty) ? (
                    formData.articles
                      .filter(a => a.articleNo || a.articleDescription || a.salesOrderQty)
                      .map((article, index) => (
                        <tr key={`article-${index}-${article.articleNo || ''}-${article.articleDescription || ''}`}>
                          <td className="border border-black p-2" style={{ borderWidth: '1px' }}>{article.articleNo || '—'}</td>
                          <td className="border border-black p-2" style={{ borderWidth: '1px' }}>{article.articleDescription || '—'}</td>
                          <td className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>{formatNumber(article.salesOrderQty)}</td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="border border-black p-2 text-center" style={{ borderWidth: '1px' }}>
                        No articles added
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

      {/* Confirmation Modal */}
      <Dialog open={showConfirmationModal} onOpenChange={setShowConfirmationModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              Confirm Submission
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <p
              className={`text-base transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              Are you sure you want to create this RTV?
            </p>
            
            {/* Summary Information */}
            <div className={`p-3 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-slate-800/50 border-slate-700' 
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="space-y-1 text-sm">
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Branch:</span>
                  <span>{formData.branch || '—'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Vendor:</span>
                  <span>{formData.vendorCode || '—'} {formData.vendorName ? `- ${formData.vendorName}` : ''}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Total Articles:</span>
                  <span>{formData.articles.filter(a => a.articleDescription || a.salesOrderQty).length} item(s)</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Total Attachments:</span>
                  <span>{formData.attachments.length} file(s)</span>
                </div>
              </div>
            </div>

            {/* Article Details */}
            <div className="space-y-2">
              <h3 className={`text-sm font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
              }`}>
                Article Details:
              </h3>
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
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>#</TableHead>
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>ARTICLE NO.</TableHead>
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>ARTICLE DESCRIPTION</TableHead>
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>RTV QTY</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.articles
                        .filter(a => a.articleDescription || a.salesOrderQty)
                        .map((article, index) => (
                          <TableRow key={index} className={`transition-colors ${
                            theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                          }`}>
                            <TableCell className={`text-sm transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {index + 1}
                            </TableCell>
                            <TableCell className={`text-sm transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {article.articleNo || '—'}
                            </TableCell>
                            <TableCell className={`text-sm transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {article.articleDescription || '—'}
                            </TableCell>
                            <TableCell className={`text-sm text-center transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {formatNumber(article.salesOrderQty) || '—'}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            {/* Attachment Details */}
            {formData.attachments && formData.attachments.length > 0 && (
              <div className="space-y-2">
                <h3 className={`text-sm font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  Attachment Details:
                </h3>
                <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'border-slate-600 bg-slate-800' 
                    : 'border-slate-200 bg-white'
                }`}>
                  <div className="max-h-48 overflow-auto divide-y divide-slate-200 dark:divide-slate-700">
                    {formData.attachments.map((file, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between px-3 py-2 text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <File className={`h-3 w-3 flex-shrink-0 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-500'
                          }`} />
                          <span className={`truncate ${
                            theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                          }`}>
                            {file.name}
                          </span>
                        </div>
                        <span className={`ml-2 flex-shrink-0 ${
                          theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                        }`}>
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowConfirmationModal(false)}
              className={`transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmSubmit}
              disabled={isSubmitting}
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100' 
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Creating...' : 'Confirm & Create'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Success!
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-center py-4">
              <div className={`p-4 rounded-full ${
                theme === 'dark' 
                  ? 'bg-green-900/20' 
                  : 'bg-green-100'
              }`}>
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
            </div>
            <p
              className={`text-center text-base transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              RTV has been created successfully!
            </p>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              onClick={() => {
                setShowSuccessModal(false)
                router.visit('/RTV')
              }}
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100' 
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              Go to RTV List
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Error Modal */}
      <Dialog open={errorModal.open} onOpenChange={(open) => setErrorModal(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              {errorModal.title || 'Error'}
            </DialogTitle>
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

      {/* Signature Modal */}
      <Dialog open={signatureModal !== null} onOpenChange={(open) => !open && setSignatureModal(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {signatureModal === 'prepared' && 'Prepared by - Signature'}
              {signatureModal === 'checked' && 'Checked by - Signature'}
              {signatureModal === 'approved' && 'Noted & Approved by - Signature'}
              {signatureModal === 'received' && 'Received by - Signature'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white">
              <canvas
                ref={canvasRef}
                className="w-full cursor-crosshair touch-none"
                style={{ 
                  display: 'block',
                  backgroundColor: '#ffffff',
                  maxWidth: '100%',
                  height: '200px'
                }}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </div>
            
            <div className="flex justify-between gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={clearSignature}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSignatureModal(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={saveSignature}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" />
                  Save Signature
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  )
}

