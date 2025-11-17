import ViewOrderSlipDetailsApprover from '@/Components/ViewOrderSlipDetailsApprover'

export default function View({ auth, orderSlip }) {
	return <ViewOrderSlipDetailsApprover orderSlip={orderSlip} />
}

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
  ShoppingCart,
  Calendar,
  DollarSign,
  ArrowLeft,
  Edit,
  Printer,
  Download,
  FileText,
  User,
  Package
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { router } from '@inertiajs/react'

export default function ViewOrderSlip({ auth, orderSlip }) {
  const { theme } = useTheme()

  // Sample data if orderSlip is not provided
  const order = orderSlip || {
    id: 1,
    orderNumber: "ORD-001",
    customerName: "Acme Corporation",
    customerId: 1,
    orderDate: "2024-01-15",
    totalAmount: 15000.00,
    status: "Pending",
    itemsCount: 5,
    notes: "Please handle with care",
    items: [
      { id: 1, productName: "Product A", quantity: 2, unitPrice: 5000, total: 10000 },
      { id: 2, productName: "Product B", quantity: 3, unitPrice: 1666.67, total: 5000 }
    ],
    createdAt: "2024-01-15"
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

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '—'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getStatusStyling = (status) => {
    const statusConfig = {
      'Pending': {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200',
        dot: 'bg-yellow-500'
      },
      'Confirmed': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500'
      },
      'Shipped': {
        bg: 'bg-purple-100',
        text: 'text-purple-800',
        border: 'border-purple-200',
        dot: 'bg-purple-500'
      },
      'Delivered': {
        bg: 'bg-emerald-100',
        text: 'text-emerald-800',
        border: 'border-emerald-200',
        dot: 'bg-emerald-500'
      },
      'Cancelled': {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        dot: 'bg-red-500'
      }
    }
    
    return statusConfig[status] || statusConfig['Pending']
  }

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.visit('/order-slips')}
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
                  Order Slip #{order.orderNumber}
                </h1>
                <p className="text-slate-300 text-sm sm:text-base lg:text-lg mt-2">
                  View order slip details and information
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                variant="outline"
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button
                onClick={() => router.visit(`/order-slips/${order.id}/edit`)}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600' 
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </div>
          </div>
        </div>

        {/* Order Information Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Total Amount</p>
                <p className="text-3xl font-bold">{formatCurrency(order.totalAmount)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Status</p>
                <p className="text-2xl font-bold">{order.status || 'Pending'}</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Items</p>
                <p className="text-3xl font-bold">{order.itemsCount || order.items?.length || 0}</p>
              </div>
              <Package className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Order Date</p>
                <p className="text-lg font-bold">{formatDate(order.orderDate)}</p>
              </div>
              <Calendar className="h-8 w-8 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Order Details */}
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
            }`}>Order Details</h3>
          </div>
          <div className="p-6 space-y-6">
            {/* Customer Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <User className={`h-4 w-4 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                  }`} />
                  <label className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                  }`}>Customer</label>
                </div>
                <p className={`text-base transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{order.customerName || '—'}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className={`h-4 w-4 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                  }`} />
                  <label className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                  }`}>Order Date</label>
                </div>
                <p className={`text-base transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatDate(order.orderDate)}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className={`h-4 w-4 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                  }`} />
                  <label className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                  }`}>Status</label>
                </div>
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
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <ShoppingCart className={`h-4 w-4 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                  }`} />
                  <label className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                  }`}>Order Number</label>
                </div>
                <p className={`text-base transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{order.orderNumber || '—'}</p>
              </div>
            </div>

            {/* Notes */}
            {order.notes && (
              <div>
                <label className={`text-sm font-medium transition-colors duration-200 mb-2 block ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>Notes</label>
                <p className={`text-base transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Items Table */}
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
            }`}>Order Items</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={`transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                }`}>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Product Name</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Quantity</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Unit Price</TableHead>
                  <TableHead className={`font-semibold transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, index) => (
                    <TableRow key={item.id || index} className={`transition-colors ${
                      theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                    }`}>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {item.productName || '—'}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {item.quantity || 0}
                      </TableCell>
                      <TableCell className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatCurrency(item.unitPrice)}
                      </TableCell>
                      <TableCell className={`font-semibold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {formatCurrency(item.total)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className={`text-center py-8 transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`}>
                      No items found
                    </TableCell>
                  </TableRow>
                )}
                <TableRow className={`border-t-2 transition-colors ${
                  theme === 'dark' ? 'border-slate-600 bg-slate-700/30' : 'border-slate-300 bg-slate-50'
                }`}>
                  <TableCell colSpan={3} className={`font-semibold text-right transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                  }`}>
                    Total Amount:
                  </TableCell>
                  <TableCell className={`font-bold text-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                  }`}>
                    {formatCurrency(order.totalAmount)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </Layout>
  )
}
