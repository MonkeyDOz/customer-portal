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
import { Checkbox } from "@/Components/ui/checkbox"
import { 
  ArrowLeft,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Search,
  Plus,
  Trash2,
  RefreshCw
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useEffect } from 'react'
import { router } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

export default function ViewOSforConvertion({ auth, orderSlip, calculatedNetValue }) {
  const { theme } = useTheme()

  console.log('ViewOSforConvertion component mounted with orderSlip:', orderSlip)
  console.log('Calculated Net Value:', calculatedNetValue)

  // Function to calculate net value locally (fallback when API fails)
  const calculateNetValueLocally = (items) => {
    const basePrice = 15.00
    const totalNetValue = items.reduce((total, item) => {
      // Use the same calculation logic as the API method
      const materialMultiplier = (() => {
        const material = (item.material || '').toLowerCase()
        switch (material) {
          case 'premium': return 2.0
          case 'standard': return 1.0
          default: return 1.5
        }
      })()

      const unitPrice = basePrice * materialMultiplier
      const quantity = parseInt(item.order_quantity) || 0

      return total + (quantity * unitPrice)
    }, 0)

    return totalNetValue.toFixed(2)
  }

  // Function to generate service order number
  const generateServiceOrderNumber = async () => {
    try {
      const response = await fetch('/api/so/generate-service-order', {
        method: 'GET',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
        },
      })

      if (response.ok) {
        const data = await response.json()
        return data.service_order
      } else {
        // Fallback: generate locally with timestamp in YYYYMMDDHHMMSSmmmm format
        const now = new Date()
        const microseconds = Math.floor(performance.now() * 100).toString().slice(-4).padStart(4, '0')
        const timestamp = now.getFullYear().toString() +
                         (now.getMonth() + 1).toString().padStart(2, '0') +
                         now.getDate().toString().padStart(2, '0') +
                         now.getHours().toString().padStart(2, '0') +
                         now.getMinutes().toString().padStart(2, '0') +
                         now.getSeconds().toString().padStart(2, '0') +
                         microseconds
        return timestamp
      }
    } catch (error) {
      console.error('Error generating service order number:', error)
      // Fallback: generate locally with timestamp in YYYYMMDDHHMMSSmmmm format
      const now = new Date()
      const microseconds = Math.floor(performance.now() * 100).toString().slice(-4).padStart(4, '0')
      const timestamp = now.getFullYear().toString() +
                       (now.getMonth() + 1).toString().padStart(2, '0') +
                       now.getDate().toString().padStart(2, '0') +
                       now.getHours().toString().padStart(2, '0') +
                       now.getMinutes().toString().padStart(2, '0') +
                       now.getSeconds().toString().padStart(2, '0') +
                       microseconds
      return timestamp
    }
  }

  // Initialize dynamic net value calculation and generate service order on component mount
  useEffect(() => {
    const initializeForm = async () => {
      setDynamicNetValue(calculatedNetValue || '0.00')

      // Generate service order number
      const generatedSO = await generateServiceOrderNumber()
      handleInputChange('service_order', generatedSO)

      calculateDynamicNetValue()
    }

    initializeForm()
  }, [])

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showConfirmationModal, setShowConfirmationModal] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [activeTab, setActiveTab] = useState('sales')
  const [businessPartners, setBusinessPartners] = useState([])
  const [isLoadingPartners, setIsLoadingPartners] = useState(false)
  const [requestedPaymentTerms, setRequestedPaymentTerms] = useState([])
  const [isLoadingPaymentTerms, setIsLoadingPaymentTerms] = useState(false)
  const [materials, setMaterials] = useState([])
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(false)
  const [dynamicNetValue, setDynamicNetValue] = useState(calculatedNetValue || '0.00')


  // Initialize form data from order slip
  const initialFormData = {
    order_slip_id: orderSlip?.id || '',
    order_slip_doc_num: orderSlip?.doc_num || '',
    service_order: '',
    sold_to_party: orderSlip?.vendor_code || '',
    sold_to_party_name: orderSlip?.vendor_name || '',
    ship_to_party: orderSlip?.branch || '',
    ship_to_party_name: '',
    po_number: '',
    net_value: '0.00',
    po_date: '',
    // Sales tab fields
    req_deliv_date: new Date().toISOString().split('T')[0],
    complete_dlv: false,
    delivery_block: '',
    billing_block: '',
    payment_card: '',
    card_verif_code: '',
    payment_terms: 'NET 30',
    incoterms: '',
    deliver_plant: '',
    total_weight: '0.000',
    volume: '0.000',
    pricing_date: new Date().toISOString().split('T')[0],
    exp_date: '',
    // Items from order slip
    items: orderSlip?.items?.map((item, index) => ({
      item: String((index + 1) * 10),
      material: item.article_description || '',
      order_quantity: item.sales_order_qty?.toString() || '',
      unit: item.sales_order_uom || '',
      s: false,
      description: '',
      customer_material_numb: '',
      itca: '',
      dgip: '',
      hl: '',
      itm: '',
      d: ''
    })) || [{
      item: '10',
      material: '',
      order_quantity: '',
      unit: '',
      s: false,
      description: '',
      customer_material_numb: '',
      itca: '',
      dgip: '',
      hl: '',
      itm: '',
      d: ''
    }]
  }

  console.log('Initial form data:', initialFormData)

  const [formData, setFormData] = useState(initialFormData)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleItemChange = (index, field, value) => {
    // Ensure order_quantity is always an integer
    const processedValue = field === 'order_quantity' ? parseInt(value) || 0 : value

    const newItems = [...formData.items]
    newItems[index] = { ...newItems[index], [field]: processedValue }

    // Auto-populate description when material is selected
    if (field === 'material' && value) {
      const selectedMaterial = materials.find(m => m.material_name === value)
      if (selectedMaterial) {
        newItems[index].description = selectedMaterial.material_name
      }
    }

    setFormData(prev => ({ ...prev, items: newItems }))

    // Trigger dynamic net value calculation when material or quantity changes (PHP courtesy)
    if (field === 'order_quantity' || field === 'material') {
      calculateDynamicNetValue(newItems)
    }
  }

  // PHP courtesy: Calculate net value server-side dynamically
  const calculateDynamicNetValue = async (items = formData.items) => {
    // Ensure all order_quantity values are integers for API validation
    const sanitizedItems = items.map(item => ({
      ...item,
      order_quantity: item.order_quantity === '' || item.order_quantity === null || item.order_quantity === undefined
        ? 0
        : parseInt(item.order_quantity) || 0
    }))

    console.log('Sanitized items for API:', sanitizedItems)
    try {
      console.log('Making API request to calculate net value with items:', items)

      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
      console.log('CSRF Token present:', !!csrfToken)

      const response = await fetch('/api/so/calculate-net-value', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify({ items: sanitizedItems }),
      })

      console.log('Response status:', response.status, response.statusText)
      console.log('Response headers:', Object.fromEntries(response.headers.entries()))

      if (response.ok) {
        const data = await response.json()
        setDynamicNetValue(data.net_value)
        console.log('Dynamic net value calculated:', data.net_value)
      } else {
        // Handle non-OK responses
        const errorText = await response.text()
        console.error('API Error Response:', {
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          body: errorText.substring(0, 500) // First 500 chars of response
        })

        if (errorText.includes('<!DOCTYPE') || errorText.includes('<html')) {
          console.error('Received HTML error page instead of JSON. Falling back to local calculation.')
          // Fallback: calculate locally using the same logic as the API
          const fallbackNetValue = calculateNetValueLocally(sanitizedItems)
          setDynamicNetValue(fallbackNetValue)
          console.log('Fallback net value calculated:', fallbackNetValue)
        }
      }
    } catch (error) {
      console.error('Error calculating dynamic net value:', error)
    }
  }

  const addItem = () => {
    const newItemNumber = formData.items.length > 0 
      ? String(parseInt(formData.items[formData.items.length - 1].item) + 10)
      : '10'
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          item: newItemNumber,
          material: '',
          order_quantity: '',
          unit: '',
          s: false,
          description: '',
          customer_material_numb: '',
          itca: '',
          dgip: '',
          hl: '',
          itm: '',
          d: ''
        }
      ]
    }))
  }

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== index)
      setFormData(prev => ({ ...prev, items: newItems }))
    }
  }

  const validateForm = () => {
    setErrorMessage('')

    if (!formData.sold_to_party || formData.sold_to_party.trim() === '') {
      setErrorMessage('Sold-To Party is required.')
      return false
    }

    if (!formData.req_deliv_date) {
      setErrorMessage('Required Delivery Date is required.')
      return false
    }

    if (!formData.pricing_date) {
      setErrorMessage('Pricing Date is required.')
      return false
    }

    if (formData.items.length === 0) {
      setErrorMessage('At least one item is required.')
      return false
    }

    // Validate items
    for (let i = 0; i < formData.items.length; i++) {
      const item = formData.items[i]
      // Temporarily disabled material validation for testing
      // if (!item.material || item.material.trim() === '') {
      //   setErrorMessage(`Item ${item.item}: Material is required.`)
      //   return false
      // }
      // if (!item.order_quantity || item.order_quantity.trim() === '') {
      //   setErrorMessage(`Item ${item.item}: Order Quantity is required.`)
      //   return false
      // }
    }
      
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    console.log('HandleSubmit called with formData:', formData)

    // Validate form first
    if (!validateForm()) {
      console.log('Form validation failed')
      return
    }

    console.log('Form validation passed, showing confirmation modal')
    // Show confirmation modal
    setShowConfirmationModal(true)
  }

  const handleConfirmSubmit = async () => {
    setShowConfirmationModal(false)
    setIsSubmitting(true)

    console.log('HandleConfirmSubmit called')

    try {
      if (!validateForm()) {
        console.log('Form validation failed in confirm submit')
        setIsSubmitting(false)
        return
      }

      // Prepare data for submission - convert OS to SO
      const soData = {
        ...formData,
        net_value: formData.net_value ? parseFloat(formData.net_value) : 0,
        total_weight: formData.total_weight ? parseFloat(formData.total_weight) : 0,
        volume: formData.volume ? parseFloat(formData.volume) : 0,
        items: formData.items.map(item => ({
          ...item,
          order_quantity: item.order_quantity ? parseFloat(item.order_quantity) : 0
        })),
        // Include order slip reference for conversion
        converted_from_os: orderSlip?.id,
        converted_from_doc_num: orderSlip?.doc_num
      }

      console.log('Converting Order Slip to SO:', soData)
      console.log('Sending POST request to /SO/convert')
      
      // Submit form data using Inertia router
      console.log('About to call router.post with data:', soData)
      router.post('/SO/convert', soData, {
        onSuccess: () => {
          console.log('Order Slip converted to SO successfully!')
          // Note: Success modal will be shown on the SO page via flash message after redirect
        },
        onError: (errors) => {
          console.error('Validation errors:', errors)
          const firstError = errors.error ||
                           errors.sold_to_party ||
                           errors.ship_to_party ||
                           errors.req_deliv_date ||
                           errors.payment_terms ||
                           Object.values(errors)[0] ||
                           'Failed to convert Order Slip. Please check the form and try again.'
          console.error('Setting error message:', firstError)
          setErrorMessage(firstError)
          setIsSubmitting(false)
        },
        onFinish: () => {
          console.log('Request finished')
          setIsSubmitting(false)
        }
      })
    } catch (error) {
      console.error('Error converting Order Slip:', error)
      alert('An error occurred while converting the Order Slip. Please try again.')
      setIsSubmitting(false)
    }
  }

  // Fetch business partners and payment terms on component mount
  useEffect(() => {
    const fetchBusinessPartners = async () => {
      try {
        setIsLoadingPartners(true)
        const response = await fetch('/api/branches')
        const result = await response.json()

        if (result.success) {
          // Filter to only include those with a bp_code value
          const partnersWithBpCode = result.data.filter(branch =>
            branch.bp_code !== null &&
            branch.bp_code !== undefined &&
            branch.bp_code !== ''
          )

          setBusinessPartners(partnersWithBpCode)
        } else {
          console.error('Failed to fetch business partners:', result.message)
        }
      } catch (error) {
        console.error('Error fetching business partners:', error)
      } finally {
        setIsLoadingPartners(false)
      }
    }

    const fetchRequestedPaymentTerms = async () => {
      try {
        setIsLoadingPaymentTerms(true)
        const response = await fetch('/api/requested-payment-terms')
        const result = await response.json()

        if (result.success) {
          setRequestedPaymentTerms(result.data)
        } else {
          console.error('Failed to fetch requested payment terms:', result.message)
        }
      } catch (error) {
        console.error('Error fetching requested payment terms:', error)
      } finally {
        setIsLoadingPaymentTerms(false)
      }
    }

    const fetchMaterials = async () => {
      try {
        setIsLoadingMaterials(true)
        const response = await fetch('/api/materials')
        const result = await response.json()

        if (result.success) {
          // Filter out duplicates based on material_name to ensure unique entries
          const uniqueMaterials = result.data.filter((material, index, self) =>
            index === self.findIndex(m => m.material_name === material.material_name)
          )
          setMaterials(uniqueMaterials)
        } else {
          console.error('Failed to fetch materials:', result.message)
        }
      } catch (error) {
        console.error('Error fetching materials:', error)
      } finally {
        setIsLoadingMaterials(false)
      }
    }

    fetchBusinessPartners()
    fetchRequestedPaymentTerms()
    fetchMaterials()
  }, [])

  const formatDate = (dateString) => {
    if (!dateString) return '—'
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return '—'
    return d.toISOString().split('T')[0]
  }

  const handleSoldToPartyChange = (bpCode) => {
    const selectedPartner = businessPartners.find(partner => String(partner.bp_code) === String(bpCode))
    handleInputChange('sold_to_party', bpCode)
    handleInputChange('sold_to_party_name', selectedPartner?.invoice_name || '')
  }

  const handleShipToPartyChange = (bpCode) => {
    const selectedPartner = businessPartners.find(partner => String(partner.bp_code) === String(bpCode))
    handleInputChange('ship_to_party', bpCode)
    handleInputChange('ship_to_party_name', selectedPartner?.invoice_name || '')
  }

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.visit('/SO')}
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
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Create Standard Order</h1>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              theme === 'dark' 
                ? 'bg-green-900/50 text-green-300' 
                : 'bg-green-100 text-green-800'
            }`}>
              <RefreshCw className="h-4 w-4 inline-block mr-1" />
              Approved OS
            </div>
          </div>
        </div>

        {/* Order Slip Info Card */}
        <div className={`rounded-xl border p-4 transition-colors duration-200 ${
          theme === 'dark' 
            ? 'border-slate-700 bg-slate-800/50' 
            : 'border-slate-200 bg-slate-50'
        }`}>
          <h3 className={`text-sm font-medium mb-3 ${
            theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
          }`}>Original Order Slip Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}>Order Slip #:</span>
              <p className={`font-medium ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                {orderSlip?.doc_num || '—'}
              </p>
            </div>
            <div>
              <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}>Vendor:</span>
              <p className={`font-medium ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                {orderSlip?.vendor_name || orderSlip?.vendor_code || '—'}
              </p>
            </div>
            <div>
              <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}>Branch:</span>
              <p className={`font-medium ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                {orderSlip?.branch || '—'}
              </p>
            </div>
            <div>
              <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}>Date Created:</span>
              <p className={`font-medium ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                {formatDate(orderSlip?.date_created)}
              </p>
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
            {/* Service Order Details */}
            <div className="space-y-4">
              <h2 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>SO Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-4">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                      SO <span className="text-xs text-slate-500">(Auto-generated)</span>
                </Label>
                    <Input
                      value={formData.service_order}
                      readOnly
                      placeholder="SO number (generating...)"
                      className={`transition-colors duration-200 ${
                    theme === 'dark'
                      ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                      : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className={`transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                    }`}>
                      Sold-To Party <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.sold_to_party || undefined}
                      onValueChange={handleSoldToPartyChange}
                      disabled={isLoadingPartners}
                    >
                      <SelectTrigger className={`transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-100' 
                          : 'bg-white border-slate-300'
                      }`}>
                        <SelectValue placeholder={isLoadingPartners ? "Loading..." : "Select..."} />
                      </SelectTrigger>
                      <SelectContent>
                        {businessPartners
                          .filter((partner) => partner.bp_code && partner.bp_code !== 0 && partner.bp_code !== '0')
                          .map((partner) => (
                            <SelectItem key={`${partner.bp_code}-${partner.invoice_name}`} value={String(partner.bp_code)}>
                              {partner.bp_code} - {partner.invoice_name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                      Ship-To Party
                </Label>
                <Select
                      value={formData.ship_to_party || undefined}
                      onValueChange={handleShipToPartyChange}
                      disabled={isLoadingPartners}
                    >
                      <SelectTrigger className={`transition-colors duration-200 ${
                        theme === 'dark'
                          ? 'bg-slate-700 border-slate-600 text-slate-100'
                          : 'bg-white border-slate-300'
                      }`}>
                        <SelectValue placeholder={isLoadingPartners ? "Loading..." : "Select..."} />
                      </SelectTrigger>
                      <SelectContent>
                        {businessPartners
                          .filter((partner) => partner.bp_code && partner.bp_code !== 0 && partner.bp_code !== '0')
                          .map((partner) => (
                            <SelectItem key={`${partner.bp_code}-${partner.invoice_name}`} value={String(partner.bp_code)}>
                              {partner.bp_code} - {partner.invoice_name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {formData.ship_to_party_name && (
                      <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                        {formData.ship_to_party_name}
                      </p>
                    )}
              </div>

                  <div className="space-y-2">
                    <Label className={`transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                    }`}>
                      PO Number
                    </Label>
                    <Input
                      value={formData.po_number}
                      onChange={(e) => handleInputChange('po_number', e.target.value)}
                      placeholder="Enter PO number"
                  className={`transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-100' 
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>
            </div>

                {/* Right Column */}
                <div className="space-y-4">
              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                      Net value
                </Label>
                <div className="relative">
                  <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.net_value}
                        onChange={(e) => handleInputChange('net_value', e.target.value)}
                        placeholder="0.00"
                        className={`pr-10 transition-colors duration-200 ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-100' 
                        : 'bg-white border-slate-300'
                        }`}
                  />
                    <Button
                      type="button"
                        variant="ghost"
                      size="sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                      >
                        <Search className="h-4 w-4" />
                    </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className={`transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                    }`}>
                      PO date
                    </Label>
                    <Input
                      type="date"
                      value={formData.po_date}
                      onChange={(e) => handleInputChange('po_date', e.target.value)}
                      className={`transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-100' 
                          : 'bg-white border-slate-300'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tabbed Section */}
            <div className={`rounded-lg border transition-colors duration-200 ${
              theme === 'dark' 
                ? 'border-slate-700 bg-slate-800' 
                : 'border-slate-200 bg-white'
            }`}>
              {/* Tab Navigation */}
              <div className={`border-b transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'border-slate-700 bg-slate-750' 
                  : 'border-slate-200 bg-slate-50'
              }`}>
                <div className="flex flex-wrap gap-1 px-4 pt-2">
                  {[
                    { id: 'sales', label: 'Sales' },
                    { id: 'item_overview', label: 'Item overview' },
                    { id: 'item_detail', label: 'Item detail' },
                    { id: 'ordering_party', label: 'Ordering party' },
                    { id: 'procurement', label: 'Procurement' },
                    { id: 'shipping', label: 'Shipping' },
                    { id: 'reason_rejection', label: 'Reason for rejection' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors duration-200 ${
                        activeTab === tab.id
                          ? theme === 'dark'
                            ? 'bg-slate-800 text-slate-100 border-b-2 border-blue-500'
                            : 'bg-white text-slate-900 border-b-2 border-blue-500'
                          : theme === 'dark'
                            ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-4">
                {activeTab === 'sales' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          Req. deliv.date <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex gap-2">
                    <Button
                      type="button"
                            variant="outline"
                      size="sm"
                            className={`transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                : 'bg-white border-slate-300'
                            }`}
                          >
                            D
                    </Button>
                          <Input
                            type="date"
                            value={formData.req_deliv_date}
                            onChange={(e) => handleInputChange('req_deliv_date', e.target.value)}
                            className={`flex-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                : 'bg-white border-slate-300'
                            }`}
                          />
                  </div>
              </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="complete_dlv"
                          checked={formData.complete_dlv}
                          onCheckedChange={(checked) => handleInputChange('complete_dlv', checked)}
                        />
                        <Label
                          htmlFor="complete_dlv"
                          className={`text-sm font-normal cursor-pointer transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                          }`}
                        >
                          Complete dlv.
                        </Label>
            </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                          Delivery block
                        </Label>
                        <Select
                          value={formData.delivery_block || undefined}
                          onValueChange={(value) => handleInputChange('delivery_block', value)}
                        >
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300'
                          }`}>
                            <SelectValue placeholder="Select delivery block" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="block1">Block 1</SelectItem>
                            <SelectItem value="block2">Block 2</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          Billing block
                        </Label>
                        <Select
                          value={formData.billing_block || undefined}
                          onValueChange={(value) => handleInputChange('billing_block', value)}
                        >
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300'
                          }`}>
                            <SelectValue placeholder="Select billing block" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="block1">Block 1</SelectItem>
                            <SelectItem value="block2">Block 2</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          Payment card
                </Label>
                <Input
                          value={formData.payment_card}
                          onChange={(e) => handleInputChange('payment_card', e.target.value)}
                          placeholder="Enter payment card"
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
                          Card Verif.Code
                        </Label>
                        <Input
                          value={formData.card_verif_code}
                          onChange={(e) => handleInputChange('card_verif_code', e.target.value)}
                          placeholder="Enter card verification code"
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
                          Payment terms
                </Label>
                <Select
                  value={formData.payment_terms}
                  onValueChange={(value) => handleInputChange('payment_terms', value)}
                  disabled={isLoadingPaymentTerms}
                >
                  <SelectTrigger className={`transition-colors duration-200 ${
                                theme === 'dark'
                                  ? 'bg-slate-700 border-slate-600 text-slate-100'
                                  : 'bg-white border-slate-300'
                  }`}>
                    <SelectValue placeholder={isLoadingPaymentTerms ? "Loading payment terms..." : "Select payment terms"} />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingPaymentTerms ? (
                      <SelectItem value="loading" disabled>
                        Loading payment terms...
                      </SelectItem>
                    ) : requestedPaymentTerms.length > 0 ? (
                      requestedPaymentTerms.map((term) => (
                        <SelectItem key={term.id} value={term.name}>
                          {term.name}
                        </SelectItem>
                      ))
                    ) : (
                      <>
                        <SelectItem value="NET 30">NET 30</SelectItem>
                        <SelectItem value="NET 45">NET 45</SelectItem>
                        <SelectItem value="NET 60">NET 60</SelectItem>
                        <SelectItem value="NET 90">NET 90</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                          Incoterms
                        </Label>
                        <Input
                          value={formData.incoterms}
                          onChange={(e) => handleInputChange('incoterms', e.target.value)}
                          placeholder="Enter incoterms"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          Deliver.Plant
                        </Label>
                        <Input
                          value={formData.deliver_plant}
                          onChange={(e) => handleInputChange('deliver_plant', e.target.value)}
                          placeholder="Enter delivery plant"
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
                          Total Weight
                </Label>
                            <Input
                              type="number"
                              min="0"
                          step="0.001"
                          value={formData.total_weight}
                          onChange={(e) => handleInputChange('total_weight', e.target.value)}
                          placeholder="0.000"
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
                          Volume
                </Label>
                    <Input
                  type="number"
                  min="0"
                          step="0.001"
                          value={formData.volume}
                          onChange={(e) => handleInputChange('volume', e.target.value)}
                          placeholder="0.000"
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
                          Pricing date
                        </Label>
                        <Input
                          type="date"
                          value={formData.pricing_date}
                          onChange={(e) => handleInputChange('pricing_date', e.target.value)}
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
                          Exp.date
                        </Label>
                        <Input
                          type="date"
                          value={formData.exp_date}
                          onChange={(e) => handleInputChange('exp_date', e.target.value)}
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab !== 'sales' && (
                  <div className={`text-center py-8 text-sm transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    {activeTab === 'item_overview' && 'Item overview content will be displayed here.'}
                    {activeTab === 'item_detail' && 'Item detail content will be displayed here.'}
                    {activeTab === 'ordering_party' && 'Ordering party content will be displayed here.'}
                    {activeTab === 'procurement' && 'Procurement content will be displayed here.'}
                    {activeTab === 'shipping' && 'Shipping content will be displayed here.'}
                    {activeTab === 'reason_rejection' && 'Reason for rejection content will be displayed here.'}
                  </div>
                )}
              </div>
            </div>

            {/* All Items Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>All items</h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addItem}
                  className={`transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>

              <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'border-slate-700 bg-slate-800' 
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
                        }`}>Item</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Material</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Order Quantity</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Un</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Select</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Description</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Customer Material Numb</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>ItCa</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>DGIP</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>HL</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Itm</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>D</TableHead>
                        <TableHead className={`font-semibold transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.items.map((item, index) => (
                        <TableRow key={index} className={`transition-colors ${
                          theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                        }`}>
                          <TableCell>
                            <Input
                              value={item.item}
                              onChange={(e) => handleItemChange(index, 'item', e.target.value)}
                              className={`w-16 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex">
                              <Input
                                value={item.material}
                                onChange={(e) => handleItemChange(index, 'material', e.target.value)}
                                placeholder="Material description"
                                className={`flex-1 min-w-64 rounded-r-none transition-colors duration-200 ${
                                  theme === 'dark'
                                    ? 'bg-slate-700 border-slate-600 text-slate-100'
                                    : 'bg-white border-slate-300'
                                }`}
                              />
                              <Select
                                value=""
                                onValueChange={(value) => {
                                  // Value is now the material_name directly
                                  if (value) {
                                    handleItemChange(index, 'material', value)
                                  }
                                }}
                              >
                                <SelectTrigger className={`w-8 rounded-l-none border-l-0 transition-colors duration-200 ${
                                  theme === 'dark'
                                    ? 'bg-slate-700 border-slate-600 text-slate-100 hover:bg-slate-600'
                                    : 'bg-white border-slate-300 hover:bg-slate-50'
                                }`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {isLoadingMaterials ? (
                                    <SelectItem value="loading" disabled>
                                      Loading materials...
                                    </SelectItem>
                                  ) : materials.length > 0 ? (
                                    materials.map((material, materialIndex) => (
                                      <SelectItem key={materialIndex} value={material.material_name}>
                                        {material.display_name}
                                      </SelectItem>
                                    ))
                                  ) : (
                                    <SelectItem value="none" disabled>
                                      No materials available
                                    </SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="1"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={item.order_quantity}
                              onChange={(e) => handleItemChange(index, 'order_quantity', e.target.value)}
                              placeholder="0"
                              className={`transition-colors duration-200 ${
                                theme === 'dark'
                                  ? 'bg-slate-700 border-slate-600 text-slate-100'
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.unit}
                              onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                              placeholder="Unit"
                              className={`w-16 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell className="text-center">
                            <Checkbox
                              checked={!!item.s}
                              onCheckedChange={(checked) => handleItemChange(index, 's', checked === true)}
                              className="mx-auto"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                              placeholder="Description"
                              className={`transition-colors duration-200 ${
                                theme === 'dark'
                                  ? 'bg-slate-700 border-slate-600 text-slate-100'
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.customer_material_numb}
                              onChange={(e) => handleItemChange(index, 'customer_material_numb', e.target.value)}
                              placeholder="Customer material number"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.itca}
                              onChange={(e) => handleItemChange(index, 'itca', e.target.value)}
                              className={`w-16 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.dgip}
                              onChange={(e) => handleItemChange(index, 'dgip', e.target.value)}
                              className={`w-16 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.hl}
                              onChange={(e) => handleItemChange(index, 'hl', e.target.value)}
                              className={`w-12 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.itm}
                              onChange={(e) => handleItemChange(index, 'itm', e.target.value)}
                              className={`w-12 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.d}
                              onChange={(e) => handleItemChange(index, 'd', e.target.value)}
                              className={`w-12 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            {formData.items.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeItem(index)}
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

            {/* Net Value Summary */}
            <div className={`rounded-lg border p-4 transition-colors duration-200 ${
              theme === 'dark'
                ? 'border-slate-700 bg-slate-800/50'
                : 'border-slate-200 bg-slate-50'
            }`}>
              <div className="flex justify-between items-center">
                <span className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>
                  Total Net Value:
                </span>
                <span className={`text-xl font-bold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-green-400' : 'text-green-600'
                }`}>
                  Php {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(dynamicNetValue) || 0)}
                </span>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.visit('/SO')}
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
                disabled={isSubmitting}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'bg-green-700 hover:bg-green-600 text-slate-100'
                    : 'bg-green-600 hover:bg-green-500 text-white'
                }`}
                onClick={() => console.log('Button clicked, form data state:', {
                  isSubmitting,
                  soldToParty: formData.sold_to_party,
                  reqDelivDate: formData.req_deliv_date,
                  orderSlip: orderSlip
                })}
              >
                <RefreshCw className="h-4 w-4" />
                {isSubmitting ? 'Converting...' : 'Convert to Sales Order'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Dialog open={showConfirmationModal} onOpenChange={setShowConfirmationModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              Confirm Conversion
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <p className={`text-base transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Are you sure you want to convert this Order Slip to a Sales Order?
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
                  <span className="font-medium">Order Slip:</span>
                  <span>{orderSlip?.doc_num || '—'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">New SO Number:</span>
                  <span>{formData.service_order || '(Auto-generated)'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Sold-To Party:</span>
                  <span>{formData.sold_to_party || '—'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Ship-To Party:</span>
                  <span>{formData.ship_to_party || '—'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Net Value:</span>
                  <span>Php {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(formData.net_value) || 0)}</span>
                </div>
                  <div className={`flex justify-between ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                  <span className="font-medium">Required Delivery Date:</span>
                  <span>{formData.req_deliv_date || '—'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Items Count:</span>
                  <span>{formData.items.length}</span>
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
                  ? 'bg-green-700 hover:bg-green-600 text-slate-100' 
                  : 'bg-green-600 hover:bg-green-500 text-white'
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              {isSubmitting ? 'Converting...' : 'Confirm & Convert'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </Layout>
  )
}

