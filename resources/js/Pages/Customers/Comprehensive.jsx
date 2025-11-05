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
  ArrowLeft,
  Download,
  Filter
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useMemo } from 'react'
import { router, Link } from '@inertiajs/react'

export default function ComprehensiveCustomers({ auth, customers, pagination }) {
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('all') // default to All
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState('created_at')
  const [sortDirection, setSortDirection] = useState('desc')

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
    
    return counts
  }, [customers])

  // Filter and search customers
  const filteredCustomers = useMemo(() => {
    if (!customers) return []
    
    let filtered = customers

    // Filter by status
    if (activeTab !== 'all') {
      filtered = filtered.filter(customer => {
        const statusId = customer.status_id || 1
        return statusId === activeTab
      })
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(customer => 
        customer.company?.toLowerCase().includes(searchLower) ||
        customer.invoice_name?.toLowerCase().includes(searchLower) ||
        customer.tin?.toLowerCase().includes(searchLower) ||
        customer.contact_person_pd?.toLowerCase().includes(searchLower) ||
        customer.email_address_pd?.toLowerCase().includes(searchLower)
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

  // Helpers for friendly display
  const formatValue = (v) => (v === null || v === undefined || v === '' ? '—' : v)
  const formatDate = (v) => {
    if (!v) return '—'
    const d = new Date(v)
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString()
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
    const headers = [
      'Doc ID', 'Company', 'Invoice Name', 'Business Style', 'TIN', 'Opening Hours', 'Delivery Day',
      'Contact Person (PD)', 'Mobile (PD)', 'Email (PD)', 'Contact Person (AD)', 'Mobile (AD)', 'Email (AD)',
      'Shipping Address', 'Billing Address', 'Division', 'Distribution Channel', 'Customer Group',
      'Sales Office', 'Sales Group', 'Sales Agent', 'Price Group', 'Trade Discount', 'Discount',
      'Trade Asset Request', 'Customer Type', 'Mode of Payment', 'Requested Payment Terms',
      'Requested Credit Line', 'Credit Line', 'Other Payment Terms', 'Status', 'Date Created', 'Created By'
    ]
    
    const csvContent = [
      headers.join(','),
      ...filteredCustomers.map(customer => [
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
        customer.sales_agent_relation ? 
          `${customer.sales_agent_relation.sales_agent_f_name} ${customer.sales_agent_relation.sales_agent_l_name}` : 
          formatValue(customer.sales_agent),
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
      ].map(field => `"${field}"`).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `customers_comprehensive_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  onClick={() => router.visit('/customers')}
                  className={`gap-2 transition-colors duration-200 ${
                    theme === 'dark' 
                      ? 'text-slate-300 hover:text-white hover:bg-slate-700' 
                      : 'text-slate-200 hover:text-white hover:bg-slate-500'
                  }`}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Customers
                </Button>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Comprehensive Customer Data</h1>
              <p className="text-slate-300">Complete database view with all customer information</p>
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
                Export CSV
              </Button>
              <Button 
                onClick={() => router.visit('/customers/new')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                Add Customer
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
                <p className="text-slate-300 text-sm font-medium">Total Records</p>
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
              <input
                type="text"
                placeholder="Search by company, invoice name, TIN, contact person, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-slate-500' 
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-500 focus:border-slate-500'
                }`}
              />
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
            <h3 className={`text-lg font-semibold transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            }`}>Comprehensive Customer Directory</h3>
            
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

          {/* Comprehensive Customers Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                }`}>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 ${
                    theme === 'dark' ? 'text-slate-200 hover:bg-slate-600' : 'text-slate-800'
                  }`} onClick={() => handleSort('doc_id')}>
                    Doc ID {sortField === 'doc_id' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 ${
                    theme === 'dark' ? 'text-slate-200 hover:bg-slate-600' : 'text-slate-800'
                  }`} onClick={() => handleSort('company')}>
                    Company {sortField === 'company' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 ${
                    theme === 'dark' ? 'text-slate-200 hover:bg-slate-600' : 'text-slate-800'
                  }`} onClick={() => handleSort('invoice_name')}>
                    Invoice Name {sortField === 'invoice_name' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 ${
                    theme === 'dark' ? 'text-slate-200 hover:bg-slate-600' : 'text-slate-800'
                  }`} onClick={() => handleSort('business_style')}>
                    Business Style {sortField === 'business_style' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 ${
                    theme === 'dark' ? 'text-slate-200 hover:bg-slate-600' : 'text-slate-800'
                  }`} onClick={() => handleSort('tin')}>
                    TIN {sortField === 'tin' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Opening Hours</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Delivery Day</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Contact Person (PD)</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Mobile (PD)</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Email (PD)</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Contact Person (AD)</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Mobile (AD)</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Email (AD)</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Shipping Address</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Billing Address</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Division</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Distribution Channel</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Customer Group</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Sales Office</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Sales Group</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Sales Agent</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Price Group</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Trade Discount</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Discount</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Trade Asset Request</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Customer Type</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Mode of Payment</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Requested Payment Terms</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Requested Credit Line</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Credit Line</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Other Payment Terms</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Status</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 ${
                    theme === 'dark' ? 'text-slate-200 hover:bg-slate-600' : 'text-slate-800'
                  }`} onClick={() => handleSort('created_at')}>
                    Date Created {sortField === 'created_at' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Created By</TableHead>
                  <TableHead className={`w-[50px] font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer, index) => (
                  <TableRow key={customer.id} className={`transition-colors ${
                    theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                  }`}>
                    <TableCell className="font-medium whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.doc_id)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-slate-700 rounded-lg flex items-center justify-center">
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
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.invoice_name)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.business_style)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`font-medium tabular-nums tracking-wider truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatTIN(customer.tin)}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.opening_hours)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.delivery_day)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.contact_person_pd)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.mobile_number_pd)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.email_address_pd)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.contact_person_ad)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.mobile_number_ad)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.email_address_ad)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`text-sm transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {buildAddress(customer)}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`text-sm transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {buildBillingAddress(customer)}
                      </span>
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
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.trade_asset_request)}</span>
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
                    <TableCell className="whitespace-nowrap">
                      <span className={`text-sm transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatValue(customer.other_payment_terms)}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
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
                    <TableCell className={`text-sm transition-colors duration-200 whitespace-nowrap ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {formatDate(customer.created_at)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 truncate block ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(customer.created_by)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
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
        {filteredCustomers.length === 0 && (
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
      </div>
    </Layout>
  )
}
