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
  Eye,
  FileText,
  Search,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  AlertCircle,
  CheckCircle
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useEffect } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

export default function ViewStandardOrder({ auth, so, branches = [], customers = [], paymentTerms = [] }) {
  const { theme } = useTheme()
  const { flash } = usePage().props
  const [businessPartners, setBusinessPartners] = useState([])
  const [isLoadingPartners, setIsLoadingPartners] = useState(false)
  const [requestedPaymentTerms, setRequestedPaymentTerms] = useState([])
  const [isLoadingPaymentTerms, setIsLoadingPaymentTerms] = useState(false)
  const [materials, setMaterials] = useState([])
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [dynamicNetValue, setDynamicNetValue] = useState('0.00')
  const [showConfirmationModal, setShowConfirmationModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [showCancelSuccessModal, setShowCancelSuccessModal] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelSuccessMessage, setCancelSuccessMessage] = useState('')

  // Convert SO data to form format for editing
  const [formData, setFormData] = useState({
    service_order: so?.service_order || so?.doc_num || '',
    sold_to_party: so?.sold_to_party || '',
    sold_to_party_name: so?.sold_to_party_name || '',
    ship_to_party: so?.ship_to_party || '',
    ship_to_party_name: so?.ship_to_party_name || '',
    po_number: so?.po_number || '',
    net_value: so?.net_value || '0.00',
    po_date: so?.po_date || '',
    req_deliv_date: so?.req_deliv_date || so?.req_deliv_date || '',
    complete_dlv: so?.complete_dlv || false,
    delivery_block: so?.delivery_block || '',
    billing_block: so?.billing_block || '',
    payment_card: so?.payment_card || '',
    card_verif_code: so?.card_verif_code || '',
    payment_terms: so?.payment_terms || 'NET 30',
    incoterms: so?.incoterms || '',
    deliver_plant: so?.deliver_plant || '',
    total_weight: so?.total_weight || '0.000',
    volume: so?.volume || '0.000',
    pricing_date: so?.pricing_date || '',
    exp_date: so?.exp_date || '',
    items: so?.items || [{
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
  })

  const [activeTab, setActiveTab] = useState('sales')

  // Function to get status display name
  const getStatusDisplay = (so) => {
    if (!so) return 'PENDING'

    // First check if we have a string status already mapped from backend
    if (typeof so.status === 'string' && so.status.trim()) {
      const raw = (so.status || '').toString().trim().toUpperCase()
      if (!raw) return 'PENDING'
      return raw
    }

    // Check for status object
    if (so.status?.status_name) return (so.status.status_name || '').toString().trim().toUpperCase()
    if (so.status?.name) return (so.status.name || '').toString().trim().toUpperCase()

    // Map status_id to display names
    if (so.status_id != null) {
      switch (parseInt(so.status_id)) {
        case 3: return 'ORDER SLIPS'
        case 4: return 'STANDARD ORDERS'
        case 5: return 'CANCELLED'
        default: return 'PENDING'
      }
    }

    return 'PENDING'
  }

  // Function to get status styling
  const getStatusStyling = (status) => {
    const normalizedStatus = (status || '').toString().trim().toUpperCase()
    const statusConfig = {
      'PENDING': {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200'
      },
      'CONFIRMED': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200'
      },
      'SHIPPED': {
        bg: 'bg-purple-100',
        text: 'text-purple-800',
        border: 'border-purple-200'
      },
      'DELIVERED': {
        bg: 'bg-emerald-100',
        text: 'text-emerald-800',
        border: 'border-emerald-200'
      },
      'CANCELLED': {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200'
      },
      'APPROVED': {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200'
      },
      'APPROVED OS': {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200'
      },
      'STANDARD ORDERS': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200'
      },
      'ORDER SLIPS': {
        bg: 'bg-orange-100',
        text: 'text-orange-800',
        border: 'border-orange-200'
      },
      'REJECTED': {
        bg: 'bg-rose-100',
        text: 'text-rose-800',
        border: 'border-rose-200'
      },
      'NEW': {
        bg: 'bg-slate-200',
        text: 'text-slate-800',
        border: 'border-slate-300'
      }
    }

    return statusConfig[normalizedStatus] || statusConfig['PENDING']
  }

  // Calculate dynamic net value based on items
  const calculateDynamicNetValue = async (items = formData.items) => {
    try {
      const response = await fetch('/api/so/calculate-net-value', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
        },
        body: JSON.stringify({ items }),
      })

      if (response.ok) {
        const data = await response.json()
        setDynamicNetValue(data.net_value)
      }
    } catch (error) {
      console.error('Error calculating dynamic net value:', error)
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
          setBusinessPartners(result.data)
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
          setMaterials(result.data)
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

  // Calculate dynamic net value when formData changes
  useEffect(() => {
    calculateDynamicNetValue()
  }, [formData.items])

  const formatValue = (v) => (v == null || v === '' ? '—' : v)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleItemChange = (index, field, value) => {
    const newItems = formData.items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    )

    setFormData(prev => ({
      ...prev,
      items: newItems
    }))

    // Recalculate net value when quantity or material changes
    if (field === 'order_quantity' || field === 'material') {
      calculateDynamicNetValue(newItems)
    }
  }

  const handleSave = () => {
    // Show confirmation modal
    setShowConfirmationModal(true)
  }

  const handleConfirmSave = async () => {
    setShowConfirmationModal(false)
    setIsSaving(true)

    try {
      const response = await fetch(`/SO/${so.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
        },
        body: JSON.stringify(formData)
      })

      const result = await response.json()

      if (result.success) {
        setIsEditing(false)
        // Show success message or redirect
        router.visit('/SO', {
          data: { flash: { success: 'Sales order updated successfully!' } }
        })
      } else {
        console.error('Failed to update sales order:', result.message)
        alert('Failed to update sales order: ' + result.message)
      }
    } catch (error) {
      console.error('Error updating sales order:', error)
      alert('Error updating sales order')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelOrder = () => {
    setShowCancelModal(true)
  }

  const handleConfirmCancelOrder = async () => {
    setShowCancelModal(false)
    setIsCancelling(true)

    try {
      const response = await fetch(`/SO/${so.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
        },
        body: JSON.stringify({
          ...formData,
          status_id: 5 // Set status to cancelled
        })
      })

      const result = await response.json()

      if (result.success) {
        setCancelSuccessMessage('Sales order cancelled successfully!')
        setShowCancelSuccessModal(true)
      } else {
        console.error('Failed to cancel sales order:', result.message)
        alert('Failed to cancel sales order: ' + result.message)
      }
    } catch (error) {
      console.error('Error cancelling sales order:', error)
      alert('Error cancelling sales order')
    } finally {
      setIsCancelling(false)
    }
  }

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      service_order: so?.service_order || so?.doc_num || '',
      sold_to_party: so?.sold_to_party || '',
      sold_to_party_name: so?.sold_to_party_name || '',
      ship_to_party: so?.ship_to_party || '',
      ship_to_party_name: so?.ship_to_party_name || '',
      po_number: so?.po_number || '',
      net_value: so?.net_value || '0.00',
      po_date: so?.po_date || '',
      req_deliv_date: so?.req_deliv_date || so?.req_deliv_date || '',
      complete_dlv: so?.complete_dlv || false,
      delivery_block: so?.delivery_block || '',
      billing_block: so?.billing_block || '',
      payment_card: so?.payment_card || '',
      card_verif_code: so?.card_verif_code || '',
      payment_terms: so?.payment_terms || 'NET 30',
      incoterms: so?.incoterms || '',
      deliver_plant: so?.deliver_plant || '',
      total_weight: so?.total_weight || '0.000',
      volume: so?.volume || '0.000',
      pricing_date: so?.pricing_date || '',
      exp_date: so?.exp_date || '',
      items: so?.items || [{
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
    })
    setIsEditing(false)
    // Recalculate net value after resetting to original data
    calculateDynamicNetValue(so?.items || [])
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
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                  {isEditing ? 'Edit Standard Order' : 'View Standard Order'}
                </h1>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-1">
                  <p className={`text-sm transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-200'
                  }`}>
                    Service Order: {formData.service_order}
                  </p>
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                    getStatusStyling(getStatusDisplay(so)).bg
                  } ${getStatusStyling(getStatusDisplay(so)).text} border ${
                    getStatusStyling(getStatusDisplay(so)).border
                  }`}>
                    {getStatusDisplay(so)}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit/Save/Cancel Buttons */}
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <>
                  {[3, 4, 5].includes(parseInt(so?.status_id)) ? null : (
                    <>
                      <Button
                        onClick={() => setIsEditing(true)}
                        className={`transition-colors duration-200 ${
                          theme === 'dark'
                            ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                            : 'bg-white hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        onClick={handleCancelOrder}
                        disabled={isCancelling}
                        variant="destructive"
                        className={`transition-colors duration-200 ${
                          theme === 'dark'
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-red-500 hover:bg-red-600 text-white'
                        }`}
                      >
                        <X className="h-4 w-4 mr-2" />
                        {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                      </Button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    disabled={isSaving}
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
                    onClick={handleSave}
                    disabled={isSaving}
                    className={`transition-colors duration-200 ${
                      theme === 'dark'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    }`}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className={`rounded-2xl border shadow-lg p-6 transition-colors duration-200 ${
          theme === 'dark'
            ? 'border-slate-700 bg-slate-800'
            : 'border-slate-200 bg-white'
        }`}>
          <form className="space-y-6">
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
                      SO
                </Label>
                    <Input
                      value={formData.service_order || '—'}
                      readOnly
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
                      Sold-To Party
                    </Label>
                    {isEditing ? (
                      <Select
                        value={formData.sold_to_party || undefined}
                        onValueChange={(value) => handleInputChange('sold_to_party', value)}
                        disabled={isLoadingPartners}
                      >
                        <SelectTrigger className={`transition-colors duration-200 ${
                          theme === 'dark'
                            ? 'bg-slate-700 border-slate-500 text-slate-100'
                            : 'bg-white border-slate-300 text-slate-900'
                        }`}>
                          <SelectValue placeholder={isLoadingPartners ? "Loading partners..." : "Select sold-to party"} />
                        </SelectTrigger>
                        <SelectContent>
                          {isLoadingPartners ? (
                            <SelectItem value="loading" disabled>
                              Loading partners...
                            </SelectItem>
                          ) : businessPartners.length > 0 ? (
                            businessPartners.map((partner, partnerIndex) => (
                              <SelectItem key={partnerIndex} value={partner.bp_code}>
                                {partner.bp_code} - {partner.invoice_name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-partners" disabled>
                              No partners available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={formData.sold_to_party || '—'}
                        readOnly
                        className={`transition-colors duration-200 ${
                          theme === 'dark'
                            ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                            : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      />
                    )}
                  </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                      Ship-To Party
                </Label>
                {isEditing ? (
                  <Select
                    value={formData.ship_to_party || undefined}
                    onValueChange={(value) => handleInputChange('ship_to_party', value)}
                    disabled={isLoadingPartners}
                  >
                    <SelectTrigger className={`transition-colors duration-200 ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-500 text-slate-100'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}>
                      <SelectValue placeholder={isLoadingPartners ? "Loading partners..." : "Select ship-to party"} />
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingPartners ? (
                        <SelectItem value="loading" disabled>
                          Loading partners...
                        </SelectItem>
                      ) : businessPartners.length > 0 ? (
                        businessPartners.map((partner, partnerIndex) => (
                          <SelectItem key={partnerIndex} value={partner.bp_code}>
                            {partner.bp_code} - {partner.invoice_name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-partners" disabled>
                          No partners available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={formData.ship_to_party || '—'}
                    readOnly
                    className={`transition-colors duration-200 ${
                      theme === 'dark'
                        ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  />
                )}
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
                      value={formData.po_number || '—'}
                      readOnly={!isEditing}
                      onChange={(e) => handleInputChange('po_number', e.target.value)}
                  className={`transition-colors duration-200 ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-slate-700 border-slate-500 text-slate-100'
                        : 'bg-white border-slate-300 text-slate-900'
                      : theme === 'dark'
                        ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                        readOnly={!isEditing}
                        onChange={(e) => handleInputChange('net_value', e.target.value)}
                        className={`pr-10 transition-colors duration-200 ${
                          isEditing
                            ? theme === 'dark'
                              ? 'bg-slate-700 border-slate-500 text-slate-100'
                              : 'bg-white border-slate-300 text-slate-900'
                            : theme === 'dark'
                              ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                              : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                  />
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
                      readOnly={!isEditing}
                      onChange={(e) => handleInputChange('po_date', e.target.value)}
                      className={`transition-colors duration-200 ${
                        isEditing
                          ? theme === 'dark'
                            ? 'bg-slate-700 border-slate-500 text-slate-100'
                            : 'bg-white border-slate-300 text-slate-900'
                          : theme === 'dark'
                            ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                            : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                          Req. deliv.date
                        </Label>
                        <Input
                          type="date"
                          value={formData.req_deliv_date}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('req_deliv_date', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                          }`}
                        />
              </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="complete_dlv"
                          checked={formData.complete_dlv}
                          disabled={!isEditing}
                          onCheckedChange={(checked) => handleInputChange('complete_dlv', checked)}
                        />
                        <Label
                          htmlFor="complete_dlv"
                          className={`text-sm font-normal ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed'} transition-colors duration-200 ${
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
                        <Input
                          value={formData.delivery_block || '—'}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('delivery_block', e.target.value)}
                  className={`transition-colors duration-200 ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-slate-700 border-slate-500 text-slate-100'
                        : 'bg-white border-slate-300 text-slate-900'
                      : theme === 'dark'
                        ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                />
                      </div>

                      <div className="space-y-2">
                        <Label className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          Billing block
                        </Label>
                        <Input
                          value={formData.billing_block || '—'}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('billing_block', e.target.value)}
                  className={`transition-colors duration-200 ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-slate-700 border-slate-500 text-slate-100'
                        : 'bg-white border-slate-300 text-slate-900'
                      : theme === 'dark'
                        ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                />
                      </div>

                      <div className="space-y-2">
                        <Label className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          Payment card
                </Label>
                <Input
                          value={formData.payment_card || '—'}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('payment_card', e.target.value)}
                  className={`transition-colors duration-200 ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-slate-700 border-slate-500 text-slate-100'
                        : 'bg-white border-slate-300 text-slate-900'
                      : theme === 'dark'
                        ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                          value={formData.card_verif_code || '—'}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('card_verif_code', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                          }`}
                        />
            </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                          Payment terms
                </Label>
                <Input
                      value={formData.payment_terms || '—'}
                      readOnly={!isEditing}
                      onChange={(e) => handleInputChange('payment_terms', e.target.value)}
                  className={`transition-colors duration-200 ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-slate-700 border-slate-500 text-slate-100'
                        : 'bg-white border-slate-300 text-slate-900'
                      : theme === 'dark'
                        ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                />
                            </div>

              <div className="space-y-2">
                <Label className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}>
                          Incoterms
                        </Label>
                        <Input
                          value={formData.incoterms || '—'}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('incoterms', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                          value={formData.deliver_plant || '—'}
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('deliver_plant', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                              readOnly={!isEditing}
                              onChange={(e) => handleInputChange('total_weight', e.target.value)}
                              className={`transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                      readOnly={!isEditing}
                      onChange={(e) => handleInputChange('volume', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('pricing_date', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                          readOnly={!isEditing}
                          onChange={(e) => handleInputChange('exp_date', e.target.value)}
                          className={`transition-colors duration-200 ${
                            isEditing
                              ? theme === 'dark'
                                ? 'bg-slate-700 border-slate-500 text-slate-100'
                                : 'bg-white border-slate-300 text-slate-900'
                              : theme === 'dark'
                                ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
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
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'item', e.target.value)}
                              className={`w-16 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <Select
                                value={item.material || undefined}
                                onValueChange={(value) => handleItemChange(index, 'material', value)}
                                disabled={isLoadingMaterials}
                              >
                                <SelectTrigger className={`transition-colors duration-200 ${
                                  theme === 'dark'
                                    ? 'bg-slate-700 border-slate-600 text-slate-100'
                                    : 'bg-white border-slate-300'
                                }`}>
                                  <SelectValue placeholder={isLoadingMaterials ? "Loading materials..." : "Select material"} />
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
                                    <SelectItem value="no-materials" disabled>
                                      No materials available
                                    </SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            ) : (
                              <span className={`transition-colors duration-200 ${
                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                              }`}>
                                {item.material || '—'}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.order_quantity}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'order_quantity', e.target.value)}
                  placeholder="0"
                      className={`transition-colors duration-200 ${
                        isEditing
                          ? theme === 'dark'
                            ? 'bg-slate-700 border-slate-500 text-slate-100'
                            : 'bg-white border-slate-300 text-slate-900'
                          : theme === 'dark'
                            ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                            : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.unit}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                              placeholder="Unit"
                              className={`w-16 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell className="text-center">
                            <Checkbox
                              checked={!!item.s}
                              disabled={!isEditing}
                              onCheckedChange={(checked) => handleItemChange(index, 's', checked)}
                              className="mx-auto"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.description}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                              placeholder="Description"
                              className={`transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.customer_material_numb}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'customer_material_numb', e.target.value)}
                              placeholder="Customer material number"
                              className={`transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.itca}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'itca', e.target.value)}
                              className={`w-16 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.dgip}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'dgip', e.target.value)}
                              className={`w-16 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.hl}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'hl', e.target.value)}
                              className={`w-12 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.itm}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'itm', e.target.value)}
                              className={`w-12 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.d}
                              readOnly={!isEditing}
                              onChange={(e) => handleItemChange(index, 'd', e.target.value)}
                              className={`w-12 transition-colors duration-200 ${
                                isEditing
                                  ? theme === 'dark'
                                    ? 'bg-slate-700 border-slate-500 text-slate-100'
                                    : 'bg-white border-slate-300 text-slate-900'
                                  : theme === 'dark'
                                    ? 'bg-slate-600 border-slate-500 text-slate-300 cursor-not-allowed'
                                    : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            />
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
              {!isEditing && (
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
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Service Orders
                </Button>
              )}
              {isEditing && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isSaving}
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
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className={`transition-colors duration-200 ${
                      theme === 'dark'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    }`}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </>
              )}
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
              Confirm Update
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <p className={`text-base transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Are you sure you want to update this Service Order?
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
                  <span className="font-medium">Service Order:</span>
                  <span>{formData.service_order || '—'}</span>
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
                  <span className="font-medium">PO Number:</span>
                  <span>{formData.po_number || '—'}</span>
                </div>
                <div className={`flex justify-between ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  <span className="font-medium">Total Net Value:</span>
                  <span>Php {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(dynamicNetValue) || 0)}</span>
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
              onClick={handleConfirmSave}
              disabled={isSaving}
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Updating...' : 'Confirm & Update'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Confirmation Modal */}
      <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <X className="h-5 w-5 text-red-500" />
              Cancel Order
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center justify-center py-4">
              <div className={`p-4 rounded-full ${
                theme === 'dark'
                  ? 'bg-red-900/20'
                  : 'bg-red-100'
              }`}>
                <X className="h-12 w-12 text-red-500" />
              </div>
            </div>
            <p className={`text-center text-base transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Are you sure you want to cancel this Service Order?
            </p>

            {/* Service Order Display */}
            <div className={`p-3 rounded-lg border text-center ${
              theme === 'dark'
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`text-sm transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                Service Order
              </div>
              <div className={`text-lg font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
              }`}>
                {formData.service_order || '—'}
              </div>
            </div>

            <p className={`text-center text-sm transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
            }`}>
              This action cannot be undone. The order status will be set to cancelled.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCancelModal(false)}
              className={`transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              Keep Order
            </Button>
            <Button
              type="button"
              onClick={handleConfirmCancelOrder}
              disabled={isCancelling}
              variant="destructive"
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              <X className="h-4 w-4" />
              {isCancelling ? 'Cancelling...' : 'Cancel Order'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Success Modal */}
      <Dialog open={showCancelSuccessModal} onOpenChange={setShowCancelSuccessModal}>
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
              {cancelSuccessMessage || 'Sales order cancelled successfully!'}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              onClick={() => {
                setShowCancelSuccessModal(false)
                setCancelSuccessMessage('')
                router.visit('/SO')
              }}
              className={`gap-2 transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              Go to Service Orders
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  )
}