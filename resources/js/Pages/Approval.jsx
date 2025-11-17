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
  Users
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useMemo } from 'react'
import { router, Link } from '@inertiajs/react'
import NewPartyForm from '@/Components/NewPartyForm'

// Sample data - replace with actual data from your backend
const sampleCustomers = [
  {
    id: 1,
    customerCode: "CUST001",
    companyName: "Acme Corporation",
    contactPerson: "John Smith",
    email: "john.smith@acme.com",
    phone: "+1 (555) 123-4567",
    address: "123 Business St, New York, NY 10001",
    status: "Active",
    shipToParties: 3,
    createdAt: "2024-01-15"
  },
  {
    id: 2,
    customerCode: "CUST002", 
    companyName: "Tech Solutions Inc",
    contactPerson: "Sarah Johnson",
    email: "sarah.j@techsolutions.com",
    phone: "+1 (555) 987-6543",
    address: "456 Innovation Ave, San Francisco, CA 94105",
    status: "Active",
    shipToParties: 2,
    createdAt: "2024-01-20"
  },
  {
    id: 3,
    customerCode: "CUST003",
    companyName: "Global Enterprises",
    contactPerson: "Michael Brown",
    email: "m.brown@globalent.com",
    phone: "+1 (555) 456-7890",
    address: "789 Corporate Blvd, Chicago, IL 60601",
    status: "Inactive",
    shipToParties: 1,
    createdAt: "2024-01-25"
  }
]

export default function Customers({ auth, customers, pagination }) {
  const { theme } = useTheme()
  const [showNewPartyForm, setShowNewPartyForm] = useState(false)
  const [activeTab, setActiveTab] = useState('pending') // Use workflow_status: 'pending', 'approved', 'rejected'

  // Define status tabs with their corresponding workflow statuses
  const statusTabs = [
    { key: 'pending', label: 'Pending', count: 0 },
    { key: 'approved', label: 'Approved', count: 0 },
    { key: 'rejected', label: 'Rejected', count: 0 },
    { key: 'bp_codes', label: 'BP Codes', count: 0 }
  ]

  // Calculate counts for each status
  const tabCounts = useMemo(() => {
    if (!customers) return {}
    
    const counts = {}
    customers.forEach(customer => {
      // Use workflow_status if available, otherwise fall back to status_id
      const workflowStatus = customer.workflow_status || (customer.status_id === 1 ? 'pending' : customer.status_id === 3 ? 'approved' : customer.status_id === 4 ? 'rejected' : 'pending')
      counts[workflowStatus] = (counts[workflowStatus] || 0) + 1
    })
    
    // Count BP Codes (customers with bp_code populated)
    counts['bp_codes'] = customers.filter(customer => customer.bp_code).length
    
    return counts
  }, [customers])

  // Filter customers based on active tab (workflow_status)
  const filteredCustomers = useMemo(() => {
    if (!customers) return []
    
    // Filter BP Codes (customers with bp_code populated)
    if (activeTab === 'bp_codes') {
      return customers.filter(customer => customer.bp_code)
    }
    
    return customers.filter(customer => {
      // Use workflow_status if available, otherwise fall back to status_id
      const workflowStatus = customer.workflow_status || (customer.status_id === 1 ? 'pending' : customer.status_id === 3 ? 'approved' : customer.status_id === 4 ? 'rejected' : 'pending')
      return workflowStatus === activeTab
    })
  }, [customers, activeTab])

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
      return isNaN(d.getTime()) ? '—' : d.toLocaleDateString()
    }
    const formatTIN = (v) => {
      if (v === null || v === undefined || v === '') return '—'
      const digits = String(v).replace(/\D/g, '')
      if (!digits) return '—'
      const groups = digits.length <= 9 ? [3,3,3] : (digits.length <= 12 ? [3,3,3,3] : [3,3,3,3,3])
      let i = 0, parts = []
      for (const size of groups) {
        if (i >= digits.length) break
        parts.push(digits.slice(i, i + size))
        i += size
      }
      return parts.join('-')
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

  const rows = useMemo(() => Array.isArray(filteredCustomers) ? filteredCustomers : [], [filteredCustomers])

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

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Approval List</h1>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 mt-4">
                {/* <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-xs sm:text-sm font-medium text-slate-300">3 Active Customers</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-slate-400 rounded-full"></div>
                  <span className="text-xs sm:text-sm font-medium text-slate-300">6 Ship-to Parties</span>
                </div> */}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              {/* <Button 
                onClick={() => router.visit('/customers/new')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Customer</span>
                <span className="sm:hidden">New Customer</span>
              </Button> */}
              {/* <Button 
                onClick={() => setShowNewPartyForm(true)}
                variant="outline" 
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                    : 'bg-slate-600 hover:bg-slate-500 text-slate-100 border-slate-500'
                }`}
              >
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">New Ship-to Party</span>
                <span className="sm:hidden">New Party</span>
              </Button> */}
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
          {/* <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Active Customers</p>
                <p className="text-3xl font-bold">2</p>
              </div>
              <Building2 className="h-8 w-8 text-slate-400" />
            </div>
          </div> */}
          {/* <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Ship-to Parties</p>
                <p className="text-3xl font-bold">6</p>
              </div>
              <MapPin className="h-8 w-8 text-slate-400" />
            </div>
          </div> */}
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
            }`}>Customer Directory</h3>
            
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
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Doc ID</TableHead>
                  {activeTab === 'bp_codes' && (
                    <TableHead className={`font-semibold transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>BP Code</TableHead>
                  )}
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Company</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Invoice Name</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>TIN</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Status</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Date Created</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Created By</TableHead>
                  <TableHead className={`w-[50px] font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((customer, index) => (
                  <TableRow key={customer.id} className={`transition-colors ${
                    theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                  }`}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.doc_id)}</span>
                      </div>
                    </TableCell>
                    {activeTab === 'bp_codes' && (
                      <TableCell>
                        <span className={`font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.bp_code)}</span>
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-slate-700 rounded-lg flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-slate-200" />
                        </div>
                        <div>
                          <p className={`font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(customer.company)}</p>
                          <p className={`text-xs transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                          }`}>ID: {formatValue(customer.id)}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className={`font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(customer.invoice_name)}</p>
                        <p className={`text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                        }`}>Invoice Name</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`font-medium tabular-nums tracking-wider ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatTIN(customer.tin)}
                      </span>
                    </TableCell>
                    <TableCell>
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
                    <TableCell className={`text-sm transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {formatDate(customer.created_at)}
                    </TableCell>
                    <TableCell className={`text-sm transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                    }`}>
                      {formatValue(customer.created_by)}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => router.visit(`/approval/${customer.doc_id}`)}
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

        {/* Empty State (when no customers for selected status) */}
        {rows.length === 0 && (
          <div className="text-center py-16">
            <div className="mx-auto h-24 w-24 bg-slate-200 rounded-full flex items-center justify-center mb-6">
              <Building2 className="h-12 w-12 text-slate-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 mb-2">
              {activeTab === 'pending'
                ? 'No pending customer to approve.'
                : `No ${statusTabs.find(tab => tab.key === activeTab)?.label.toLowerCase()} customers found`
              }
            </h3>
          </div>
        )}

        {/* Forms */}
        <NewPartyForm
          isOpen={showNewPartyForm}
          onClose={() => setShowNewPartyForm(false)}
          onSubmit={handleCreateParty}
          customers={customers}
        />
      </div>
    </Layout>
  )
}
