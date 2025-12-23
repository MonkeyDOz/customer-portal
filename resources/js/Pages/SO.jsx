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
  Eye,
  FileText,
  Search,
  Download,
  ArrowUpDown
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useMemo } from 'react'
import { router } from '@inertiajs/react'

const sampleSOs = [
  {
    id: 1,
    doc_num: "SO-001",
    customer_code: "CUST-001",
    customer_name: "ABC COMPANY",
    branch: "SVI AURA PREMIERE",
    as_of_date: "2024-08-01",
    payment_terms: "NET 30",
    total_amount: 50000.00,
    status_id: 1,
    status: "Pending",
    date_created: "2024-08-01",
    created_by: 1,
    records_count: 10
  },
  {
    id: 2,
    doc_num: "SO-002",
    customer_code: "CUST-002",
    customer_name: "XYZ CORPORATION",
    branch: "SVI AURA PREMIERE",
    as_of_date: "2024-08-02",
    payment_terms: "NET 45",
    total_amount: 75000.50,
    status_id: 2,
    status: "Confirmed",
    date_created: "2024-08-02",
    created_by: 2,
    records_count: 15
  }
]

export default function SO({ auth, sos, pagination }) {
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState('date_created')
  const [sortDirection, setSortDirection] = useState('desc')
  const orders = sos || sampleSOs

  const normalizeStatus = (status) => {
    const raw = (status || '').toString().trim().toUpperCase()
    if (!raw) return 'PENDING'
    return raw
  }

  const getStatusDisplay = (so) => {
    if (!so) return 'PENDING'
    // First check if we have a string status already mapped from backend
    if (typeof so.status === 'string' && so.status.trim()) {
      return normalizeStatus(so.status)
    }
    // Check for status object
    if (so.status?.status_name) return normalizeStatus(so.status.status_name)
    if (so.status?.name) return normalizeStatus(so.status.name)
    // Map status_id to display names for SO page
    if (so.status_id != null) {
      switch (parseInt(so.status_id)) {
        case 3: return 'APPROVED OS'
        case 4: return 'CONVERTED TO SO'
        case 5: return 'CANCELLED'
        default: return 'PENDING'
      }
    }
    return 'PENDING'
  }

  const statusTabs = useMemo(() => {
    return [
      { key: 'all', label: 'ALL', count: 0 },
      { key: 'APPROVED OS', label: 'APPROVED OS', count: 0 },
      { key: 'CONVERTED TO SO', label: 'CONVERTED TO SO', count: 0 },
      { key: 'CANCELLED', label: 'CANCELLED', count: 0 }
    ]
  }, [])

  const tabCounts = useMemo(() => {
    if (!orders) return {}
    
    const counts = {}
    orders.forEach(so => {
      const status = getStatusDisplay(so)
      counts[status] = (counts[status] || 0) + 1
    })
    
    counts['all'] = orders.length
    
    statusTabs.forEach(tab => {
      if (!counts[tab.key]) {
        counts[tab.key] = 0
      }
    })
    
    return counts
  }, [orders, statusTabs])

  const formatCreatedBy = (so) => {
    if (so?.created_by_user) {
      const user = so.created_by_user
      const fullName = `${user.user_firstname || ''} ${user.user_lastname || ''}`.trim()
      if (fullName) return fullName
      return user.display_name || user.username || `User #${user.id || 'N/A'}`
    }
    
    const createdBy = so?.created_by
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

  const filteredOrders = useMemo(() => {
    if (!orders) return []
    
    let filtered = orders

    if (activeTab !== 'all') {
      filtered = filtered.filter(so => getStatusDisplay(so) === activeTab)
    }

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(so => 
        so.doc_num?.toLowerCase().includes(searchLower) ||
        so.customer_code?.toLowerCase().includes(searchLower) ||
        so.customer_name?.toLowerCase().includes(searchLower) ||
        so.branch?.toLowerCase().includes(searchLower) ||
        so.status_id?.toString().includes(searchLower) ||
        getStatusDisplay(so)?.toLowerCase().includes(searchLower) ||
        so.status?.status_name?.toLowerCase().includes(searchLower) ||
        so.created_by?.toString().includes(searchLower) ||
        formatCreatedBy(so)?.toLowerCase().includes(searchLower) ||
        so.created_by_user?.user_firstname?.toLowerCase().includes(searchLower) ||
        so.created_by_user?.user_lastname?.toLowerCase().includes(searchLower) ||
        so.id?.toString().includes(searchLower)
      )
    }

    filtered.sort((a, b) => {
      let aVal = a[sortField]
      let bVal = b[sortField]
      
      if (sortField === 'status') {
        aVal = getStatusDisplay(a)
        bVal = getStatusDisplay(b)
      }
      
      if (aVal == null) aVal = ''
      if (bVal == null) bVal = ''
      
      return sortDirection === 'asc' 
        ? (aVal > bVal ? 1 : -1)
        : (aVal < bVal ? 1 : -1)
    })

    return filtered
  }, [orders, activeTab, searchTerm, sortField, sortDirection])

  const formatValue = (v) => (v == null || v === '' ? '—' : v)
  const formatDate = (v) => {
    if (!v) return '—'
    const d = new Date(v)
    if (isNaN(d.getTime())) return '—'
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const yyyy = d.getFullYear()
    return `${mm}/${dd}/${yyyy}`
  }
  const formatDocumentNumber = (docNum) => {
    if (!docNum) return '—'
    return docNum.toString().trim()
  }
  const formatBranch = (branch) => {
    if (!branch) return '—'
    return branch.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ')
  }
  const formatCurrency = (amount) => {
    if (amount == null) return '—'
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
      'APPROVED OS': {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200',
        dot: 'bg-green-500'
      },
      'CONVERTED TO SO': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500'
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
      'As Of Date',
      'Records Count',
      'Status',
      'Status ID',
      'Date Created',
      'Created By'
    ]
    
    const csvContent = [
      headers.join(','),
      ...filteredOrders.map(so => [
        so.doc_num || '',
        so.customer_code || '',
        so.customer_name || '',
        so.as_of_date || '',
        so.records_count || 0,
        getStatusDisplay(so),
        so.status_id || '',
        so.date_created || '',
        formatCreatedBy(so) || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sales_orders_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const headers = [
    { key: 'doc_num', label: 'Document #', sortable: true },
    { key: 'bp_code', label: 'BP Code', sortable: true },
    { key: 'customer_name', label: 'Customer Name', sortable: true },
    { key: 'as_of_date', label: 'As Of Date', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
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
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">SO</h1>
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
                onClick={() => router.visit('/SO/new')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New Sales Order</span>
                <span className="sm:hidden">New SO</span>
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
                  Sales Order Directory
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
                {filteredOrders.map((so) => {
                  const statusDisplay = getStatusDisplay(so)
                  
                  return (
                    <TableRow key={so.id} className={`transition-colors ${
                      theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                    }`}>
                      <TableCell className="font-medium whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                          <span className={`transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                          }`}>{formatDocumentNumber(so.doc_num)}</span>
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(so.customer_code)}</span>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <span className={`font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{formatValue(so.customer_name)}</span>
                      </TableCell>

                      <TableCell className={`text-sm transition-colors duration-200 whitespace-nowrap ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        {formatDate(so.as_of_date)}
                      </TableCell>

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

                      <TableCell className={`text-sm transition-colors duration-200 whitespace-nowrap ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        <div className="flex flex-col">
                          <span>{formatDate(so.date_created)}</span>
                          {so.date_created && (
                            <span className={`text-xs transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                            }`}>
                              {new Date(so.date_created).toLocaleTimeString('en-US', { 
                                hour: '2-digit', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const createdByDisplay = formatCreatedBy(so)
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

                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => router.visit(`/SO/view/${so.id}`)}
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
              <FileText className="h-12 w-12 text-slate-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 mb-2">
              No sales orders found
            </h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              {searchTerm 
                ? `No sales orders match your search for "${searchTerm}".`
                : `No sales orders with ${statusTabs.find(tab => tab.key === activeTab)?.label.toLowerCase()} status found.`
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

