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
  DollarSign,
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


export default function OrderSlip({ auth, orderSlips, pagination }) {
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState('createdAt')
  const [sortDirection, setSortDirection] = useState('desc')
  const orders = orderSlips || []

  // Normalize status based on status_id (6 -> APPROVED, etc.)
  const normalizedOrders = useMemo(() => {
    const mapStatus = (statusId, fallbackStatus) => {
      const idNum = Number(statusId)
      const fbNum = Number(fallbackStatus)
      const hasNumericFallback = !Number.isNaN(fbNum)

      switch (idNum) {
        case 1: return 'NEW'
        case 2: return 'APPROVED' // treat ONGOING as APPROVED
        case 3: return 'APPROVED'
        case 4: return 'REJECTED'
        case 5: return 'CANCELLED'
        default: {
          if (hasNumericFallback) {
            if (fbNum === 1) return 'NEW'
            if (fbNum === 2) return 'APPROVED'
            if (fbNum === 3) return 'APPROVED'
            if (fbNum === 4) return 'REJECTED'
            if (fbNum === 5) return 'CANCELLED'
          }
          const fb = (fallbackStatus && String(fallbackStatus).toUpperCase()) || 'NEW'
          if (fb === 'IN PROGRESS' || fb === 'PENDING' || fb === 'ONGOING') return 'APPROVED'
          return fb
        }
      }
    }

    return orders.map(order => ({
      ...order,
      status: mapStatus(order.status_id, order.status)
    }))
  }, [orders])

  // Dynamically generate status tabs from actual data
  const statusTabs = useMemo(() => {
    const baseTabs = [{ key: 'all', label: 'All', count: 0 }]
    
    // Always include these standard status tabs (tbl_customer_status mapping)
    const standardTabs = [
      { key: 'NEW', label: 'NEW', count: 0 },
      { key: 'APPROVED', label: 'APPROVED', count: 0 },
      { key: 'REJECTED', label: 'REJECTED', count: 0 },
      { key: 'CANCELLED', label: 'CANCELLED', count: 0 }
    ]
    
    if (!normalizedOrders || normalizedOrders.length === 0) {
      return [...baseTabs, ...standardTabs]
    }
    
    // Get unique statuses from orders
    const uniqueStatuses = [...new Set(
      normalizedOrders
        .map(order => order.status || 'Pending')
    )]
    
    // Create tabs for statuses found in data, but ensure APPROVED and REJECTED are always included
    const statusTabsFromData = uniqueStatuses
      .filter(status => status && status !== 'all')
      .map(status => ({
        key: status,
        label: status,
        count: 0
      }))
    
    // Merge standard tabs with data tabs, avoiding duplicates
    const allStatusKeys = new Set([
      ...standardTabs.map(t => t.key),
      ...statusTabsFromData.map(t => t.key)
    ])
    
    // Create final tabs list: base + standard tabs (ensuring APPROVED and REJECTED are included) + any additional from data
    const finalTabs = [...baseTabs]
    
    // Add standard tabs first
    standardTabs.forEach(tab => {
      if (allStatusKeys.has(tab.key)) {
        finalTabs.push(tab)
      }
    })
    
    // Add any additional statuses from data that aren't in standard tabs
    statusTabsFromData.forEach(tab => {
      if (!standardTabs.find(st => st.key === tab.key)) {
        finalTabs.push(tab)
      }
    })
    
    return finalTabs
  }, [orders])

  // Calculate counts for each status
  const tabCounts = useMemo(() => {
    if (!normalizedOrders) return {}
    
    const counts = {}
    normalizedOrders.forEach(order => {
      const status = order.status || 'Pending'
      counts[status] = (counts[status] || 0) + 1
    })
    
    counts['all'] = normalizedOrders.length
    return counts
  }, [normalizedOrders])

  // Filter and search orders
  const filteredOrders = useMemo(() => {
    if (!normalizedOrders) return []
    
    let filtered = normalizedOrders

    // Filter by status
    if (activeTab !== 'all') {
      filtered = filtered.filter(order => {
        const status = order.status || 'Pending'
        return status === activeTab
      })
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(order => 
        order.seriesNumber?.toLowerCase().includes(searchLower) ||
        order.branch?.toLowerCase().includes(searchLower) ||
        order.vendorCode?.toLowerCase().includes(searchLower) ||
        order.vendorName?.toLowerCase().includes(searchLower) ||
        order.preparedBy?.toLowerCase().includes(searchLower) ||
        order.id?.toString().includes(searchLower)
      )
    }

    // Sort
    filtered.sort((a, b) => {
      // Map sortField to actual field names
      const fieldMap = {
        'seriesNumber': 'seriesNumber',
        'branch': 'branch',
        'vendorCode': 'vendorCode',
        'vendorName': 'vendorName',
        'requestor': 'preparedBy',
        'datePrepared': 'datePrepared',
        'itemsCount': 'itemsCount',
        'status': 'status',
        'createdAt': 'createdAt',
        'created_at': 'createdAt'
      }
      
      const actualField = fieldMap[sortField] || sortField
      let aVal = a[actualField]
      let bVal = b[actualField]
      
      if (aVal === null || aVal === undefined) aVal = ''
      if (bVal === null || bVal === undefined) bVal = ''
      
      // Handle date sorting
      if (actualField === 'datePrepared' || actualField === 'createdAt') {
        aVal = aVal ? new Date(aVal).getTime() : 0
        bVal = bVal ? new Date(bVal).getTime() : 0
      }
      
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
  const formatDate = (v) => {
    if (!v) return '—'
    const d = new Date(v)
    if (isNaN(d.getTime())) return '—'
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const yyyy = d.getFullYear()
    return `${mm}/${dd}/${yyyy}`
  }
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '—'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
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
    const statusUpper = String(status || '').toUpperCase()
    const statusConfig = {
      'NEW': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500'
      },
      'PENDING': {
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
      },
    }
    
    return statusConfig[statusUpper] || statusConfig['NEW']
  }

  const exportToCSV = () => {
    const headers = [
      'Series #',
      'Branch',
      'Vendor Code',
      'Vendor Name',
      'Requestor',
      'Date Prepared',
      'Items Count',
      'Status',
      'Prepared By',
      'Checked By',
      'Approved By',
      'Date Created'
    ]
    
    const csvContent = [
      headers.join(','),
      ...filteredOrders.map(order => [
        order.seriesNumber || '',
        order.branch || '',
        order.vendorCode || '',
        order.vendorName || '',
        order.preparedBy || '',
        order.datePrepared || '',
        order.itemsCount || 0,
        order.status || 'Pending',
        order.preparedBy || '',
        order.checkedBy || '',
        order.approvedBy || '',
        order.createdAt || ''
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
    { key: 'seriesNumber', label: 'Series #', sortable: true },
    { key: 'branch', label: 'Branch', sortable: true },
    { key: 'vendorCode', label: 'Vendor Code', sortable: true },
    { key: 'vendorName', label: 'Vendor Name', sortable: true },
    { key: 'requestor', label: 'Requestor', sortable: true },
    { key: 'datePrepared', label: 'Date Prepared', sortable: true },
    { key: 'itemsCount', label: 'Items', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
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
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Order Slip Approvals</h1>
              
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
                  placeholder="Search by series #, branch, vendor code, vendor name, requestor..."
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
            <h3 className={`text-lg font-semibold transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            }`}>
              Stock Order Slip Directory
            </h3>
            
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
                  }`}>
                    <div className="flex items-center gap-2">
                      <span>View</span>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} className={`transition-colors ${
                    theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                  }`}>
                    {/* Series Number */}
                    <TableCell className="font-medium whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(order.seriesNumber)}</span>
                      </div>
                    </TableCell>

                    {/* Branch */}
                    <TableCell className="whitespace-nowrap">
                      <span className={`font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(order.branch)}</span>
                    </TableCell>

                    {/* Vendor Code */}
                    <TableCell className="whitespace-nowrap">
                      <span className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(order.vendorCode)}</span>
                    </TableCell>

                    {/* Vendor Name */}
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-slate-700 rounded-lg flex items-center justify-center">
                          <ShoppingCart className="h-5 w-5 text-slate-200" />
                        </div>
                        <div>
                          <p className={`font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatValue(order.vendorName)}</p>
                          <p className={`text-xs transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                          }`}>ID: {formatValue(order.id)}</p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Requestor */}
                    <TableCell className="whitespace-nowrap">
                      <span className={`font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(order.preparedBy)}</span>
                    </TableCell>

                    {/* Date Prepared */}
                    <TableCell className={`text-sm transition-colors duration-200 whitespace-nowrap ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {formatDate(order.datePrepared)}
                    </TableCell>

                    {/* Items Count */}
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <span className="text-sm font-bold text-purple-600">{order.itemsCount || 0}</span>
                        </div>
                        <span className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          {order.itemsCount === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                        getStatusStyling(order.status || 'Pending').bg
                      } ${getStatusStyling(order.status || 'Pending').text} border ${
                        getStatusStyling(order.status || 'Pending').border
                      }`}>
                        <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
                          getStatusStyling(order.status || 'Pending').dot
                        }`}></div>
                        {order.status || 'Pending'}
                      </span>
                    </TableCell>

                    {/* Date Created - removed, using Date Prepared instead */}

                    {/* Actions */}
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          // Use doc_num (which is the full document number)
                          const docNum = order.doc_num || order.seriesNumber || '';
                          router.visit(`/order-slips/approval/${encodeURIComponent(docNum)}`);
                        }}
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
