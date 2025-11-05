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
  Plus, 
  Building2, 
  MapPin,
  Phone,
  Mail,
  Eye,
  Edit,
  Trash2,
  Users,
  Grid3X3,
  List,
  Download,
  Search,
  Filter,
  ArrowUpDown,
  FileText
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useMemo } from 'react'
import { router, Link } from '@inertiajs/react'
import NewPartyForm from '@/Components/NewPartyForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog'

export default function Customers({ auth, customers, pagination }) {
  const { theme } = useTheme()
  const [showNewPartyForm, setShowNewPartyForm] = useState(false)
  const [activeTab, setActiveTab] = useState('all') // default to All
  const [viewMode, setViewMode] = useState('standard') // 'standard' or 'comprehensive'
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState('created_at')
  const [sortDirection, setSortDirection] = useState('desc')
  const [fileModalOpen, setFileModalOpen] = useState(false)
  const [viewingFile, setViewingFile] = useState(null)

  // Define status tabs with their corresponding IDs
  const statusTabs = [
    { key: 'all', label: 'All', count: 0 },
    { key: 1, label: 'New', count: 0 },
    { key: 3, label: 'Approved', count: 0 },
    { key: 4, label: 'Rejected', count: 0 },
    { key: 5, label: 'Cancelled', count: 0 }
  ]

  // Calculate counts for each status
  const tabCounts = useMemo(() => {
    if (!customers) return {}
    
    const counts = {}
    customers.forEach(customer => {
      const statusId = customer.status_id || 1 // Default to NEW (id: 1) if no status
      counts[statusId] = (counts[statusId] || 0) + 1
    })
    
    // Add the total count for 'all' tab
    counts['all'] = customers.length
    
    // Count BP Codes (customers with bp_code populated)
    counts['bp_codes'] = customers.filter(customer => customer.bp_code).length
    
    return counts
  }, [customers])

  // Filter and search customers
  const filteredCustomers = useMemo(() => {
    if (!customers) return []
    
    let filtered = customers

    // Filter by status
    if (activeTab !== 'all' && activeTab !== 'bp_codes') {
      filtered = filtered.filter(customer => {
        const statusId = customer.status_id || 1
        return statusId === activeTab
      })
    }

    // Filter BP Codes (customers with bp_code populated)
    if (activeTab === 'bp_codes') {
      filtered = filtered.filter(customer => customer.bp_code)
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(customer => 
        customer.company?.toLowerCase().includes(searchLower) ||
        customer.invoice_name?.toLowerCase().includes(searchLower) ||
        customer.tin?.toLowerCase().includes(searchLower) ||
        customer.contact_person_pd?.toLowerCase().includes(searchLower) ||
        customer.email_address_pd?.toLowerCase().includes(searchLower) ||
        customer.bp_code?.toLowerCase().includes(searchLower)
      )
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField]
      let bVal = b[sortField]
      
      if (aVal === null || aVal === undefined) aVal = ''
      if (bVal === null || bVal === undefined) bVal = ''
      
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })

    return filtered
  }, [customers, activeTab, searchTerm, sortField, sortDirection])

  const handleCreateCustomer = async (customerData) => {
    // In a real app, this would make an API call
    const newCustomer = {
      id: customers.length + 1,
      ...customerData,
      shipToParties: 0,
      createdAt: new Date().toISOString().split('T')[0]
    }
    
    setCustomers(prev => [...prev, newCustomer])
    console.log('New customer created:', newCustomer)
  }

  const handleCreateParty = async (partyData) => {
    // In a real app, this would make an API call
    console.log('New party created:', partyData)
    
    // Update the customer's ship-to parties count
    setCustomers(prev => prev.map(customer => 
      customer.id.toString() === partyData.customerId 
        ? { ...customer, shipToParties: customer.shipToParties + 1 }
        : customer
    ))
  }

  // Helpers for friendly display
  const formatValue = (v) => (v === null || v === undefined || v === '' ? '—' : v)
  const formatDate = (v) => {
    if (!v) return '—'
    const d = new Date(v)
    if (isNaN(d.getTime())) return '—'
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const yyyy = d.getFullYear()
    return `${mm}/${dd}/${yyyy}`
  }
  const formatTIN = (v) => {
    if (v === null || v === undefined || v === '') return '—'
    const digits = String(v).replace(/\D/g, '')
    if (!digits) return '—'
    
    // Format as 000-000-000-000000 (3-3-3-6 pattern)
    if (digits.length >= 15) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}-${digits.slice(9, 15)}`
    } else if (digits.length >= 12) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}-${digits.slice(9)}`
    } else if (digits.length >= 9) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
    } else if (digits.length >= 6) {
      return `${digits.slice(0, 3)}-${digits.slice(3)}`
    } else if (digits.length >= 3) {
      return digits.slice(0, 3)
    } else {
      return digits
    }
  }
  const formatOpeningHours = (v) => {
    if (v === null || v === undefined || v === '') return '—'
    const to12h = (match, h, m, s) => {
      let hour = parseInt(h, 10)
      const period = hour >= 12 ? 'PM' : 'AM'
      hour = hour % 12
      if (hour === 0) hour = 12
      const seconds = s ? `:${s}` : ''
      return `${hour}:${m}${seconds} ${period}`
    }
    // Replace all 24h time occurrences within the string
    return String(v).replace(/\b([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\b/g, to12h)
  }
  const buildAddress = (customer) => {
    const parts = [
      customer?.street_shipping_address,
      customer?.city_shipping_address,
      customer?.region_shipping_address,
      customer?.postal_code_shipping_address,
    ].filter(Boolean)
    return parts.length ? parts.join(', ') : '—'
  }
  const buildBillingAddress = (customer) => {
    const parts = [
      customer?.street_billing_address,
      customer?.city_billing_address,
      customer?.region_billing_address,
      customer?.postal_code_billing_address,
    ].filter(Boolean)
    return parts.length ? parts.join(', ') : '—'
  }

  const rows = useMemo(() => Array.isArray(filteredCustomers) ? filteredCustomers : [], [filteredCustomers])

  // Render a file view button if an id/value exists; otherwise show placeholder
  const renderFileCell = (value) => {
    const hasValue = value !== null && value !== undefined && value !== ''
    if (!hasValue) return <span className={`transition-colors duration-200 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>—</span>
    return (
      <Button 
        variant="ghost" 
        size="sm"
        onClick={() => {
          setViewingFile({
            id: value,
            name: 'Document'
          })
          setFileModalOpen(true)
        }}
        className={`h-8 w-8 p-0 rounded-lg transition-colors duration-200 ${
          theme === 'dark' 
            ? 'hover:bg-slate-700 text-slate-300 hover:text-slate-100' 
            : 'hover:bg-slate-100 text-slate-600 hover:text-slate-800'
        }`}
      >
        <Eye className="h-4 w-4" />
      </Button>
    )
  }

  // Add this helper function to get status styling
  const getStatusStyling = (status) => {
    const statusConfig = {
      'NEW': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500'
      },
      'ONGOING': {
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
    };
    
    return statusConfig[status] || statusConfig['NEW'];
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const exportToCSV = () => {
    const headers = viewMode === 'standard' 
      ? [
          'BP CODES',
          'Doc ID',
          'Company', 'Invoice Name', 'TIN', 'Status', 'Date Created'
        ]
      : [
          'BP CODES',
          'Doc ID',
          'Company', 'Invoice Name', 'Business Style', 'TIN', 'Opening Hours', 'Delivery Day',
          'Contact Person (PD)', 'Mobile (PD)', 'Email (PD)', 'Contact Person (AD)', 'Mobile (AD)', 'Email (AD)',
          'Shipping Address', 'Billing Address', 'Division', 'Distribution Channel', 'Customer Group',
          'Sales Office', 'Sales Group', 'Sales Agent', 'Price Group', 'Trade Discount', 'Discount',
          'Trade Asset Request', 'Customer Type', 'Mode of Payment', 'Requested Payment Terms',
          'Requested Credit Line', 'Credit Line', 'Other Payment Terms', 'Status', 'Date Created', 'Created By'
        ]
    
    const csvContent = [
      headers.join(','),
      ...filteredCustomers.map(customer => {
        if (viewMode === 'standard') {
          return [
            customer.bp_code || '',
            customer.doc_id || '',
            customer.company || '',
            customer.invoice_name || '',
            customer.tin || '',
            customer.status_relation?.status_name || 'NEW',
            customer.created_at || ''
          ].map(field => `"${field}"`).join(',')
        } else {
          return [
            customer.bp_code || '',
            customer.doc_id || '',
            customer.company || '',
            customer.invoice_name || '',
            customer.business_style || '',
            customer.tin || '',
            customer.opening_hours || '',
            customer.delivery_day || '',
            customer.contact_person_pd || '',
            customer.mobile_number_pd || '',
            customer.email_address_pd || '',
            customer.contact_person_ad || '',
            customer.mobile_number_ad || '',
            customer.email_address_ad || '',
            buildAddress(customer),
            buildBillingAddress(customer),
            customer.division_relation?.division_name || formatValue(customer.division),
            customer.distribution_channel_relation?.distr_channel_name || formatValue(customer.distribution_channel),
            customer.customer_group_relation?.customer_group_name || formatValue(customer.customer_group),
            customer.sales_office_relation?.sales_office_name || formatValue(customer.sales_office),
            customer.sales_group_relation?.sales_group_name || formatValue(customer.sales_group),
            `${customer.sales_agent_f_name || ''} ${customer.sales_agent_l_name || ''}`,
            customer.price_group_relation?.price_group_name || formatValue(customer.price_group),
            customer.trade_discount || '',
            customer.discount || '',
            customer.trade_asset_request || '',
            customer.customer_type_relation?.customer_type_name || formatValue(customer.customer_type),
            customer.mode_of_payment_relation?.mode_of_payment_name || formatValue(customer.mode_of_payment),
            customer.requested_payment_term_relation?.requested_payment_terms_name || formatValue(customer.requested_payment_terms),
            customer.requested_credit_line_relation?.requested_credit_line_name || formatValue(customer.requested_credit_line),
            customer.credit_line || '',
            customer.other_payment_terms || '',
            customer.status_relation?.status_name || 'NEW',
            customer.created_at || '',
            customer.created_by || ''
          ].map(field => `"${field}"`).join(',')
        }
      })
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `customers_${viewMode}_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Standard table headers
  const standardHeaders = [
    { key: 'bp_code', label: 'BP CODE', sortable: true },
    { key: 'doc_id', label: 'Doc ID', sortable: true },
    { key: 'company', label: 'Company', sortable: true },
    { key: 'invoice_name', label: 'Invoice Name', sortable: true },
    { key: 'tin', label: 'TIN', sortable: true },
    { key: 'status', label: 'Status', sortable: false },
    { key: 'created_at', label: 'Date Created', sortable: true },
    { key: 'actions', label: 'View', sortable: false }
  ]

  // Comprehensive table headers
  const comprehensiveHeaders = [
    { key: 'bp_code', label: 'BP CODE', sortable: true },
    { key: 'doc_id', label: 'Doc ID', sortable: true },
    { key: 'company', label: 'Company', sortable: true },
    { key: 'invoice_name', label: 'Invoice Name', sortable: true },
    { key: 'business_style', label: 'Business Style', sortable: true },
    { key: 'tin', label: 'TIN', sortable: true },
    { key: 'opening_hours', label: 'Opening Hours', sortable: false },
    { key: 'delivery_day', label: 'Delivery Day', sortable: false },
    { key: 'contact_person_pd', label: 'Contact Person (PD)', sortable: true },
    { key: 'mobile_number_pd', label: 'Mobile (PD)', sortable: false },
    { key: 'email_address_pd', label: 'Email (PD)', sortable: false },
    { key: 'contact_person_ad', label: 'Contact Person (AD)', sortable: false },
    { key: 'mobile_number_ad', label: 'Mobile (AD)', sortable: false },
    { key: 'email_address_ad', label: 'Email (AD)', sortable: false },
    { key: 'shipping_address', label: 'Shipping Address', sortable: false },
    { key: 'street2_shipping_address', label: 'Street 2 (Ship)', sortable: false },
    { key: 'district_shipping_address', label: 'District (Ship)', sortable: false },
    { key: 'house_number_shipping_address', label: 'House No. (Ship)', sortable: false },
    { key: 'postal_code_shipping_address', label: 'Postal Code (Ship)', sortable: false },
    { key: 'city_shipping_address', label: 'City (Ship)', sortable: false },
    { key: 'country_shipping_address', label: 'Country (Ship)', sortable: false },
    { key: 'region_shipping_address', label: 'Region (Ship)', sortable: false },
    { key: 'billing_address', label: 'Billing Address', sortable: false },
    { key: 'street2_billing_address', label: 'Street 2 (Bill)', sortable: false },
    { key: 'district_billing_address', label: 'District (Bill)', sortable: false },
    { key: 'house_number_billing_address', label: 'House No. (Bill)', sortable: false },
    { key: 'postal_code_billing_address', label: 'Postal Code (Bill)', sortable: false },
    { key: 'city_billing_address', label: 'City (Bill)', sortable: false },
    { key: 'country_billing_address', label: 'Country (Bill)', sortable: false },
    { key: 'region_billing_address', label: 'Region (Bill)', sortable: false },
    { key: 'division', label: 'Division', sortable: false },
    { key: 'distribution_channel', label: 'Distribution Channel', sortable: false },
    { key: 'customer_group', label: 'Customer Group', sortable: false },
    { key: 'sales_office', label: 'Sales Office', sortable: false },
    { key: 'sales_group', label: 'Sales Group', sortable: false },
    { key: 'sales_agent', label: 'Sales Agent', sortable: false },
    { key: 'price_group', label: 'Price Group', sortable: false },
    { key: 'trade_discount', label: 'Trade Discount', sortable: false },
    { key: 'discount', label: 'Discount', sortable: false },
    { key: 'signed_trade_discount_agreement_doc_id', label: 'Trade Discount Agreement', sortable: false },
    { key: 'trade_asset_request', label: 'Trade Asset Request', sortable: false },
    { key: 'trade_asset_agreement_doc_id', label: 'Trade Asset Agreement', sortable: false },
    { key: 'customer_type', label: 'Customer Type', sortable: false },
    { key: 'mode_of_payment', label: 'Mode of Payment', sortable: false },
    { key: 'requested_payment_terms', label: 'Requested Payment Terms', sortable: false },
    { key: 'requested_credit_line', label: 'Requested Credit Line', sortable: false },
    { key: 'credit_line', label: 'Credit Line', sortable: false },
    { key: 'customer_credit_recommendation_form_doc_id', label: 'Credit Recommendation Form', sortable: false },
    { key: 'other_payment_terms', label: 'Other Payment Terms', sortable: false },
    { key: 'certificate_of_registration_bir_form_2303_or_tin_id_doc_id', label: 'BIR 2303 or TIN ID', sortable: false },
    { key: 'certificate_of_registration_bir_form_2303_doc_id', label: 'BIR 2303', sortable: false },
    { key: 'two_valid_ids_doc_id', label: 'Two Valid IDs', sortable: false },
    { key: 'proof_of_location_of_business_office_and_delivery_doc_id', label: 'Proof of Location', sortable: false },
    { key: 'signed_paw_doc_id', label: 'Signed PAW', sortable: false },
    { key: 'written_endorsement_doc_id', label: 'Written Endorsement', sortable: false },
    { key: 'articles_of_partnership_or_incorporation_doc_id', label: 'Articles of Partnership/Incorporation', sortable: false },
    { key: 'business_permit_doc_id', label: 'Business Permit', sortable: false },
    { key: 'doc_ref_id_child', label: 'Doc Ref Child', sortable: false },
    { key: 'status', label: 'Status', sortable: false },
    { key: 'created_at', label: 'Date Created', sortable: true },
    { key: 'created_by', label: 'Created By', sortable: false },
    { key: 'actions', label: 'View', sortable: false }
  ]

  const currentHeaders = viewMode === 'standard' ? standardHeaders : comprehensiveHeaders

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Customer Management</h1>
              {/* <p className="text-slate-300">
                {viewMode === 'standard' ? 'Standard view with essential information' : 'Comprehensive view with all database fields'}
              </p> */}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              
              <Button 
                onClick={exportToCSV}
                variant="outline"
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export CSV</span>
                <span className="sm:hidden">Export</span>
              </Button>
              <Button 
                onClick={() => router.visit('/customers/new?type=customer')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">NEW CUSTOMER</span>
                <span className="sm:hidden">NEW CUSTOMER</span>
              </Button>
              <Button 
                onClick={() => router.visit('/customers/new?type=billtoparty')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">NEW SHIP-TO PARTY (BRANCH)</span>
                <span className="sm:hidden">NEW SHIP-TO PARTY (BRANCH)</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Total Registered Customers</p>
                <p className="text-3xl font-bold">{pagination?.total || customers?.length || 0}</p>
              </div>
              <Users className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Filtered Results</p>
                <p className="text-3xl font-bold">{filteredCustomers.length}</p>
              </div>
              <Filter className="h-8 w-8 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className={`rounded-2xl border shadow-lg p-6 transition-colors duration-200 ${
          theme === 'dark' 
            ? 'border-slate-700 bg-slate-800' 
            : 'border-slate-200 bg-white'
        }`}>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 rounded-lg border transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-slate-500' 
                      : 'bg-white border-slate-300 text-slate-900 placeholder-slate-500 focus:border-slate-500'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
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
              <div className="flex items-center justify-between gap-3">
                <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
                }`}>
                  Customer Directory 
                </h3>

                <Button 
                  onClick={() => setViewMode(viewMode === 'standard' ? 'comprehensive' : 'standard')}
                  variant="outline"
                  className={`gap-2 transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                      : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                  }`}
                >
                  {viewMode === 'standard' ? <Grid3X3 className="h-4 w-4" /> : <List className="h-4 w-4" />}
                  <span className="hidden sm:inline">
                    {viewMode === 'standard' ? 'Expand' : 'Standard'}
                  </span>
                  <span className="sm:hidden">
                    {viewMode === 'standard' ? 'All Data' : 'Essential'}
                  </span>
                </Button>
              </div>
            
              {/* Tab Navigation */}
              <div className="flex flex-wrap gap-2 mt-4">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    activeTab === tab.key
                      ? theme === 'dark'
                        ? 'bg-slate-600 text-white shadow-md'
                        : 'bg-slate-600 text-white shadow-md'
                      : theme === 'dark'
                        ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.key
                      ? 'bg-white/20 text-white'
                      : theme === 'dark'
                        ? 'bg-slate-600 text-slate-300'
                        : 'bg-slate-200 text-slate-600'
                  }`}>
                    {tabCounts[tab.key] || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Customers Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                }`}>
                  {currentHeaders.filter(header => header.key !== 'actions').map((header) => (
                    <TableHead 
                      key={header.key}
                      className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                        header.sortable 
                          ? 'cursor-pointer hover:bg-slate-100' 
                          : ''
                      } ${
                        theme === 'dark' 
                          ? header.sortable 
                            ? 'text-slate-200 hover:bg-slate-600' 
                            : 'text-slate-200'
                          : 'text-slate-800'
                      }`}
                      onClick={header.sortable ? () => handleSort(header.key) : undefined}
                    >
                      <div className="flex items-center gap-2">
                        {header.label}
                        {header.sortable && (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                        {sortField === header.key && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                  ))}
                  {activeTab === 4 && viewMode === 'standard' && (
                    <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>Rejected By</TableHead>
                  )}
                  {/* View column */}
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((customer, index) => (
                  <TableRow key={customer.id} className={`transition-colors ${
                    theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                  }`}>
                    {/* BP CODES */}
                    <TableCell className="whitespace-nowrap align-top">
                      <span className={`font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.bp_code)}</span>
                    </TableCell>
                    {/* Doc ID */}
                    <TableCell className="font-medium whitespace-nowrap align-top">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.doc_id)}</span>
                      </div>
                    </TableCell>
                    

                    {/* Company */}
                    <TableCell className="whitespace-nowrap align-top">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="h-5 w-5 text-slate-200" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`font-medium transition-colors duration-200 truncate ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.company)}</p>
                          <p className={`text-xs transition-colors duration-200 truncate ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                          }`}>ID: {formatValue(customer.id)}</p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Invoice Name */}
                    <TableCell className="whitespace-nowrap align-top">
                      {viewMode === 'standard' ? (
                        <div>
                          <p className={`font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.invoice_name)}</p>
                          <p className={`text-xs transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                          }`}>Invoice Name</p>
                        </div>
                      ) : (
                        <span className={`transition-colors duration-200 truncate block ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.invoice_name)}</span>
                      )}
                    </TableCell>

                    {/* Comprehensive view only fields */}
                    {viewMode === 'comprehensive' && (
                      <>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.business_style)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`font-medium tabular-nums tracking-wider truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {formatTIN(customer.tin)}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatOpeningHours(customer.opening_hours)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatDate(customer.delivery_day)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.contact_person_pd)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.mobile_number_pd)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.email_address_pd)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.contact_person_ad)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.mobile_number_ad)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.email_address_ad)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {buildAddress(customer)}
                          </span>
                        </TableCell>
                        {/* Shipping address granular fields */}
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.street2_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.district_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.house_number_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.postal_code_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.city_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.country_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.region_shipping_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {buildBillingAddress(customer)}
                          </span>
                        </TableCell>
                        {/* Billing address granular fields */}
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.street2_billing_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.district_billing_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.house_number_billing_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.postal_code_billing_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.city_billing_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.country_billing_address)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.region_billing_address)}</span>
                        </TableCell>
                        {/* Division - show division_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.division_relation?.division_name || formatValue(customer.division)}
                          </span>
                        </TableCell>
                        {/* Distribution Channel - show distr_channel_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.distribution_channel_relation?.distr_channel_name || formatValue(customer.distribution_channel)}
                          </span>
                        </TableCell>
                        {/* Customer Group - show customer_group_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.customer_group_relation?.customer_group_name || formatValue(customer.customer_group)}
                          </span>
                        </TableCell>
                        {/* Sales Office - show sales_office_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.sales_office_relation?.sales_office_name || formatValue(customer.sales_office)}
                          </span>
                        </TableCell>
                        {/* Sales Group - show sales_group_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.sales_group_relation?.sales_group_name || formatValue(customer.sales_group)}
                          </span>
                        </TableCell>
                        {/* Sales Agent - show full name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.sales_agent_relation ? 
                              `${customer.sales_agent_relation.sales_agent_f_name} ${customer.sales_agent_relation.sales_agent_l_name}` : 
                              formatValue(customer.sales_agent)
                            }
                          </span>
                        </TableCell>
                        {/* Price Group - show price_group_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.price_group_relation?.price_group_name || formatValue(customer.price_group)}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.trade_discount)}</span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.discount)}</span>
                        </TableCell>
                        {/* File: Trade Discount Agreement */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.signed_trade_discount_agreement_doc_id)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.trade_asset_request)}</span>
                        </TableCell>
                        {/* File: Trade Asset Agreement */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.trade_asset_agreement_doc_id)}
                        </TableCell>
                        {/* Customer Type - show customer_type_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.customer_type_relation?.customer_type_name || formatValue(customer.customer_type)}
                          </span>
                        </TableCell>
                        {/* Mode of Payment - show mode_of_payment_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.mode_of_payment_relation?.mode_of_payment_name || formatValue(customer.mode_of_payment)}
                          </span>
                        </TableCell>
                        {/* Requested Payment Terms - show requested_payment_terms_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.requested_payment_term_relation?.requested_payment_terms_name || formatValue(customer.requested_payment_terms)}
                          </span>
                        </TableCell>
                        {/* Requested Credit Line - show requested_credit_line_name from joined table */}
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {customer.requested_credit_line_relation?.requested_credit_line_name || formatValue(customer.requested_credit_line)}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.credit_line)}</span>
                        </TableCell>
                        {/* File: Credit Recommendation Form */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.customer_credit_recommendation_form_doc_id)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className={`text-sm transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>
                            {formatValue(customer.other_payment_terms)}
                          </span>
                        </TableCell>
                        {/* File: BIR 2303 or TIN ID */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.certificate_of_registration_bir_form_2303_or_tin_id_doc_id)}
                        </TableCell>
                        {/* File: BIR 2303 */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.certificate_of_registration_bir_form_2303_doc_id)}
                        </TableCell>
                        {/* File: Two Valid IDs */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.two_valid_ids_doc_id)}
                        </TableCell>
                        {/* File: Proof of Location */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.proof_of_location_of_business_office_and_delivery_doc_id)}
                        </TableCell>
                        {/* File: Signed PAW */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.signed_paw_doc_id)}
                        </TableCell>
                        {/* File: Written Endorsement */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.written_endorsement_doc_id)}
                        </TableCell>
                        {/* File: Articles of Partnership/Incorporation */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.articles_of_partnership_or_incorporation_doc_id)}
                        </TableCell>
                        {/* File: Business Permit */}
                        <TableCell className="whitespace-nowrap align-top">
                          {renderFileCell(customer.business_permit_doc_id)}
                        </TableCell>
                        {/* Doc Ref Child */}
                        <TableCell className="whitespace-nowrap align-top">
                          <span className={`transition-colors duration-200 truncate block ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.doc_ref_id_child)}</span>
                        </TableCell>
                      </>
                    )}

                    {/* TIN (for standard view) */}
                    {viewMode === 'standard' && (
                      <TableCell className="align-top">
                        <span className={`font-medium tabular-nums tracking-wider ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>
                          {formatTIN(customer.tin)}
                        </span>
                      </TableCell>
                    )}

                    {/* Status */}
                    <TableCell className="align-top">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                        customer.status_relation ? 
                          `${getStatusStyling(customer.status_relation.status_name).bg} ${getStatusStyling(customer.status_relation.status_name).text} border ${getStatusStyling(customer.status_relation.status_name).border}` :
                          'bg-gray-100 text-gray-800 border border-gray-200'
                      }`}>
                        <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
                          customer.status_relation ? 
                            getStatusStyling(customer.status_relation.status_name).dot :
                            'bg-gray-500'
                        }`}></div>
                        {customer.status_relation ? customer.status_relation.status_name : 'NEW'}
                      </span>
                    </TableCell>

                    {/* Date Created */}
                    <TableCell className={`text-sm transition-colors duration-200 align-top ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {formatDate(customer.created_at)}
                    </TableCell>

                    {/* Created By (comprehensive view only) */}
                    {viewMode === 'comprehensive' && (
                      <TableCell className="align-top">
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.created_by)}</span>
                      </TableCell>
                    )}

                    {/* Rejected By (standard view, rejected tab only) */}
                    {activeTab === 4 && viewMode === 'standard' && (
                      <TableCell className="align-top">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-red-600 text-sm font-medium">
                              {customer.rejected_by ? customer.rejected_by.charAt(0).toUpperCase() : 'R'}
                            </span>
                          </div>
                          <div>
                            <p className={`font-medium transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                            }`}>
                              {formatValue(customer.rejected_by)}
                            </p>
                            <p className={`text-xs transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                            }`}>
                              {formatDate(customer.rejected_at)}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                    )}

                    {/* Actions */}
                    <TableCell className="align-top">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => router.visit(`/customers/${customer.doc_id}`)}
                        className={`h-8 w-8 p-0 rounded-lg transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'hover:bg-slate-700 text-slate-300 hover:text-slate-100' 
                            : 'hover:bg-slate-100 text-slate-600 hover:text-slate-800'
                        }`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Empty State */}
        {rows.length === 0 && (
          <div className="text-center py-16">
            <div className="mx-auto h-24 w-24 bg-slate-200 rounded-full flex items-center justify-center mb-6">
              <Building2 className="h-12 w-12 text-slate-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 mb-2">
              No customers found
            </h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              {searchTerm 
                ? `No customers match your search for "${searchTerm}".`
                : `No customers with ${statusTabs.find(tab => tab.key === activeTab)?.label.toLowerCase()} status found.`
              }
            </p>
            {searchTerm && (
              <Button 
                onClick={() => setSearchTerm('')}
                className={`gap-2 shadow-lg transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                    : 'bg-slate-600 hover:bg-slate-500 text-white'
                }`}
              >
                Clear Search
              </Button>
            )}
          </div>
        )}

        {/* Forms */}
        <NewPartyForm
          isOpen={showNewPartyForm}
          onClose={() => setShowNewPartyForm(false)}
          onSubmit={handleCreateParty}
          customers={customers}
        />

        {/* File View Modal */}
        <Dialog open={fileModalOpen} onOpenChange={setFileModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {viewingFile?.name || 'Document Viewer'}
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 min-h-0 overflow-hidden mt-4">
              {viewingFile && (
                <iframe
                  src={`/api/customer-documents/${viewingFile.id}/view`}
                  className="w-full h-full min-h-[500px] border rounded"
                  title={viewingFile.name}
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}
