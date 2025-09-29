import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, router } from '@inertiajs/react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin,
  Clock,
  FileText,
  Upload,
  Save,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  ArrowLeft
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'

export default function NewCustomerForm({ onSubmit }) {
  const { theme } = useTheme()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [withTradeDiscount, setWithTradeDiscount] = useState(false)
  const [withTradeAssetRequest, setWithTradeAssetRequest] = useState(false)
  const [businessType, setBusinessType] = useState('')
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState([])

  const steps = [
    { id: 1, title: "General Information", description: "Basic customer details" },
    { id: 2, title: "Sales Information", description: "Sales and pricing details" },
    { id: 3, title: "Shipping Information", description: "Shipping details" },
    { id: 4, title: "Billing Information", description: "Payment and billing setup" },
    { id: 5, title: "Document Requirements", description: "Required documents upload" }
  ]

  const form = useForm({
    defaultValues: {
      // General Information
      invoiceName: "",
      billingAddress: "",
      shippingAddress: "",
      openingHours: "",
      deliveryDay: "",
      taxIdentificationNumber: "",
      contactPerson: "",
      contactNumber: "",
      emailAddress: "",
      businessStyle: "",
      
      // Sales Information
      divisions: [],
      distributionChannel: "",
      customerGroup: "",
      salesOffice: "",
      salesGroup: "",
      salesAgent: "",
      pricing: "",
      withTradeDiscount: false,
      discount: "",
      tradeDiscountAgreement: null,
      withTradeAssetRequest: false,
      
      // Billing Information
      customerType: "",
      modeOfPayment: "",
      requestedPaymentTerm: "",
      billingDocuments: null,
      
      // Business Type
      businessType: "",
      
      // Reseller Documents
      resellerBirForm: null,
      resellerValidIds: null,
      resellerProofOfLocation: null,
      
      // Sole Proprietor Documents
      soleProprietorBirForm: null,
      soleProprietorValidIds: null,
      soleProprietorPaw: null,
      soleProprietorEndorsement: null,
      soleProprietorBusinessPermit: null,
      
      // Partnership/Corporation Documents
      partnershipBirForm: null,
      partnershipProofOfLocation: null,
      partnershipArticles: null,
      partnershipBusinessPermit: null,
    },
  })

  const handleSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      // Generate customer code if not provided
      if (!data.customerCode) {
        data.customerCode = `CUST${Date.now().toString().slice(-6)}`
      }
      
      await onSubmit(data)
      form.reset()
      
      // Navigate back to customers list after successful submission
      router.visit('/customers')
    } catch (error) {
      console.error('Error creating customer:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFileUpload = (field, file) => {
    form.setValue(field, file)
  }

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToStep = (step) => {
    if (completedSteps.includes(step) || step <= currentStep) {
      setCurrentStep(step)
    }
  }

  const markStepCompleted = (step) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps([...completedSteps, step])
    }
  }

  const divisions = [
    "Division 1", "Division 2", "Division 3", "Division 4", "Division 5"
  ]

  const businessTypes = [
    "RESELLER", "SOLE PROPRIETOR", "PARTNERSHIP OR CORPORATION"
  ]

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'
    }`}>
      <div className="container mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 max-w-full">
        {/* Page Header */}
        <div className={`mb-4 sm:mb-6 lg:mb-8 p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
            <Link 
              href="/customers"
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400 w-fit"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Customers</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
            <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 flex-shrink-0" />
            <h1 className={`text-xl sm:text-2xl font-bold transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            }`}>
              NEW CUSTOMER
            </h1>
          </div>
          <p className={`text-sm sm:text-base transition-colors duration-200 ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Create a new customer account with comprehensive business information.
          </p>
        </div>

        {/* Progress Steps */}
        <div className={`mb-4 sm:mb-6 lg:mb-8 p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <div className={`border-b pb-3 sm:pb-4 mb-4 sm:mb-6 transition-colors duration-200 ${
            theme === 'dark' ? 'border-slate-600' : 'border-slate-200'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-2">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center">
                  <div
                    onClick={() => goToStep(step.id)}
                    className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 transition-all duration-200 cursor-pointer ${
                      currentStep === step.id
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : completedSteps.includes(step.id)
                        ? 'border-green-500 bg-green-500 text-white'
                        : theme === 'dark'
                        ? 'border-slate-600 bg-slate-700 text-slate-300 hover:border-slate-500'
                        : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400'
                    }`}
                  >
                      {completedSteps.includes(step.id) ? (
                        <Check className="h-3 w-3 sm:h-4 sm:w-4" />
                      ) : (
                        <span className="text-xs font-medium">{step.id}</span>
                      )}
                  </div>
                    <div className="ml-2">
                      <p className={`text-xs sm:text-sm font-medium transition-colors duration-200 ${
                        currentStep === step.id
                          ? 'text-blue-600 dark:text-blue-400'
                          : theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        <span className="hidden sm:inline">{step.title}</span>
                        <span className="sm:hidden">Step {step.id}</span>
                      </p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`hidden sm:block w-8 lg:w-12 h-0.5 mx-2 transition-colors duration-200 ${
                      completedSteps.includes(step.id) ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className={`p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 sm:space-y-8">
            
            {/* Step 1: GENERAL INFORMATION */}
            {currentStep === 1 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                GENERAL INFORMATION
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="invoiceName"
                  rules={{ required: "Invoice name is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Invoice Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter invoice name"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessStyle"
                  rules={{ required: "Business style is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Style *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter business style"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="taxIdentificationNumber"
                  rules={{ required: "Tax Identification Number is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax Identification Number (TIN) *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter TIN"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="Street"
                  rules={{ required: "Street is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter street number"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          rows={3}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="HouseNumber"
                  rules={{ required: "House number is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>House Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter House Number"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />      
              </div>


              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="PostalCode"
                  rules={{ required: "Postal code is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter Postal Code"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
       
                <FormField
                  control={form.control}
                  name="City"
                  rules={{ required: "City is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter City"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="Country"
                  rules={{ required: "Country is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="PH"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
       
                <FormField
                  control={form.control}
                  name="Region"
                  rules={{ required: "Region is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Region *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter Region"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              

                

              </div>

             

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="TelephoneNumber"
                  rules={{ required: "Telephone number is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telephone Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter Telephone Number"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactNumber"
                  rules={{ required: "Contact number is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Default Mobile Number *</FormLabel>
                      <FormControl>
                        <Input 
                          type="tel"
                          placeholder="Enter mobile number"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emailAddress"
                  rules={{ 
                    required: "Email address is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address *</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="Enter email address"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            )}

            {/* Step 2: SALES INFORMATION */}
            {currentStep === 2 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                SALES INFORMATION
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">

              <FormField
                  control={form.control}
                  name="SalesOrg"
                  rules={{ required: "Sales organization is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Organization *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select distribution channel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="direct">The Laguna Creamery Inc.</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                /> 

                <FormField
                  control={form.control}
                  name="distributionChannel"
                  rules={{ required: "Distribution channel is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distribution Channel *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select distribution channel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="KAS1">KAS 1</SelectItem>
                          <SelectItem value="KAS2">KAS 2</SelectItem>
                          <SelectItem value="KAS3">KAS 3</SelectItem>
                          <SelectItem value="KAS4">KAS 4</SelectItem>
                          <SelectItem value="KAS5">KAS 5</SelectItem>
                          <SelectItem value="CORPORATE">CORPORATE</SelectItem>
                          <SelectItem value="DISTRIBUTOR">DISTRIBUTOR</SelectItem>
                          <SelectItem value="REGIONALKEYACCOUNT">REGIONAL KEY ACCOUNT</SelectItem>
                          <SelectItem value="SSG">SSG</SelectItem>
                          <SelectItem value="CONVENIENTSTORE">CONVENIENT STORE</SelectItem>
                          <SelectItem value="HORECA">HORECA</SelectItem>
                          <SelectItem value="COMMUNITYRESELLER">COMMUNITY RESELLER</SelectItem>
                          <SelectItem value="E-COMMERCE">E-COMMERCE</SelectItem>
                          <SelectItem value="RETAIL">RETAIL</SelectItem>
                          <SelectItem value="SUBSCRIPTION">SUBSCRIPTION</SelectItem>
                          <SelectItem value="PRIVATECOMPANY">PRIVATE COMPANY</SelectItem>
                          <SelectItem value="MILKSUBSCRIPTION">MILK SUBSCRIPTION</SelectItem>  
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                /> 

                <FormField
                  control={form.control}
                  name="division"
                  rules={{ required: "Division is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Division *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select division" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="modern_trade">MODERN TRADE</SelectItem>
                          <SelectItem value="general_trade">GENERAL TRADE</SelectItem>
                          <SelectItem value="omni_channel">OMNI-CHANNEL</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                
              </div>

              

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">

              <FormField
                  control={form.control}
                  name="customerGroup"
                  rules={{ required: "Customer group is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Group *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select customer group" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="premium">Premium</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="basic">Basic</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="salesOffice"
                  rules={{ required: "Sales office is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Office *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select sales office" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="industry">INDUSTRY</SelectItem>
                          <SelectItem value="retail">RETAIL</SelectItem>
                          <SelectItem value="airlines">AIRLINES</SelectItem>
                          <SelectItem value="all-day-marts-inc">ALL DAY MARTS INC.</SelectItem>
                          <SelectItem value="all-days-retail-concepts">ALL DAYS RETAIL CONCEPTS</SelectItem>
                          <SelectItem value="ayagold-retailers-inc">AYAGOLD RETAILERS INC.</SelectItem>
                          <SelectItem value="bakery-bread-shops">BAKERY & BREAD SHOPS</SelectItem>
                          <SelectItem value="bar-and-restaurants">BAR AND RESTAURANTS</SelectItem>
                          <SelectItem value="canteens">CANTEENS</SelectItem>
                          <SelectItem value="catering-services">CATERING SERVICES</SelectItem>
                          <SelectItem value="coffee-shops">COFFEE SHOPS</SelectItem>
                          <SelectItem value="community-resellers">COMMUNITY RESELLERS</SelectItem>
                          <SelectItem value="convenience-stores">CONVENIENCE STORES</SelectItem>
                          <SelectItem value="distributors">DISTRIBUTORS</SelectItem>
                          <SelectItem value="e-commerce">E-COMMERCE</SelectItem>
                          <SelectItem value="ednas-pasalubong-center">EDNA'S PASALUBONG CENTER</SelectItem>
                          <SelectItem value="events-and-parties">EVENTS AND PARTIES</SelectItem>
                          <SelectItem value="fisher-retail-inc">FISHER RETAIL INC.</SelectItem>
                          <SelectItem value="gabriels-meats-and-products">GABRIEL'S MEATS AND PRODUCTS</SelectItem>
                          <SelectItem value="gasoline-stations">GASOLINE STATIONS</SelectItem>
                          <SelectItem value="grand-union-supermarket">GRAND UNION SUPERMARKET</SelectItem>
                          <SelectItem value="grocery">GROCERY</SelectItem>
                          <SelectItem value="hotels">HOTELS</SelectItem>
                          <SelectItem value="k5-distribution">K5 DISTRIBUTION</SelectItem>
                          <SelectItem value="kareila-management-corporation">KAREILA MANAGEMENT CORPORATION</SelectItem>
                          <SelectItem value="landmark-supermarket">LANDMARK SUPERMARKET</SelectItem>
                          <SelectItem value="merry-mart-grocery">MERRY MART GROCERY</SelectItem>
                          <SelectItem value="metro-pacific-group">METRO PACIFIC GROUP</SelectItem>
                          <SelectItem value="metro-retail-stores">METRO RETAIL STORES</SelectItem>
                          <SelectItem value="milk-tea-shops">MILK TEA SHOPS</SelectItem>
                          <SelectItem value="minimart">MINIMART</SelectItem>
                          <SelectItem value="nccc-supermarkets">NCCC SUPERMARKETS</SelectItem>
                          <SelectItem value="other-customers">OTHER CUSTOMERS</SelectItem>
                          <SelectItem value="other-supermarkets">OTHER SUPERMARKETS</SelectItem>
                          <SelectItem value="pasalubong-centers">PASALUBONG CENTERS</SelectItem>
                          <SelectItem value="pharmacy">PHARMACY</SelectItem>
                          <SelectItem value="pop-up-stores">POP-UP STORES</SelectItem>
                          <SelectItem value="puregold-price-club">PUREGOLD PRICE CLUB</SelectItem>
                          <SelectItem value="ralphs-wine-and-spirits">RALPH'S WINE AND SPIRITS</SelectItem>
                          <SelectItem value="robinsons-group">ROBINSONS GROUP</SelectItem>
                          <SelectItem value="royal-duty-free">ROYAL DUTY FREE</SelectItem>
                          <SelectItem value="sari-sari-stores">SARI-SARI STORES</SelectItem>
                          <SelectItem value="sm-group">SM GROUP</SelectItem>
                          <SelectItem value="southeast-asia-retail">SOUTHEAST ASIA RETAIL</SelectItem>
                          <SelectItem value="subscription-services">SUBSCRIPTION SERVICES</SelectItem>
                          <SelectItem value="tencav-corporation">TENCAV CORPORATION</SelectItem>
                          <SelectItem value="waltermart-supermarket">WALTERMART SUPERMARKET</SelectItem>
                          <SelectItem value="catv">CATV</SelectItem>
                          <SelectItem value="complimentaries">COMPLIMENTARIES</SelectItem>
                          <SelectItem value="ever">EVER</SelectItem>
                          <SelectItem value="gaisano">GAISANO</SelectItem>
                          <SelectItem value="landmark">LANDMARK</SelectItem>
                          <SelectItem value="landmark-group">LANDMARK GROUP</SelectItem>
                          <SelectItem value="liquor-shops">LIQUOR SHOPS</SelectItem>
                          <SelectItem value="meatshops">MEATSHOPS</SelectItem>
                          <SelectItem value="mpic-group">MPIC GROUP</SelectItem>
                          <SelectItem value="ng-chain-group">NG CHAIN GROUP</SelectItem>
                          <SelectItem value="pioneer-centre">PIONEER CENTRE</SelectItem>
                          <SelectItem value="sm-prime-holdings-inc">SM PRIME HOLDINGS INC.</SelectItem>
                          <SelectItem value="village-delivery">VILLAGE DELIVERY</SelectItem>
                          <SelectItem value="waltermart">WALTERMART</SelectItem>
                          <SelectItem value="private-company">PRIVATE COMPANY</SelectItem>
                          <SelectItem value="schools">SCHOOLS</SelectItem>
                          <SelectItem value="llaollao-ph">LLAOLLAO PH</SelectItem>
                          <SelectItem value="domestic">DOMESTIC</SelectItem>
                          <SelectItem value="intercompany">INTERCOMPANY</SelectItem>
                          <SelectItem value="foreign">FOREIGN</SelectItem>
                          <SelectItem value="employee">EMPLOYEE</SelectItem>
                          <SelectItem value="senior-citizens">SENIOR CITIZENS</SelectItem>
                          <SelectItem value="person-with-disability">PERSON WITH DISABILITY</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="salesGroup"
                  rules={{ required: "Sales group is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Group *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select sales group" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="group1">Sales Group 1</SelectItem>
                          <SelectItem value="group2">Sales Group 2</SelectItem>
                          <SelectItem value="group3">Sales Group 3</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              </div>

              


              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              <FormField
                control={form.control}
                name="pricegroup"
                rules={{ required: "Price group is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price Group *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100' 
                            : 'bg-white border-slate-300 text-slate-900'
                        }`}>
                          <SelectValue placeholder="Select pricing" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="standard">Standard Pricing</SelectItem>
                        <SelectItem value="volume">Volume Discount</SelectItem>
                        <SelectItem value="contract">Contract Pricing</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="custpriceproced"
                rules={{ required: "Customer price procedure is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Price Procedure *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100' 
                            : 'bg-white border-slate-300 text-slate-900'
                        }`}>
                          <SelectValue placeholder="Select customer price procedure" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="standard">Standard Pricing</SelectItem>
                        <SelectItem value="volume">Volume Discount</SelectItem>
                        <SelectItem value="contract">Contract Pricing</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />        
              </div>
            </div>
            )}

            {/* Step 3: SHIPPING INFORMATION */}
            {currentStep === 3 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                SHIPPING INFORMATION
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:gap-4">
              <FormField
                  control={form.control}
                  name="deliveringPlant"
                  rules={{ required: "Delivering plant is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivering Plant *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select delivering plant" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="premium">Premium</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="basic">Basic</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="shippingConditions"
                  rules={{ required: "Shipping conditions is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shipping Conditions *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select shipping conditions" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="premium">Premium</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="basic">Basic</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Optional: shipping options often live here, but you already collect these in Sales Information */}
              {/* deliveringPlant / shippingConditions are already in Step 2 */}
            </div>
            )}

            
           

            {/* Step 4: BILLING INFORMATION */}
            {currentStep === 4 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                BILLING INFORMATION
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="paymentTerms"
                  rules={{ required: "Payment terms is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Terms *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select Payment Terms" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="individual">Individual</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                          <SelectItem value="government">Government</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="creditControlArea"
                  rules={{ required: "Credit control area is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Credit Control Area *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select Credit Control Area" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="credit_card">Credit Card</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="accAssesmentGroup"
                  rules={{ required: "Credit control area is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Assesment Group</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select Account Assesment Group" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="credit_card">Credit Card</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="taxClass"
                  rules={{ required: "Credit control area is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax Class</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select Tax Class" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="credit_card">Credit Card</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                

                {/* <FormField
                  control={form.control}
                  name="billingDocuments"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Billing Documents</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <Input 
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileUpload('billingDocuments', e.target.files[0])}
                            className={`transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}
                          />
                          <Upload className="h-4 w-4 text-slate-500" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}
              </div>
            </div>
            )}

            {/* Step 5: BIR 2303 FORM Upload */}
            {currentStep === 5 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                BIR 2303 FORM
              </h3>
              
              <FormField
                control={form.control}
                name="bir2303Form"
                rules={{ required: "BIR 2303 Form is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BIR Form 2303 (Certificate of Registration) *</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-2">
                        <Input 
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleFileUpload('bir2303Form', e.target.files[0])}
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                        <Upload className="h-4 w-4 text-slate-500" />
                      </div>
                    </FormControl>
                    <FormMessage />
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      Accepted formats: PDF, JPG, JPEG, PNG
                    </p>
                  </FormItem>
                )}
              />
            </div>
            )}

              {/* Form Footer */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 sm:pt-6 border-t" style={{borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'}}>
                <div className="flex flex-col sm:flex-row justify-between w-full gap-3 sm:gap-0">
                  <div className="order-2 sm:order-1">
                    {currentStep > 1 && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={prevStep}
                        className="gap-2 w-full sm:w-auto"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex gap-2 order-1 sm:order-2">
                    {currentStep < steps.length ? (
                      <Button 
                        type="button" 
                        onClick={() => {
                          markStepCompleted(currentStep)
                          nextStep()
                        }}
                        className="gap-2 w-full sm:w-auto"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="gap-2 w-full sm:w-auto"
                      >
                        <Save className="h-4 w-4" />
                        {isSubmitting ? 'Creating...' : 'Create Customer'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  )
}