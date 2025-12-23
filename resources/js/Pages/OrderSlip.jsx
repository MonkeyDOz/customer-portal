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
  ShoppingCart, 
  Calendar,
  Eye,
  FileText,
  Search,
  Filter,
  Download,
  ArrowUpDown
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useMemo } from 'react'
import { router } from '@inertiajs/react'

// Sample data - replace with actual data from your backend
const sampleOrderSlips = [
  {
    id: 1,
    doc_num: "08",
    branch: "SVI AURA PREMIERE",
    vendor_code: "200508",
    vendor_name: "CARMEN'S BEST",
    article_num: "ART-001",
    article_description: "Premium Ice Cream",
    ending_inv_qty: 100.00,
    ending_inv_uom: "pcs",
    sales_order_qty: 50.00,
    sales_order_uom: "pcs",
    status_id: 1,
    status: "Pending",
    date_created: "2024-08-01",
    created_by: 1,
    items: [
      {
        id: 101,
        article_num: "ART-001",
        article_description: "Premium Ice Cream",
        ending_inv_qty: 100.0,
        ending_inv_uom: "pcs",
        sales_order_qty: 50.0,
        sales_order_uom: "pcs"
      }
    ]
  },
  {
    id: 2,
    doc_num: "09",
    branch: "SVI AURA PREMIERE",
    vendor_code: "200509",
    vendor_name: "Ice Cream Vendor",
    article_num: "ART-002",
    article_description: "Chocolate Ice Cream",
    ending_inv_qty: 75.50,
    ending_inv_uom: "pcs",
    sales_order_qty: 30.00,
    sales_order_uom: "pcs",
    status_id: 2,
    status: "Confirmed",
    date_created: "2024-08-02",
    created_by: 2,
    items: [
      {
        id: 102,
        article_num: "ART-002",
        article_description: "Chocolate Ice Cream",
        ending_inv_qty: 75.5,
        ending_inv_uom: "pcs",
        sales_order_qty: 30.0,
        sales_order_uom: "pcs"
      }
    ]
  }
]

export default function OrderSlip({ auth, orderSlips, pagination, statuses = [] }) {
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState('date_created')
  const [sortDirection, setSortDirection] = useState('desc')
  const orders = orderSlips || sampleOrderSlips

  const getStatusDisplay = (order) => {
    if (!order) return 'Pending'
    // Check for status object with status_name from tbl_customer_status
    if (order.status?.status_name) return order.status.status_name
    // Fallback to status.name for backward compatibility
    if (order.status?.name) return order.status.name
    // Fallback to status string
    if (typeof order.status === 'string') return order.status
    // Fallback to status_id
    if (order.status_id !== null && order.status_id !== undefined) {
      return `Status ${order.status_id}`
    }
    return 'Pending'
  }

  // Create status tabs based on tbl_customer_status table
  const statusTabs = useMemo(() => {
    const baseTabs = [{ key: 'all', label: 'All', count: 0 }]

    // If statuses are provided from backend, use them
    if (statuses && statuses.length > 0) {
      const statusTabsFromDB = statuses
        .filter(status => status?.status_name?.toUpperCase() !== 'ONGOING')
        .map(status => ({
          key: status.status_name,
          label: status.status_name,
          count: 0
        }))
      return [...baseTabs, ...statusTabsFromDB]
    }

    // Fallback: If no statuses from backend, use default statuses
    return [
      ...baseTabs,
      { key: 'NEW', label: 'NEW', count: 0 },
      { key: 'APPROVED', label: 'APPROVED', count: 0 },
      { key: 'REJECTED', label: 'REJECTED', count: 0 },
      { key: 'CANCELLED', label: 'CANCELLED', count: 0 }
    ]
  }, [statuses])

  // Calculate counts for each status
  const tabCounts = useMemo(() => {
    if (!orders) return {}
    
    const counts = {}
    orders.forEach(order => {
      // Handle status - could be status object, status name, or status_id
      const status = getStatusDisplay(order)
      counts[status] = (counts[status] || 0) + 1
    })
    
    counts['all'] = orders.length
    
    // Initialize counts for all status tabs (even if 0)
    statusTabs.forEach(tab => {
      if (!counts[tab.key]) {
        counts[tab.key] = 0
      }
    })
    
    return counts
  }, [orders, statusTabs])

  // Helpers for friendly display (defined before useMemo that uses them)
  const formatCreatedBy = (order) => {
    // First check if there's a created_by_user object with user information
    if (order?.created_by_user) {
      const user = order.created_by_user
      const fullName = `${user.user_firstname || ''} ${user.user_lastname || ''}`.trim()
      if (fullName) return fullName
      return user.display_name || user.username || `User #${user.id || 'N/A'}`
    }
    
    // Fallback to created_by field (for backward compatibility)
    const createdBy = order?.created_by
    if (!createdBy) return '—'
    
    // If it's an object with user information
    if (typeof createdBy === 'object') {
      const fullName = `${createdBy.user_firstname || ''} ${createdBy.user_lastname || ''}`.trim()
      if (fullName) return fullName
      return createdBy.name || 
             createdBy.display_name || 
             createdBy.full_name || 
             createdBy.username ||
             `User #${createdBy.id || 'N/A'}`
    }
    // If it's a string (user name)
    if (typeof createdBy === 'string' && createdBy.trim() !== '') {
      return createdBy
    }
    // If it's just a number (user ID), show it in a friendly way
    if (typeof createdBy === 'number' || (typeof createdBy === 'string' && !isNaN(createdBy))) {
      return `User #${createdBy}`
    }
    return '—'
  }

  // Filter and search orders
  const filteredOrders = useMemo(() => {
    if (!orders) return []
    
    let filtered = orders

    // Filter by status
    if (activeTab !== 'all') {
      filtered = filtered.filter(order => getStatusDisplay(order) === activeTab)
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(order => 
        order.doc_num?.toLowerCase().includes(searchLower) ||
        order.bp_code?.toLowerCase().includes(searchLower) ||
        order.branch?.toLowerCase().includes(searchLower) ||
        order.vendor_code?.toLowerCase().includes(searchLower) ||
        order.vendor_name?.toLowerCase().includes(searchLower) ||
        order.article_num?.toLowerCase().includes(searchLower) ||
        order.article_description?.toLowerCase().includes(searchLower) ||
        order.status_id?.toString().includes(searchLower) ||
        getStatusDisplay(order)?.toLowerCase().includes(searchLower) ||
        order.status?.status_name?.toLowerCase().includes(searchLower) ||
        order.created_by?.toString().includes(searchLower) ||
        formatCreatedBy(order)?.toLowerCase().includes(searchLower) ||
        order.created_by_user?.user_firstname?.toLowerCase().includes(searchLower) ||
        order.created_by_user?.user_lastname?.toLowerCase().includes(searchLower) ||
        order.id?.toString().includes(searchLower)
      )
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField]
      let bVal = b[sortField]
      
      // Handle status sorting by status_name from tbl_customer_status
      if (sortField === 'status') {
        aVal = getStatusDisplay(a)
        bVal = getStatusDisplay(b)
      }
      
      // Handle vendor sorting by concatenated vendor code and name
      if (sortField === 'vendor') {
        aVal = formatVendor(a)
        bVal = formatVendor(b)
      }
      
      if (aVal === null || aVal === undefined) aVal = ''
      if (bVal === null || bVal === undefined) bVal = ''
      
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })

    return filtered
  }, [orders, activeTab, searchTerm, sortField, sortDirection])

  // Helpers for friendly display
  const formatValue = (v) => (v === null || v === undefined || v === '' ? '—' : v)
  const formatNumber = (v) => {
    if (v === null || v === undefined || v === '') return '—'
    const num = parseFloat(v)
    if (isNaN(num)) return '—'
    return num.toFixed(2)
  }
  const formatDate = (v) => {
    if (!v) return '—'
    const d = new Date(v)
    if (isNaN(d.getTime())) return '—'
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const yyyy = d.getFullYear()
    return `${mm}/${dd}/${yyyy}`
  }
  const formatDateTime = (v) => {
    if (!v) return '—'
    const d = new Date(v)
    if (isNaN(d.getTime())) return '—'
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const yyyy = d.getFullYear()
    const hh = String(d.getHours()).padStart(2, '0')
    const min = String(d.getMinutes()).padStart(2, '0')
    return `${mm}/${dd}/${yyyy} ${hh}:${min}`
  }
  const formatDocumentNumber = (docNum) => {
    if (!docNum) return '—'
    return docNum.toString().trim()
  }
  const formatBranch = (branch) => {
    if (!branch) return '—'
    // Capitalize first letter of each word for better readability
    return branch.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ')
  }
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '—'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }
  const formatVendor = (order) => {
    const code = order?.vendor_code
    const name = order?.vendor_name
    if (!code && !name) return '—'
    if (code && name) return `${code} - ${name}`
    return code || name || '—'
  }

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const getStatusStyling = (status) => {
    const normalizedStatus = (status || '').toString().trim().toUpperCase()
    const statusConfig = {
      'PENDING': {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200',
        dot: 'bg-yellow-500'
      },
      'CONFIRMED': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500'
      },
      'SHIPPED': {
        bg: 'bg-purple-100',
        text: 'text-purple-800',
        border: 'border-purple-200',
        dot: 'bg-purple-500'
      },
      'DELIVERED': {
        bg: 'bg-emerald-100',
        text: 'text-emerald-800',
        border: 'border-emerald-200',
        dot: 'bg-emerald-500'
      },
      'CANCELLED': {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        dot: 'bg-red-500'
      },
      'APPROVED': {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200',
        dot: 'bg-green-500'
      },
      'REJECTED': {
        bg: 'bg-rose-100',
        text: 'text-rose-800',
        border: 'border-rose-200',
        dot: 'bg-rose-500'
      },
      'NEW': {
        bg: 'bg-slate-200',
        text: 'text-slate-800',
        border: 'border-slate-300',
        dot: 'bg-slate-500'
      }
    }
    
    return statusConfig[normalizedStatus] || statusConfig['PENDING']
  }

  const exportToCSV = () => {
    const headers = [
      'Document #',
      'BP Code',
      'Customer Name',
      'Vendor',
      'Article Number',
      'Article Description',
      'Ending Inv Qty',
      'Ending Inv UOM',
      'Sales Order Qty',
      'Sales Order UOM',
      'Status',
      'Status ID',
      'Date Created',
      'Created By'
    ]
    
    const csvContent = [
      headers.join(','),
      ...filteredOrders.map(order => [
        order.doc_num || '',
        order.bp_code || '',
        order.branch || '',
        formatVendor(order) || '',
        order.article_num || '',
        order.article_description || '',
        order.ending_inv_qty || 0,
        order.ending_inv_uom || '',
        order.sales_order_qty || 0,
        order.sales_order_uom || '',
        getStatusDisplay(order),
        order.status_id || '',
        order.date_created || '',
        formatCreatedBy(order) || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `stock_order_slips_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Table headers
  const headers = [
    { key: 'doc_num', label: 'Document #', sortable: true },
    { key: 'bp_code', label: 'BP Code', sortable: true },
    { key: 'branch', label: 'Customer Name', sortable: true },
    { key: 'vendor', label: 'Vendor', sortable: true },
    { key: 'status', label: 'Status', sortable: true }, // Sortable by status_name from tbl_customer_status
    { key: 'date_created', label: 'Date Created', sortable: true },
    { key: 'created_by', label: 'Created By', sortable: true },
    { key: 'actions', label: 'View', sortable: false }
  ]

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Order Slip</h1>
              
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
                onClick={() => router.visit('/order-slips/new')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New Stock Order Slip</span>
                <span className="sm:hidden">New Slip</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Total Orders</p>
                <p className="text-3xl font-bold">{pagination?.total || orders?.length || 0}</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Filtered Results</p>
                <p className="text-3xl font-bold">{filteredOrders.length}</p>
              </div>
              <Filter className="h-8 w-8 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Status Tabs + Table */}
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
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
                }`}>
                  Stock Order Slip Directory
                </h3>
                
                {/* Tab Navigation */}
                <div className="flex flex-wrap gap-2 mt-3">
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

              {/* Inline Search */}
              <div className="w-full max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border text-sm transition-colors duration-200 ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-slate-500' 
                        : 'bg-white border-slate-300 text-slate-900 placeholder-slate-500 focus:border-slate-500'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                }`}>
                  {headers.filter(header => header.key !== 'actions').map((header) => (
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
                  <TableHead className={`font-semibold transition-colors duration-200 whitespace-nowrap ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => {
                  // Get status display value
                  const statusDisplay = getStatusDisplay(order)
                  
                  return (
                    <TableRow key={order.id} className={`transition-colors ${
                      theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                    }`}>
                      {/* Document Number */}
                      <TableCell className="font-medium whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                          <span className={`transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatDocumentNumber(order.doc_num)}</span>
                        </div>
                      </TableCell>

                      {/* BP Code */}
                      <TableCell className="whitespace-nowrap">
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(order.bp_code)}</span>
                      </TableCell>

                      {/* Customer Name (Branch) */}
                      <TableCell className="whitespace-nowrap">
                        <span className={`font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatBranch(order.branch)}</span>
                      </TableCell>

                      {/* Vendor */}
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                            theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'
                          }`}>
                            <ShoppingCart className={`h-5 w-5 transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-200' : 'text-slate-600'
                            }`} />
                          </div>
                          <div>
                            <p className={`font-medium transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                            }`}>{formatVendor(order)}</p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          getStatusStyling(statusDisplay).bg
                        } ${getStatusStyling(statusDisplay).text} border ${
                          getStatusStyling(statusDisplay).border
                        }`}>
                          <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
                            getStatusStyling(statusDisplay).dot
                          }`}></div>
                          {statusDisplay}
                        </span>
                      </TableCell>

                      {/* Date Created */}
                      <TableCell className={`text-sm transition-colors duration-200 whitespace-nowrap ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        <div className="flex flex-col">
                          <span>{formatDate(order.date_created)}</span>
                          {order.date_created && (
                            <span className={`text-xs transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                            }`}>
                              {new Date(order.date_created).toLocaleTimeString('en-US', { 
                                hour: '2-digit', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Created By */}
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const createdByDisplay = formatCreatedBy(order)
                            const initial = createdByDisplay && createdByDisplay !== '—' 
                              ? createdByDisplay.charAt(0).toUpperCase() 
                              : '?'
                            return (
                              <>
                                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors duration-200 ${
                                  theme === 'dark' 
                                    ? 'bg-slate-700 text-slate-200' 
                                    : 'bg-slate-200 text-slate-700'
                                }`}>
                                  {initial}
                                </div>
                                <span className={`font-medium transition-colors duration-200 ${
                                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                }`}>
                                  {createdByDisplay}
                                </span>
                              </>
                            )
                          })()}
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => router.visit(`/order-slips/${order.id}`)}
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
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Empty State */}
        {filteredOrders.length === 0 && (
          <div className="text-center py-16">
            <div className="mx-auto h-24 w-24 bg-slate-200 rounded-full flex items-center justify-center mb-6">
              <ShoppingCart className="h-12 w-12 text-slate-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 mb-2">
              No order slips found
            </h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              {searchTerm 
                ? `No order slips match your search for "${searchTerm}".`
                : `No order slips with ${statusTabs.find(tab => tab.key === activeTab)?.label.toLowerCase()} status found.`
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
