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
  MoreHorizontal,
  Edit,
  Trash2,
  Users
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState } from 'react'
import NewCustomerForm from '@/Components/NewCustomerForm'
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

export default function Customers({ auth }) {
  const { theme } = useTheme()
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false)
  const [showNewPartyForm, setShowNewPartyForm] = useState(false)
  const [customers, setCustomers] = useState(sampleCustomers)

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

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Customers</h1>
              <p className="text-slate-300 text-sm sm:text-base lg:text-lg">
                Manage your customer accounts and ship-to parties
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-xs sm:text-sm font-medium text-slate-300">3 Active Customers</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-slate-400 rounded-full"></div>
                  <span className="text-xs sm:text-sm font-medium text-slate-300">6 Ship-to Parties</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => setShowNewCustomerForm(true)}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New Customer</span>
                <span className="sm:hidden">New Customer</span>
              </Button>
              <Button 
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
                <p className="text-slate-300 text-sm font-medium">Total Customers</p>
                <p className="text-3xl font-bold">3</p>
              </div>
              <Users className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Active Customers</p>
                <p className="text-3xl font-bold">2</p>
              </div>
              <Building2 className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">Ship-to Parties</p>
                <p className="text-3xl font-bold">6</p>
              </div>
              <MapPin className="h-8 w-8 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Customers Table */}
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
            <p className={`text-sm transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>View and manage all customer accounts</p>
          </div>
          <div className="overflow-x-auto">
            <Table>
            <TableHeader>
              <TableRow className={`transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
              }`}>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Customer Code</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Company Name</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Contact Person</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Contact Info</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Address</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Status</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Ship-to Parties</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Created</TableHead>
                <TableHead className={`w-[50px] font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer, index) => (
                <TableRow key={customer.id} className={`transition-colors ${
                  theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                }`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                      <span className={`transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{customer.customerCode}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-slate-700 rounded-lg flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-slate-200" />
                      </div>
                      <div>
                        <p className={`font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>{customer.companyName}</p>
                        <p className={`text-xs transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                        }`}>ID: {customer.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className={`font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>{customer.contactPerson}</p>
                      <p className={`text-xs transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}>Primary Contact</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center">
                          <Mail className="h-3 w-3 text-blue-600" />
                        </div>
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>{customer.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="h-6 w-6 bg-green-100 rounded-full flex items-center justify-center">
                          <Phone className="h-3 w-3 text-green-600" />
                        </div>
                        <span className={`transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>{customer.phone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="h-6 w-6 bg-orange-100 rounded-full flex items-center justify-center">
                        <MapPin className="h-3 w-3 text-orange-600" />
                      </div>
                      <span className={`max-w-[200px] truncate transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                      }`}>
                        {customer.address}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                      customer.status === 'Active' 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
                        customer.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'
                      }`}></div>
                      {customer.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-bold text-purple-600">{customer.shipToParties}</span>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                      }`}>
                        {customer.shipToParties === 1 ? 'party' : 'parties'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className={`text-sm transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    {customer.createdAt}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" className={`h-8 w-8 p-0 rounded-lg transition-colors duration-200 ${
                      theme === 'dark' 
                        ? 'hover:bg-slate-700 text-slate-300 hover:text-slate-100' 
                        : 'hover:bg-slate-100 text-slate-600 hover:text-slate-800'
                    }`}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            </Table>
          </div>
        </div>

        {/* Empty State (when no customers) */}
        {customers.length === 0 && (
          <div className="text-center py-16">
            <div className="mx-auto h-24 w-24 bg-slate-200 rounded-full flex items-center justify-center mb-6">
              <Building2 className="h-12 w-12 text-slate-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 mb-2">No customers found</h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              Get started by creating your first customer account and begin managing your business relationships.
            </p>
            <Button 
              onClick={() => setShowNewCustomerForm(true)}
              className={`gap-2 shadow-lg transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                  : 'bg-slate-600 hover:bg-slate-500 text-white'
              }`}
            >
              <Plus className="h-4 w-4" />
              Create Your First Customer
            </Button>
          </div>
        )}

        {/* Forms */}
        <NewCustomerForm
          isOpen={showNewCustomerForm}
          onClose={() => setShowNewCustomerForm(false)}
          onSubmit={handleCreateCustomer}
        />
        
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
