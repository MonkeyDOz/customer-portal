import Layout from '@/Layouts/Layout'
import { Button } from "@/Components/ui/button"
import {
  ArrowLeft,
  Eye,
  FileText,
  Calendar,
  User,
  Building,
  DollarSign,
  Package
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { router } from '@inertiajs/react'

export default function ViewSO({ auth, so }) {
  const { theme } = useTheme()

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

  const formatCurrency = (amount) => {
    if (amount == null) return '—'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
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
      'APPROVED': {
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
      'CANCELLED': {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        dot: 'bg-red-500'
      }
    }

    return statusConfig[normalizedStatus] || statusConfig['PENDING']
  }

  const statusDisplay = so?.status || 'PENDING'
  const statusStyling = getStatusStyling(statusDisplay)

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
                Back to SO List
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                  Sales Order Details
                </h1>
                <p className={`text-sm mt-1 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-200'
                }`}>
                  {so?.doc_num || 'SO Details'}
                </p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              statusStyling.bg
            } ${statusStyling.text} border ${
              statusStyling.border
            }`}>
              <div className={`h-2 w-2 rounded-full inline-block mr-2 ${statusStyling.dot}`}></div>
              {statusDisplay}
            </div>
          </div>
        </div>

        {/* SO Information Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Basic Information */}
          <div className={`rounded-xl p-6 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
              }`}>
                <FileText className={`h-5 w-5 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`} />
              </div>
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
              }`}>
                Basic Information
              </h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>SO Number:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.doc_num)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Service Order:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.service_order)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Date Created:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatDate(so?.date_created)}</span>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className={`rounded-xl p-6 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
              }`}>
                <Building className={`h-5 w-5 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`} />
              </div>
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
              }`}>
                Customer Details
              </h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Customer Code:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.customer_code)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Customer Name:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.customer_name)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Branch:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.branch)}</span>
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div className={`rounded-xl p-6 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
              }`}>
                <DollarSign className={`h-5 w-5 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`} />
              </div>
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
              }`}>
                Financial Details
              </h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Net Value:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-green-400' : 'text-green-600'
                }`}>{formatCurrency(so?.total_amount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Payment Terms:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.payment_terms)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>PO Number:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.po_number)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div className={`rounded-xl p-6 shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-white'
        }`}>
          <h3 className={`text-lg font-semibold mb-4 transition-colors duration-200 ${
            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
          }`}>
            Additional Information
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Required Delivery Date:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatDate(so?.as_of_date)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Records Count:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.records_count)}</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Created By:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.created_by_user?.user_firstname)} {formatValue(so?.created_by_user?.user_lastname)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}>Status ID:</span>
                <span className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                }`}>{formatValue(so?.status_id)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items Section */}
        {so?.items && so.items.length > 0 && (
          <div className={`rounded-xl p-6 shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
              }`}>
                <Package className={`h-5 w-5 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`} />
              </div>
              <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
              }`}>
                Order Items ({so.items.length})
              </h3>
            </div>
            <div className="space-y-3">
              {so.items.map((item, index) => (
                <div key={item.id || index} className={`p-4 rounded-lg border transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'bg-slate-700/50 border-slate-600'
                    : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <span className={`text-xs font-medium uppercase tracking-wide transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>Item #</span>
                      <p className={`font-semibold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(item.item)}</p>
                    </div>
                    <div>
                      <span className={`text-xs font-medium uppercase tracking-wide transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>Material</span>
                      <p className={`font-semibold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(item.material)}</p>
                    </div>
                    <div>
                      <span className={`text-xs font-medium uppercase tracking-wide transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>Quantity</span>
                      <p className={`font-semibold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(item.order_quantity)} {formatValue(item.unit)}</p>
                    </div>
                    <div>
                      <span className={`text-xs font-medium uppercase tracking-wide transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>Description</span>
                      <p className={`font-semibold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{formatValue(item.description)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
