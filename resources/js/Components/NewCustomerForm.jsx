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
    { id: 3, title: "Billing Information", description: "Payment and billing setup" },
    { id: 4, title: "Document Requirements", description: "Required documents upload" }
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
                  name="billingAddress"
                  rules={{ required: "Billing address is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Billing Address *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter billing address"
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

                <FormField
                  control={form.control}
                  name="shippingAddress"
                  rules={{ required: "Shipping address is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shipping Address *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter shipping address"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="openingHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Opening Hours</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., 9:00 AM - 6:00 PM"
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
                  name="deliveryDay"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Day</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Monday, Wednesday, Friday"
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
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Style</FormLabel>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="contactPerson"
                  rules={{ required: "Contact person is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Person *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter contact person name"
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
                      <FormLabel>Contact Number *</FormLabel>
                      <FormControl>
                        <Input 
                          type="tel"
                          placeholder="Enter contact number"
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
              
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="divisions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Division</FormLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                        {divisions.map((division) => (
                          <div key={division} className="flex items-center space-x-2">
                            <Checkbox
                              id={division}
                              checked={field.value?.includes(division)}
                              onCheckedChange={(checked) => {
                                const currentValues = field.value || []
                                if (checked) {
                                  field.onChange([...currentValues, division])
                                } else {
                                  field.onChange(currentValues.filter(v => v !== division))
                                }
                              }}
                            />
                            <Label 
                              htmlFor={division}
                              className={`text-sm transition-colors duration-200 ${
                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                              }`}
                            >
                              {division}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="distributionChannel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distribution Channel</FormLabel>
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
                          <SelectItem value="direct">Direct</SelectItem>
                          <SelectItem value="retail">Retail</SelectItem>
                          <SelectItem value="wholesale">Wholesale</SelectItem>
                          <SelectItem value="online">Online</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="customerGroup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Group</FormLabel>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="salesOffice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Office</FormLabel>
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
                          <SelectItem value="main">Main Office</SelectItem>
                          <SelectItem value="branch1">Branch 1</SelectItem>
                          <SelectItem value="branch2">Branch 2</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="salesGroup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Group</FormLabel>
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

                <FormField
                  control={form.control}
                  name="salesAgent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Agent</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select sales agent" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="agent1">John Doe</SelectItem>
                          <SelectItem value="agent2">Jane Smith</SelectItem>
                          <SelectItem value="agent3">Mike Johnson</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="pricing"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pricing</FormLabel>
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

              {/* Trade Discount Section */}
              <div className="space-y-4 p-4 border rounded-lg" style={{borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'}}>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="withTradeDiscount"
                    checked={withTradeDiscount}
                    onCheckedChange={setWithTradeDiscount}
                  />
                  <Label 
                    htmlFor="withTradeDiscount"
                    className={`text-sm font-medium transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    With Trade Discount?
                  </Label>
                </div>

                {withTradeDiscount && (
                  <div className="space-y-4 ml-6">
                    <FormField
                      control={form.control}
                      name="discount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Discount (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              placeholder="Enter discount percentage"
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
                      name="tradeDiscountAgreement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Signed Trade Discount Agreement</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => handleFileUpload('tradeDiscountAgreement', e.target.files[0])}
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
                    />
                  </div>
                )}
              </div>

              {/* Trade Asset Request */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="withTradeAssetRequest"
                  checked={withTradeAssetRequest}
                  onCheckedChange={setWithTradeAssetRequest}
                />
                <Label 
                  htmlFor="withTradeAssetRequest"
                  className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  With Trade Asset Request?
                </Label>
              </div>
            </div>
            )}

            {/* Step 3: BILLING INFORMATION */}
            {currentStep === 3 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                BILLING INFORMATION
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="customerType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select customer type" />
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
                  name="modeOfPayment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mode of Payment</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select payment mode" />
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
                <FormField
                  control={form.control}
                  name="requestedPaymentTerm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Requested Payment Term</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Net 30, Net 60"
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
                />
              </div>
            </div>
            )}

            {/* Step 4: BASIC DOCUMENTARY REQUIREMENTS */}
            {currentStep === 4 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                BASIC (MINIMUM) DOCUMENTARY REQUIREMENTS
              </h3>
              
              <FormField
                control={form.control}
                name="businessType"
                rules={{ required: "Business type is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Business Type *</FormLabel>
                    <Select onValueChange={(value) => {
                      field.onChange(value)
                      setBusinessType(value)
                    }} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-100' 
                            : 'bg-white border-slate-300 text-slate-900'
                        }`}>
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {businessTypes.map((type) => (
                          <SelectItem key={type} value={type.toLowerCase().replace(/\s+/g, '_')}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* RESELLER Documents */}
              {businessType === 'reseller' && (
                <div className="space-y-4 p-4 border rounded-lg" style={{borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'}}>
                  <h4 className={`font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>RESELLER Documents</h4>
                  
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="resellerBirForm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certificate of Registration (BIR Form 2303) or Tax Identification Number ID</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('resellerBirForm', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="resellerValidIds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>2 Valid IDs</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                multiple
                                onChange={(e) => handleFileUpload('resellerValidIds', e.target.files)}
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
                    />

                    <FormField
                      control={form.control}
                      name="resellerProofOfLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proof of location of business office AND delivery</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('resellerProofOfLocation', e.target.files[0])}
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
                    />
                  </div>
                </div>
              )}

              {/* SOLE PROPRIETOR Documents */}
              {businessType === 'sole_proprietor' && (
                <div className="space-y-4 p-4 border rounded-lg" style={{borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'}}>
                  <h4 className={`font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>SOLE PROPRIETOR Documents</h4>
                  
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="soleProprietorBirForm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certificate of Registration (BIR Form 2303)</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('soleProprietorBirForm', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="soleProprietorValidIds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>2 Valid IDs</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                multiple
                                onChange={(e) => handleFileUpload('soleProprietorValidIds', e.target.files)}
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
                    />

                    <FormField
                      control={form.control}
                      name="soleProprietorPaw"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Signed PAW</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('soleProprietorPaw', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="soleProprietorEndorsement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Written Endorsement</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('soleProprietorEndorsement', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="soleProprietorBusinessPermit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Permit</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('soleProprietorBusinessPermit', e.target.files[0])}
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
                    />
                  </div>
                </div>
              )}

              {/* PARTNERSHIP OR CORPORATION Documents */}
              {businessType === 'partnership_or_corporation' && (
                <div className="space-y-4 p-4 border rounded-lg" style={{borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'}}>
                  <h4 className={`font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>PARTNERSHIP OR CORPORATION Documents</h4>
                  
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="partnershipBirForm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certificate of Registration (BIR Form 2303)</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('partnershipBirForm', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="partnershipProofOfLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proof of location of business office AND delivery</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('partnershipProofOfLocation', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="partnershipArticles"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Article of Partnership or Incorporation</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('partnershipArticles', e.target.files[0])}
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
                    />

                    <FormField
                      control={form.control}
                      name="partnershipBusinessPermit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Permit</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input 
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('partnershipBusinessPermit', e.target.files[0])}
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
                    />
                  </div>
                </div>
              )}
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