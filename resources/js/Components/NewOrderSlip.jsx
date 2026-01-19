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
  Check
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useEffect, useRef } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

export default function NewOrderSlip({ auth, branches = [], vendors = [], articleDescriptions = [], errors: pageErrors = {} }) {
  const { theme } = useTheme()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showPrintPreview, setShowPrintPreview] = useState(false)
  const [showConfirmationModal, setShowConfirmationModal] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [createdOrderSlip, setCreatedOrderSlip] = useState(null)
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
  const [customerOptions, setCustomerOptions] = useState([]) // Store customer options from API
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false)
  const [formData, setFormData] = useState({
    customer: '',
    seriesNumber: '',
    vendorCode: '200508',
    vendorName: "CARMEN'S BEST",
    deliveryDate: '',
    datePrepared: new Date().toISOString().split('T')[0],
    articles: [{
      articleNo: '',
      articleDescription: '',
      endingInvtyQty: '',
      endingInvtyUom: '',
      salesOrderQty: '',
      salesOrderUom: ''
    }],
    preparedByName: '',
    preparedByRole: 'SC/Merchandiser',
    checkedByName: '',
    checkedByRole: 'Selling Supervisor',
    approvedByName: '',
    approvedByRole: 'Store Manager /ASM',
    receivedByRole: 'RDU Checker'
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

  const handleCustomerChange = (value) => {
    handleInputChange('customer', value)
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

    if (!formData.customer || formData.customer.trim() === '') {
      setErrorMessage('Branch is required.')
      return { valid: false, validArticles: [] }
    }

    // Check for duplicate article descriptions
    const descriptionCounts = {}
    formData.articles.forEach((article, index) => {
      if (article.articleDescription && article.articleDescription.trim() !== '') {
        const desc = article.articleDescription.trim()
        if (!descriptionCounts[desc]) {
          descriptionCounts[desc] = []
        }
        descriptionCounts[desc].push(index + 1)
      }
    })

    const duplicateDescriptions = Object.entries(descriptionCounts)
      .filter(([desc, indices]) => indices.length > 1)
      .map(([desc, indices]) => `Article Description "${desc}" is used in rows: ${indices.join(', ')}`)

    if (duplicateDescriptions.length > 0) {
      alert('Duplicate article descriptions found:\n\n' + duplicateDescriptions.join('\n'))
      return { valid: false, validArticles: [] }
    }

    // Validate articles - all fields except articleNo, endingInvtyQty, and endingInvtyUom are required
    const validationErrors = []
    const validArticles = formData.articles.filter((article, index) => {
      const hasData = article.articleDescription ||
                     article.salesOrderQty ||
                     article.salesOrderUom

      if (!hasData) return false

      // Check required fields (all except articleNo, endingInvtyQty, and endingInvtyUom)
      const missingFields = []
      if (!article.articleDescription || article.articleDescription.trim() === '') {
        missingFields.push('Article Description')
      }
      if (!article.salesOrderQty || article.salesOrderQty === '') {
        missingFields.push('Sales Order Quantity')
      }
      if (!article.salesOrderUom || article.salesOrderUom.trim() === '') {
        missingFields.push('Sales Order UOM')
      }

      if (missingFields.length > 0) {
        validationErrors.push(`Article ${index + 1}: Missing ${missingFields.join(', ')}`)
        return false
      }

      return true
    })

    if (validArticles.length === 0) {
      if (validationErrors.length > 0) {
        alert('Please complete all required fields for each article:\n\n' + validationErrors.join('\n'))
      } else {
        alert('Please add at least one article with all required fields before submitting.')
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

      // Prepare data for submission
      // Get the selected customer's invoice_name for the branch field
      const selectedCustomer = customerOptions.find(c => String(c.id) === String(formData.customer));
      const orderSlipData = {
        branch: selectedCustomer ? selectedCustomer.invoice_name : formData.customer,
        seriesNumber: formData.seriesNumber,
        vendorCode: formData.vendorCode,
        vendorName: formData.vendorName,
        articles: validation.validArticles
      }
      
      console.log('Submitting order slip:', orderSlipData)

      // Submit form data using fetch to handle JSON response properly
      fetch('/order-slips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
        },
        body: JSON.stringify(orderSlipData)
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          console.log('Order slip created successfully!', data)
          setErrorMessage('')
          setIsSubmitting(false)
          setCreatedOrderSlip(data.orderSlip)
          setShowSuccessModal(true)
        } else {
          throw new Error(data.message || 'Failed to create order slip')
        }
      })
      .catch(error => {
        console.error('Error creating order slip:', error)
        setErrorMessage(error.message || 'Failed to create order slip. Please check the form and try again.')
        setIsSubmitting(false)
      })
    } catch (error) {
      console.error('Error creating stock order slip:', error)
      alert('An error occurred while creating the order slip. Please try again.')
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

  // Fetch customers on component mount
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setIsLoadingCustomers(true)
        const response = await fetch('/api/general-infos')
        const result = await response.json()

        if (result.success) {
          // Filter customers to only include those with invoice_name
          const customersWithInvoiceName = result.data.filter(customer =>
            customer.invoice_name !== null &&
            customer.invoice_name !== undefined &&
            customer.invoice_name !== ''
          )

          // Create unique keys for customers
          const customersWithKeys = customersWithInvoiceName.map((customer, index) => {
            const id = String(customer.id)
            const name = String(customer.invoice_name || '')
            // Create a unique identifier combining id and invoice_name
            const uniqueId = `customer-${id}-${name}-${index}`

            return {
              ...customer,
              uniqueId: uniqueId
            }
          })

          setCustomerOptions(customersWithKeys)
        } else {
          console.error('Failed to fetch customers:', result.message)
        }
      } catch (error) {
        console.error('Error fetching customers:', error)
      } finally {
        setIsLoadingCustomers(false)
      }
    }

    fetchCustomers()
  }, [])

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
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Create Order Slip</h1>
              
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
                <Select
                  value={formData.customer || undefined}
                  onValueChange={(value) => {
                    handleCustomerChange(value)
                  }}
                  disabled={isLoadingCustomers}
                >
                  <SelectTrigger className={`transition-colors duration-200 ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-slate-100'
                      : 'bg-white border-slate-300'
                  }`}>
                    <SelectValue placeholder={isLoadingCustomers ? "Loading branches..." : "Select branch"} />
                  </SelectTrigger>
                  <SelectContent>
                    {customerOptions.map((customer) => (
                      <SelectItem key={customer.uniqueId || `customer-${customer.id}-${customer.invoice_name}`} value={String(customer.id)}>
                        {customer.invoice_name}
                      </SelectItem>
                    ))}
                    {customerOptions.length === 0 && !isLoadingCustomers && (
                      <SelectItem value="no-branches" disabled>No branches available</SelectItem>
                    )}
                  </SelectContent>
                </Select>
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
                <Input
                  value={formData.vendorCode}
                  readOnly
                  className={`transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-100' 
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                  VENDOR NAME <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.vendorName}
                  readOnly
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
                  Add Item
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
                        } w-[340px] whitespace-nowrap`}>ARTICLE DESCRIPTION <span className="text-red-500">*</span></TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        } w-28 whitespace-nowrap`}>ENDING INVTY QTY</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        } w-28 whitespace-nowrap`}>ENDING INVTY UOM</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        } w-32 whitespace-nowrap`}>SALES ORDER QTY <span className="text-red-500">*</span></TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        } w-32 whitespace-nowrap`}>SALES ORDER UOM <span className="text-red-500">*</span></TableHead>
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
                          <TableCell className="w-[340px]">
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
                                        const filtered = articleDescriptions.filter(desc => {
                                          // Filter by search term
                                          if (!desc.toLowerCase().includes(searchTerm)) {
                                            return false
                                          }

                                          // Exclude descriptions that are already selected in other rows
                                          // But allow the current row to keep its current value
                                          const isAlreadySelected = formData.articles.some((article, articleIndex) =>
                                            articleIndex !== index && article.articleDescription === desc
                                          )

                                          return !isAlreadySelected
                                        })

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
                          <TableCell className="w-24">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={article.endingInvtyQty}
                              onChange={(e) => handleArticleChange(index, 'endingInvtyQty', e.target.value)}
                              placeholder="0"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell className="w-24">
                            <Input
                              value={article.endingInvtyUom}
                              onChange={(e) => handleArticleChange(index, 'endingInvtyUom', e.target.value)}
                              placeholder="UOM"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell className="w-28">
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
                          <TableCell className="w-28">
                            <Input
                              value={article.salesOrderUom}
                              onChange={(e) => handleArticleChange(index, 'salesOrderUom', e.target.value)}
                              placeholder="UOM *"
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
                onClick={() => router.visit('/OrderSlip')}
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
                disabled={isSubmitting || !formData.customer || !formData.vendorCode || formData.articles.length === 0}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100' 
                    : 'bg-slate-600 hover:bg-slate-500 text-white'
                }`}
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Creating...' : 'Create Stock Order Slip'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Print Preview Dialog */}
      <Dialog open={showPrintPreview} onOpenChange={setShowPrintPreview}>
        <DialogContent 
          className="max-w-5xl max-h-[90vh] overflow-auto"
          key={`preview-${formData.seriesNumber}-${formData.customer}-${formData.vendorCode}`}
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
                <div className="text-sm">Branch: {(() => {
                  const selectedCustomer = customerOptions.find(c => String(c.id) === String(formData.customer));
                  return selectedCustomer ? selectedCustomer.invoice_name : '—';
                })()}</div>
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
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>ENDING INVTY QTY</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>ENDING INVTY UOM</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>SALES ORDER QTY</th>
                    <th className="border border-black p-2 text-center font-semibold" style={{ borderWidth: '1px' }}>SALES ORDER UOM</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.articles && formData.articles.length > 0 && formData.articles.some(a => a.articleNo || a.articleDescription || a.endingInvtyQty || a.salesOrderQty) ? (
                    formData.articles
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
            <p className={`text-base transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Are you sure you want to create this Stock Order Slip?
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
                  <span>{(() => {
                    const selectedCustomer = customerOptions.find(c => String(c.id) === String(formData.customer));
                    return selectedCustomer ? selectedCustomer.invoice_name : '—';
                  })()}</span>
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
                  <span>{formData.articles.filter(a => a.articleDescription || a.endingInvtyQty || a.salesOrderQty).length} item(s)</span>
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
                        }`}>ENDING INVTY QTY</TableHead>
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>ENDING INVTY UOM</TableHead>
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>SALES ORDER QTY</TableHead>
                        <TableHead className={`font-semibold text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>SALES ORDER UOM</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.articles
                        .filter(a => a.articleDescription || a.endingInvtyQty || a.salesOrderQty)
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
                              {formatNumber(article.endingInvtyQty) || '—'}
                            </TableCell>
                            <TableCell className={`text-sm text-center transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {article.endingInvtyUom || '—'}
                            </TableCell>
                            <TableCell className={`text-sm text-center transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {formatNumber(article.salesOrderQty) || '—'}
                            </TableCell>
                            <TableCell className={`text-sm text-center transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {article.salesOrderUom || '—'}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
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
      <Dialog open={showSuccessModal} onOpenChange={(open) => {
        setShowSuccessModal(open)
        if (!open) {
          setCreatedOrderSlip(null)
        }
      }}>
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
            <p className={`text-center text-base transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Stock Order Slip has been created successfully!
            </p>

            {createdOrderSlip && (
              <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-green-900/10 border-green-700/50'
                  : 'bg-green-50 border-green-200'
              }`}>
                <div className="space-y-2 text-sm">
                  <div className={`flex justify-between ${
                    theme === 'dark' ? 'text-green-300' : 'text-green-700'
                  }`}>
                    <span className="font-medium">Order Slip #:</span>
                    <span className="font-mono">{createdOrderSlip.doc_num}</span>
                  </div>
                  <div className={`flex justify-between ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    <span className="font-medium">Branch:</span>
                    <span>{createdOrderSlip.branch}</span>
                  </div>
                  <div className={`flex justify-between ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    <span className="font-medium">Vendor:</span>
                    <span>{createdOrderSlip.vendor_name}</span>
                  </div>
                  <div className={`flex justify-between ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    <span className="font-medium">Items:</span>
                    <span>{createdOrderSlip.items?.length || 0} item(s)</span>
                  </div>
                  <div className={`flex justify-between ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    <span className="font-medium">Created:</span>
                    <span>{new Date(createdOrderSlip.date_created).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              onClick={() => {
                setShowSuccessModal(false)
                router.visit('/OrderSlip')
              }}
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100' 
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              Go to Order Slips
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

