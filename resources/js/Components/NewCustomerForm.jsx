import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, router } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { Input } from "@/Components/ui/input"
import { Label } from "@/Components/ui/label"
import { Textarea } from "@/Components/ui/textarea"
import { Checkbox } from "@/Components/ui/checkbox"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select"
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/Components/ui/form"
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
  ChevronDown,
  ChevronUp,
  Check,
  ArrowLeft
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/Components/ui/tooltip'



export default function NewCustomerForm({ onSubmit, type = 'customer', isPublic = false }) {
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const { theme } = useTheme()
  const isBranch = type === 'billtoparty'
  const headerTitle = isBranch ? 'NEW SHIP-TO PARTY (BRANCH)' : 'NEW CUSTOMER'
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [withTradeDiscount, setWithTradeDiscount] = useState(false)
  const [withTradeAssetRequest, setWithTradeAssetRequest] = useState(true)
  const [businessType, setBusinessType] = useState('')
  const [companies, setCompanies] = useState([])
  const [loadingCompanies, setLoadingCompanies] = useState(true)
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState([])
  const [showOptionalAddress, setShowOptionalAddress] = useState(false)
  const [showOptionalAddress2, setShowOptionalAddress2] = useState(false)
  const [isSubmitArmed, setIsSubmitArmed] = useState(false)
  const [divisionOptions, setDivisionOptions] = useState([])
  const [loadingDivisions, setLoadingDivisions] = useState(true)
  const [customerGroups, setCustomerGroups] = useState([])
  const [loadingCustomerGroups, setLoadingCustomerGroups] = useState(true)
  const [salesOffices, setSalesOffices] = useState([])
  const [loadingSalesOffices, setLoadingSalesOffices] = useState(true)
  const [salesGroups, setSalesGroups] = useState([])
  const [loadingSalesGroups, setLoadingSalesGroups] = useState(false)
  const [priceGroups, setPriceGroups] = useState([])
  const [loadingPriceGroups, setLoadingPriceGroups] = useState(false)
  const [salesAgents, setSalesAgents] = useState([])
  const [loadingSalesAgents, setLoadingSalesAgents] = useState(false)
  const [customerTypes, setCustomerTypes] = useState([])
  const [loadingCustomerTypes, setLoadingCustomerTypes] = useState(false)
  const [modeOfPayments, setModeOfPayments] = useState([])
  const [loadingModeOfPayments, setLoadingModeOfPayments] = useState(false)
  const [requestedPaymentTerms, setRequestedPaymentTerms] = useState([])
  const [loadingRequestedPaymentTerms, setLoadingRequestedPaymentTerms] = useState(false)
  const [requestedCreditLines, setRequestedCreditLines] = useState([])
  const [loadingRequestedCreditLines, setLoadingRequestedCreditLines] = useState(false)
  const [distributionChannels, setDistributionChannels] = useState([])
  const [loadingDistributionChannels, setLoadingDistributionChannels] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false);
  const [accountCreationResult, setAccountCreationResult] = useState(null);
  const [showAccountSuccessModal, setShowAccountSuccessModal] = useState(false);
  
  const steps = [
    { id: 1, title: "General Information", description: "Basic customer details" },
    { id: 2, title: "Sales Information", description: "Sales and pricing details" },
    { id: 3, title: "Billing Information", description: "Payment and billing setup" },
    { id: 4, title: "Basic (Minimum) Documentary Requirements", description: "Shipping details" }
    // { id: 5, title: "Document Requirements", description: "Required documents upload" }
  ]

  const form = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      // General Information
      company: "",
      invoiceName: "",
      billingAddress: "",
      shippingAddress: "",
      openingHours: "",
      openingHoursAm: "", 
      deliveryDay: "",
      taxIdentificationNumber: "",
      contactPerson: "",
      contactNumber: "",
      emailAddress: "",
      businessStyle: "",
      
      // Bill-to-Party fields (for billtoparty type)
      billToParty: "",
      branchName: "",
      bpCode: "",
      
      // ADD THESE MISSING FIELDS:
      contactPersonPd: "",
      mobileNumberPd: "",
      emailAddressPd: "",
      contactPersonAd: "",
      mobileNumberAd: "",
      emailAddressAd: "",
      streetAddressSA: "",
      street2AddressSA: "",
      districtSA: "",
      HouseNumberSA: "",
      PostalCodeSA: "",
      CitySA: "",
      CountrySA: "",
      RegionSA: "",
      streetAddressBA: "",
      street2AddressBA: "",
      districtBA: "",
      HouseNumberBA: "",
      PostalCodeBA: "",
      CityBA: "",
      CountryBA: "",
      RegionBA: "",
      
      // Sales Information
      divisions: [],
      division: "",
      distributionChannel: "",
      customerGroup: "",
      salesOffice: "",
      salesGroup: "",
      salesAgent: "",
      pricing: "",
      pricegroup: "",
      withTradeDiscount: false,
      custpriceproced: false,
      discount: "",
      tradeDiscountAgreement: null,
      withTradeAssetRequest: true,
      
      // Billing Information
      customerType: "",
      modeOfPayment: "",
      requestedPaymentTerm: "",
      requestedCreditLine: "",
      requestedCreditLineAmount: "",
      otherPaymentTerms: "",
      billingDocuments: null,
      
      // Business Type
      businessType: "",
      customerBusinessType: "",
      
      // Document fields
      uploadedDocs: [],
      docId: null,
      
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
      
      // Additional document fields
      bir2303Form: null,
      bir2303FormDuplicate: null,
      validIds: null,
      proofOfLocation: null,
      signedPaw: null,
      writtenEndorsement: null,
      businessPermit: null,
      articleOfPartnership: null,
      tradeAssetAgreement: null,
      customerCreditRecommendationForm: null,
    },
  })

  // Fetch companies on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingModeOfPayments(true)
        // Fetch companies
        const companiesResponse = await fetch('/api/companies')
        const companiesData = await companiesResponse.json()
        if (companiesData.success) {
          setCompanies(companiesData.data)
        }

        // Fetch divisions
        const divisionsResponse = await fetch('/api/divisions')
        const divisionsData = await divisionsResponse.json()
        if (divisionsData.success) {
          setDivisionOptions(divisionsData.data)
        }

        // Fetch customer groups
        const customerGroupsResponse = await fetch('/api/customer-groups')
        const customerGroupsData = await customerGroupsResponse.json()
        if (customerGroupsData.success) {
          setCustomerGroups(customerGroupsData.data)
        }

        // Fetch sales offices
        const salesOfficesResponse = await fetch('/api/sales-offices')
        const salesOfficesData = await salesOfficesResponse.json()
        if (salesOfficesData.success) {
          setSalesOffices(salesOfficesData.data)
        }

        // Fetch price groups
        const priceGroupsResponse = await fetch('/api/price-groups')
        const priceGroupsData = await priceGroupsResponse.json()
        if (priceGroupsData.success) {
          setPriceGroups(priceGroupsData.data)
        }

        // Fetch sales agents
        const salesAgentsResponse = await fetch('/api/sales-agents')
        const salesAgentsData = await salesAgentsResponse.json()
        if (salesAgentsData.success) {
          setSalesAgents(salesAgentsData.data)
        }

        // Fetch customer types
        const customerTypesResponse = await fetch('/api/customer-types')
        const customerTypesData = await customerTypesResponse.json()
        if (customerTypesData.success) {
          setCustomerTypes(customerTypesData.data)
        }

        // Fetch mode of payments
        const modeOfPaymentsResponse = await fetch('/api/mode-of-payments')
        const modeOfPaymentsData = await modeOfPaymentsResponse.json()
        if (modeOfPaymentsData.success) {
          setModeOfPayments(modeOfPaymentsData.data)
        }

        // Fetch requested payment terms
        const requestedPaymentTermsResponse = await fetch('/api/requested-payment-terms')
        const requestedPaymentTermsData = await requestedPaymentTermsResponse.json()
        if (requestedPaymentTermsData.success) {
          setRequestedPaymentTerms(requestedPaymentTermsData.data)
        }

        // Fetch requested credit lines
        const requestedCreditLinesResponse = await fetch('/api/requested-credit-lines')
        const requestedCreditLinesData = await requestedCreditLinesResponse.json()
        const distributionChannelsResponse = await fetch('/api/distribution-channels')
        const distributionChannelsData = await distributionChannelsResponse.json()
        if (distributionChannelsData.success) {
          setDistributionChannels(distributionChannelsData.data)
        }
        if (requestedCreditLinesData.success) {
          setRequestedCreditLines(requestedCreditLinesData.data)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoadingCompanies(false)
        setLoadingDivisions(false)
        setLoadingCustomerGroups(false)
        setLoadingSalesOffices(false)
        setLoadingPriceGroups(false)
        setLoadingSalesAgents(false)
        setLoadingCustomerTypes(false)
        setLoadingModeOfPayments(false)
        setLoadingRequestedPaymentTerms(false)
        setLoadingRequestedCreditLines(false)
      }
    }

    fetchData()
  }, [])

  // Load sales groups when sales office changes
  useEffect(() => {
    const selectedSalesOfficeCode = form.watch('salesOffice')
    // Reset sales group on parent change
    form.setValue('salesGroup', '')
    setSalesGroups([])
    if (!selectedSalesOfficeCode) return
    const fetchSalesGroups = async () => {
      setLoadingSalesGroups(true)
      try {
        const res = await fetch(`/api/sales-groups?sales_office_code=${encodeURIComponent(selectedSalesOfficeCode)}`)
        const json = await res.json()
        if (json.success) {
          setSalesGroups(json.data)
        }
      } catch (e) {
        console.error('Error fetching sales groups:', e)
      } finally {
        setLoadingSalesGroups(false)
      }
    }
    fetchSalesGroups()
  }, [form.watch('salesOffice')])

  const handleSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const result = await saveGeneralInfo(data)
      
      // Check if customer account was created
      if (result?.customer_account_id) {
        setAccountCreationResult({
          accountId: result.customer_account_id,
          customerId: result.customer_id,
          username: result.email_address_pd || result.email_address_ad || 'N/A',
          temporaryPassword: result.customer_account_temporary_password,
          skippedReason: result.customer_account_skipped_reason,
          docId: result.doc_id,
          customerName: result.invoice_name || result.business_style || 'N/A'
        })
        setShowAccountSuccessModal(true)
      } else if (result?.customer_account_skipped_reason) {
        // Account creation was skipped, show info
        setAccountCreationResult({
          skippedReason: result.customer_account_skipped_reason,
          docId: result.doc_id,
          customerName: result.invoice_name || result.business_style || 'N/A'
        })
        setShowAccountSuccessModal(true)
      } else {
        // No account info, just show success and navigate
        form.reset()
        router.visit(isPublic ? '/customer/login' : '/customers')
      }
    } catch (error) {
      console.error('Error creating customer:', error)
      alert(error?.message || 'Failed to create customer')
    } finally {
      setIsSubmitting(false)
    }
  }

  const clearUploadedFile = (field, inputId) => {
    const input = document.getElementById(inputId)
    if (input) input.value = ''
    form.setValue(field, null)
    const prev = form.getValues()?.uploadedDocs || []
    form.setValue('uploadedDocs', prev.filter(d => d.field !== field))
  }

  const handleFileUpload = async (field, file) => {
    form.setValue(field, file)
    if (!file) return
  
    const docId = form.getValues()?.docId || null
  
    const data = new FormData()
    data.append('field_key', field)
    if (docId) data.append('doc_id', docId)
    data.append('file', file)
  
    try {
      const res = await fetch('/api/customer-documents/upload', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
        },
        body: data,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.message || 'Upload failed')
      }
      const json = await res.json()
  
      if (json.doc_sub_name && json.id) {
        form.setValue(json.doc_sub_name, json.id)
      }
  
      const prev = form.getValues()?.uploadedDocs || []
      form.setValue('uploadedDocs', [...prev, {
        field,
        id: json.id,
        file_path: json.file_path,
        attachment_type: json.attachment_type,
        attachment_name: json.attachment_name,
        original_name: file?.name || null,
      }])
    } catch (e) {
      console.error('Upload error:', e)
      alert(e.message || 'Upload failed')
    }
  }
  
  // ADD THIS NEW FUNCTION HERE
  const handleMultipleFileUpload = async (field, files) => {
    if (!files || files.length === 0) return
    
    for (const file of Array.from(files)) {
      await handleFileUpload(field, file)
    }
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

  const formatAccountingAmount = (value) => {
    if (value === null || value === undefined || value === '') return '₱0.00'
    const numeric = Number(String(value).replace(/[^0-9.-]/g, ''))
    if (Number.isNaN(numeric)) return '₱0.00'
    const absValue = Math.abs(numeric).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    return numeric < 0 ? `(₱${absValue})` : `₱${absValue}`
  }

  const formatAccountingInput = (rawValue) => {
    if (!rawValue) return ''
    const hasParens = rawValue.includes('(') && rawValue.includes(')')
    const cleaned = rawValue.replace(/[^0-9.\-]/g, '')
    if (!cleaned) return ''
    let numeric = Number(cleaned)
    if (Number.isNaN(numeric)) return ''
    if (hasParens) numeric = -Math.abs(numeric)
    const absValue = Math.abs(numeric).toLocaleString('en-US')
    return numeric < 0 ? `(${absValue})` : absValue
  }

  const markStepCompleted = (step) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps([...completedSteps, step])
    }
  }

  const businessTypes = [
    "RESELLER", "SOLE PROPRIETOR", "PARTNERSHIP OR CORPORATION"
  ]

  // Upload field -> doc_ref_number mapping (tbl_attachment_type)
  const uploadFieldToDocRef = {
    tradeDiscountAgreement: 'ATMNT-001',
    tradeAssetAgreement: 'ATMNT-002',
    bir2303FormOrTin: 'ATMNT-003',
    bir2303Form: 'ATMNT-004',
    validIds: 'ATMNT-005',
    proofOfLocation: 'ATMNT-006',
    signedPaw: 'ATMNT-007',
    writtenEndorsement: 'ATMNT-008',
    articleOfPartnership: 'ATMNT-009',
    businessPermit: 'ATMNT-010',
    customerCreditRecommendationForm: 'ATMNT-011',
  }

  // Map frontend form values to API payload
  const mapFormDataToApi = (values) => {
    const toNumber = (v) => {
      if (v === undefined || v === null || v === "") return undefined
      const stringValue = String(v)
      const isAccountingNegative = stringValue.includes('(') && stringValue.includes(')')
      const digits = stringValue.replace(/[^0-9.\-]/g, '')
      if (digits === '') return undefined
      const numeric = Number(digits)
      if (Number.isNaN(numeric)) return undefined
      return isAccountingNegative ? -Math.abs(numeric) : numeric
    }
    const toBool = (v) => (v ? 1 : 0)
  
    return {
      company: values.company || '',
      invoice_name: values.invoiceName || '',
      business_style: values.businessStyle || '',
      tin: (values.taxIdentificationNumber || '').replace(/[^0-9]/g, ''),
      opening_hours: values.openingHoursAm || '',
      delivery_day: values.deliveryDay || '', // Keep as string since DB column is string(100)
      bp_code: values.bpCode || null, // Bill-to-Party code, null for regular customers
      bill_to_party: values.billToParty || null, // Bill-to-Party name, null for regular customers
      branch_name: values.branchName || null, // Branch name, null for regular customers
  
      contact_person_pd: values.contactPersonPd || '',
      mobile_number_pd: (values.mobileNumberPd || '').replace(/[^0-9\-]/g, ''),
      email_address_pd: values.emailAddressPd || '',
  
      contact_person_ad: values.contactPersonAd || '',
      mobile_number_ad: (values.mobileNumberAd || '').replace(/[^0-9\-]/g, ''),
      email_address_ad: values.emailAddressAd || '',
  
      street_shipping_address: values.streetAddressSA || '',
      street2_shipping_address: values.street2AddressSA || '',
      district_shipping_address: values.districtSA || '',
      house_number_shipping_address: values.HouseNumberSA || '',
      postal_code_shipping_address: values.PostalCodeSA || '',
      city_shipping_address: values.CitySA || '',
      country_shipping_address: values.CountrySA || '',
      region_shipping_address: values.RegionSA || '',
  
      street_billing_address: values.streetAddressBA || '',
      street2_billing_address: values.street2AddressBA || '',
      district_billing_address: values.districtBA || '',
      house_number_billing_address: values.HouseNumberBA || '',
      postal_code_billing_address: values.PostalCodeBA || '',
      city_billing_address: values.CityBA || '',
      country_billing_address: values.CountryBA || '',
      region_billing_address: values.RegionBA || '',
  
      division: values.division || '',
      distribution_channel: values.distributionChannel || '',
      customer_group: values.customerGroup || '',
      sales_office: values.salesOffice || '',
      sales_group: values.salesGroup || '',
      sales_agent: values.salesAgent || '',
      price_group: values.pricegroup || '',
  
      trade_discount: toBool(values.custpriceproced),
      discount: toNumber(values.discount),
      trade_asset_request: toBool(values.withTradeAssetRequest),
  
      customer_type: values.customerType || '',
      mode_of_payment: values.modeOfPayment || '',
      requested_payment_terms: values.requestedPaymentTerm || '',
      // send a DECIMAL to match DB schema
      requested_credit_line: toNumber(values.requestedCreditLineAmount),
      credit_line: toNumber(values.requestedCreditLineAmount),
      other_payment_terms: values.otherPaymentTerms || '',
  
      uploaded_documents: (values.uploadedDocs || []).map(d => ({
        id: d.id,
        attachment_type: d.attachment_type,
        field: d.field,
      })),
    }
  }

  // Save to backend API
  const saveGeneralInfo = async (values) => {
    const payload = mapFormDataToApi(values)
    const csrfToken = (typeof document !== 'undefined') 
      ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') 
      : undefined
    
    try {
      const res = await fetch('/api/general-info', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 
          'Content-Type': 'application/json', 
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {})
        },
        body: JSON.stringify(payload)
      })
      
      const json = await res.json()
      
      if (!res.ok) {
        console.error('Server response:', json)
        const message = json?.message || `Failed to save customer (status ${res.status})`
        const error = json?.error || json?.errors || ''
        const errorDetails = typeof error === 'string' ? error : JSON.stringify(error)
        const fullMessage = errorDetails 
          ? `${message}\n\nError details: ${errorDetails}`
          : message
        throw new Error(fullMessage)
      }

      if (json?.data?.doc_id) {
        form.setValue('docId', json.data.doc_id)
      }

      return json.data
    } catch (error) {
      console.error('Full error details:', error) // ADD THIS LINE
      throw error
    }
  }

  // Determine which fields to show based on type
  const isBillToParty = type === 'billtoparty';
  const isRegularCustomer = type === 'customer';

  return (
    <TooltipProvider>
      <div className={`min-h-screen transition-colors duration-200 ${
        theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'
      }`}>
      <div className="container mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 max-w-full">
        {/* Page Header */}
        <div className={`mb-4 sm:mb-6 lg:mb-8 p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 flex-shrink-0" />
              <h1 className={`text-xl sm:text-2xl font-bold transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                {headerTitle}
              </h1>
            </div>
            <Link 
              href={isPublic ? "/customer/login" : "/customers"}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400 w-fit"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{isPublic ? "Back to Login" : "Back to List"}</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
        </div>

        {/* Progress Steps */}
        <div className={`mb-4 sm:mb-6 lg:mb-8 p-3 sm:p-4 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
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

        {/* Form Content */}
        <div className={`p-4 sm:p-6 rounded-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
        }`}>
          <Form {...form}>
            <form
              onSubmit={(e) => {
                if (!isSubmitArmed) {
                  e.preventDefault()
                  return
                }
                setIsSubmitArmed(false)
                return form.handleSubmit(handleSubmit)(e)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && currentStep !== steps.length) {
                  e.preventDefault()
                }
              }}
              className="space-y-6 sm:space-y-8"
            >
            
            {/* Step 1: GENERAL INFORMATION */}
            {currentStep === 1 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                GENERAL INFORMATION
              </h3> 

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">

              {/* Show Bill-to-Party and Branch Name fields only for Bill-to-Party */}
              {isBillToParty && (
                <>
                  <FormField
                      control={form.control}
                      name="billToParty"
                      rules={{ 
                        required: "Bill-to-Party is required",
                        validate: (value) => value && value.trim().length > 0 || "Please select a Bill-to-Party"
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bill-to-Party *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter Bill-to-Party"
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
                      name="branchName"
                      rules={{ 
                        required: "Branch Name is required",
                        validate: (value) => value && value.trim().length > 0 || "Please select a Branch Name"
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch Name *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter Branch Name"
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
                </>
              )}

              {/* Show Company and Invoice Name fields only for regular customers */}
              {isRegularCustomer && (
                <>
                  <FormField
                    control={form.control}
                    name="company"
                    rules={{ 
                      required: "Company is required",
                      validate: (value) => value && value.trim().length > 0 || "Please select a company"
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className={`transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}>
                              <SelectValue placeholder="Select company" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {companies.map((company) => (
                              <SelectItem key={company.id} value={company.code || company.name}>
                                {company.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="invoiceName"
                    rules={{ 
                      required: "Invoice Name is required",
                      minLength: {
                        value: 2,
                        message: "Invoice Name must be at least 2 characters"
                      },
                      maxLength: {
                        value: 100,
                        message: "Invoice Name must not exceed 100 characters"
                      },
                      validate: (value) => {
                        if (!value || value.trim().length === 0) {
                          return "Invoice Name is required"
                        }
                        if (value.trim().length < 2) {
                          return "Invoice Name must be at least 2 characters"
                        }
                        return true
                      }
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Invoice Name *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter Invoice Name"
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
                </>
              )}

              <FormField
                  control={form.control}
                  name="businessStyle"
                  rules={{ 
                    required: "Business Style is required",
                    minLength: {
                      value: 2,
                      message: "Business Style must be at least 2 characters"
                    },
                    maxLength: {
                      value: 100,
                      message: "Business Style must not exceed 100 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Business Style is required"
                      }
                      if (value.trim().length < 2) {
                        return "Business Style must be at least 2 characters"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Style *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter Business Style"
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
                  rules={{ 
                    required: "Tax Identification Number is required",
                    pattern: {
                      value: /^\d{3}-\d{3}-\d{3}-\d{6}$/,
                      message: "TIN must be in format XXX-XXX-XXX-XXXXXX"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Tax Identification Number is required"
                      }
                      const cleanValue = value.replace(/[^0-9]/g, '')
                      if (cleanValue.length !== 15) {
                        return "TIN must be exactly 15 digits"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax Identification Number (TIN) *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="000-000-000-000000"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field}
                          onChange={(e) => {
                            let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                            if (value.length <= 15) { // Limit to 15 digits
                              // Format as XXX-XXX-XXX-XXXXXX
                              if (value.length > 9) {
                                value = value.substring(0, 3) + '-' + value.substring(3, 6) + '-' + value.substring(6, 9) + '-' + value.substring(9, 15);
                              } else if (value.length > 6) {
                                value = value.substring(0, 3) + '-' + value.substring(3, 6) + '-' + value.substring(6, 9);
                              } else if (value.length > 3) {
                                value = value.substring(0, 3) + '-' + value.substring(3, 6);
                              }
                              field.onChange(value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-16">
                <FormField
                  control={form.control}
                  name="openingHoursAm"
                  rules={{ 
                    required: "Opening Hours AM is required",
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Opening Hours AM is required"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Opening Hours (AM) *</FormLabel>
                      <FormControl>
                        <div className="w-32">
                          <Input 
                            type="time"
                            placeholder="Select AM Opening Hours"
                            className={`w-full transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                            }`}
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="deliveryDay"
                  rules={{ 
                    required: "Delivery Day is required",
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Delivery Day is required"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Day *</FormLabel>
                      <FormControl>
                        <div className="w-40">
                          <Input 
                            type="date"
                            placeholder="Select Delivery Day"
                            className={`w-full transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                            }`}
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Purchasing Department section header */}
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                Purchasing Department
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="contactPersonPd"
                  rules={{ 
                    required: "Contact Person is required",
                    minLength: {
                      value: 2,
                      message: "Contact Person name must be at least 2 characters"
                    },
                    maxLength: {
                      value: 100,
                      message: "Contact Person name must not exceed 100 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Contact Person is required"
                      }
                      if (value.trim().length < 2) {
                        return "Contact Person name must be at least 2 characters"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Person *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Contact person from Purchasing department/Buyer"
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
                  name="mobileNumberPd"
                  rules={{ 
                    required: "Mobile number is required",
                    pattern: {
                      value: /^\d{4}-\d{3}-\d{4}$/,
                      message: "Please enter a valid 11-digit mobile number (e.g., 0917-123-4567)"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Mobile number is required"
                      }
                      const cleanValue = value.replace(/[^0-9]/g, '')
                      if (cleanValue.length !== 11) {
                        return "Mobile number must be exactly 11 digits"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobile Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="0000-000-0000"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Remove all non-digits
                            const digits = value.replace(/\D/g, '');
                            
                            // Format with dashes if we have enough digits
                            let formatted = '';
                            if (digits.length > 0) {
                              formatted = digits.slice(0, 4);
                              if (digits.length > 4) {
                                formatted += '-' + digits.slice(4, 7);
                              }
                              if (digits.length > 7) {
                                formatted += '-' + digits.slice(7, 11);
                              }
                            }
                            
                            // Limit to 11 digits
                            if (digits.length <= 11) {
                              field.onChange(formatted);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emailAddressPd"
                  rules={{ 
                    required: "Email Address is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Please enter a valid email address"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Email Address is required"
                      }
                      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
                      if (!emailRegex.test(value)) {
                        return "Please enter a valid email address"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address *</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="example@company.com"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field}
                          onChange={(e) => {
                            let value = e.target.value.toLowerCase().trim();
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>


              {/* Accounting Department section header */}
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                Accounting Department
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="contactPersonAd"
                  rules={{ 
                    required: "Contact Person is required",
                    minLength: {
                      value: 2,
                      message: "Contact Person name must be at least 2 characters"
                    },
                    maxLength: {
                      value: 100,
                      message: "Contact Person name must not exceed 100 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Contact Person is required"
                      }
                      if (value.trim().length < 2) {
                        return "Contact Person name must be at least 2 characters"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Person *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Contact person from Accounting department/Owner"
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
                  name="mobileNumberAd"
                  rules={{ 
                    required: "Mobile number is required",
                    pattern: {
                      value: /^\d{4}-\d{3}-\d{4}$/,
                      message: "Please enter a valid 11-digit mobile number (e.g., 0917-123-4567)"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Mobile number is required"
                      }
                      const cleanValue = value.replace(/[^0-9]/g, '')
                      if (cleanValue.length !== 11) {
                        return "Mobile number must be exactly 11 digits"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobile Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="0000-000-0000"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Remove all non-digits
                            const digits = value.replace(/\D/g, '');
                            
                            // Format with dashes if we have enough digits
                            let formatted = '';
                            if (digits.length > 0) {
                              formatted = digits.slice(0, 4);
                              if (digits.length > 4) {
                                formatted += '-' + digits.slice(4, 7);
                              }
                              if (digits.length > 7) {
                                formatted += '-' + digits.slice(7, 11);
                              }
                            }
                            
                            // Limit to 11 digits
                            if (digits.length <= 11) {
                              field.onChange(formatted);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emailAddressAd"
                  rules={{ 
                    required: "Email Address is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Please enter a valid email address"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Email Address is required"
                      }
                      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
                      if (!emailRegex.test(value)) {
                        return "Please enter a valid email address"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address *</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="example@company.com"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          {...field}
                          onChange={(e) => {
                            let value = e.target.value.toLowerCase().trim();
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>




              
              <div className={`grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 rounded-lg border shadow-sm p-4 sm:p-5 ${theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}`}>
              {/* Address section header with toggle button */}
              <div className="lg:col-span-12 flex justify-between items-center mb-2">
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                 Shipping Address 
                </h3>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setShowOptionalAddress(v => !v)}
                      className={`inline-flex items-center px-3 py-2 rounded border text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark'
                          ? 'bg-slate-700 border-slate-600 text-slate-100 hover:bg-slate-600'
                          : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {showOptionalAddress ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{showOptionalAddress ? 'Hide' : 'Street 2/District'}</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="lg:col-span-8">
                <FormField
                  control={form.control}
                  name="streetAddressSA"
                  rules={{ 
                    required: "Street Address is required",
                    minLength: {
                      value: 5,
                      message: "Street Address must be at least 5 characters"
                    },
                    maxLength: {
                      value: 200,
                      message: "Street Address must not exceed 200 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Street Address is required"
                      }
                      if (value.trim().length < 5) {
                        return "Street Address must be at least 5 characters"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter Street Address"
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

              <div className="lg:col-span-4">
                <FormField
                  control={form.control}
                  name="HouseNumberSA"
                  rules={{ 
                    required: "House number is required",
                    minLength: {
                      value: 1,
                      message: "House number is required"
                    },
                    maxLength: {
                      value: 20,
                      message: "House number must not exceed 20 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "House number is required"
                      }
                      return true
                    }
                  }}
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

            

              {showOptionalAddress && (
                <>
                  <div className="lg:col-span-6">
                    <FormField
                      control={form.control}
                      name="street2AddressSA"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Street 2</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter Street 2 Address"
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

                  <div className="lg:col-span-6">
                    <FormField
                      control={form.control}
                      name="districtSA"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>District</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter District"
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
                </>
              )}


              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="PostalCodeSA"
                  rules={{ 
                    required: "Postal code is required",
                    pattern: {
                      value: /^\d{4}$/,
                      message: "Postal code must be exactly 4 digits"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Postal code is required"
                      }
                      if (!/^\d{4}$/.test(value)) {
                        return "Postal code must be exactly 4 digits"
                      }
                      return true
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter 4-digit Postal Code"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          maxLength={4}
                          onKeyPress={(e) => {
                            // Only allow numeric input
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>


              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="CitySA"
                  rules={{ 
                    required: "City is required",
                    minLength: {
                      value: 2,
                      message: "City must be at least 2 characters"
                    },
                    maxLength: {
                      value: 50,
                      message: "City must not exceed 50 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "City is required"
                      }
                      if (value.trim().length < 2) {
                        return "City must be at least 2 characters"
                      }
                      return true
                    }
                  }}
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
              </div>

              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="CountrySA"
                  rules={{ 
                    required: "Country is required",
                    minLength: {
                      value: 2,
                      message: "Country must be at least 2 characters"
                    },
                    maxLength: {
                      value: 50,
                      message: "Country must not exceed 50 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Country is required"
                      }
                      if (value.trim().length < 2) {
                        return "Country must be at least 2 characters"
                      }
                      return true
                    }
                  }}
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
              </div>

              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="RegionSA"
                  rules={{ 
                    required: "Region is required",
                    minLength: {
                      value: 2,
                      message: "Region must be at least 2 characters"
                    },
                    maxLength: {
                      value: 50,
                      message: "Region must not exceed 50 characters"
                    },
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Region is required"
                      }
                      if (value.trim().length < 2) {
                        return "Region must be at least 2 characters"
                      }
                      return true
                    }
                  }}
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

                <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
             
              </h3>

              <div className="lg:col-span-12 flex justify-between items-center mb-2">
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>
                  Billing Address 
                </h3>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setShowOptionalAddress2(v => !v)}
                      className={`inline-flex items-center px-3 py-2 rounded border text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark'
                          ? 'bg-slate-700 border-slate-600 text-slate-100 hover:bg-slate-600'
                          : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {showOptionalAddress2 ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{showOptionalAddress2 ? 'Hide' : 'Street 2/District'}</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="lg:col-span-8">
                <FormField
                  control={form.control}
                  name="streetAddressBA"
                  // rules={{ required: "Street Address is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter Street Address"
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

              <div className="lg:col-span-4">
                <FormField
                  control={form.control}
                  name="HouseNumberBA"
                  // rules={{ required: "House number is required" }}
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

              {showOptionalAddress2 && (
                <>
                  <div className="lg:col-span-6">
                    <FormField
                      control={form.control}
                      name="street2AddressBA"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Street 2</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter Street 2 Address"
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

                  <div className="lg:col-span-6">
                    <FormField
                      control={form.control}
                      name="districtBA"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>District</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter District"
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
                </>
              )}

              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="PostalCodeBA"
                  rules={{ 
                    required: "Postal code is required",
                    pattern: {
                      value: /^\d{4}$/,
                      message: "Postal code must be exactly 4 digits"
                    }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter 4-digit Postal Code"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                          maxLength={4}
                          onKeyPress={(e) => {
                            // Only allow numeric input
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="CityBA"
                  // rules={{ required: "City is required" }}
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
              </div>

              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="CountryBA"
                  // rules={{ required: "Country is required" }}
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
              </div>

              <div className="lg:col-span-3">
                <FormField
                  control={form.control}
                  name="RegionBA"
                  // rules={{ required: "Region is required" }}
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
                  name="division"
                  // rules={{ required: "Division is required" }}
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
                            <SelectValue placeholder={loadingDivisions ? "Loading divisions..." : "Select division"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {divisionOptions.map((division) => (
                            <SelectItem key={division.id} value={division.ref_id}>
                              {division.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="distributionChannel"
                  // rules={{ required: "Distribution channel is required" }}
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
                          {distributionChannels.map((channel) => (
                            <SelectItem key={channel.id} value={channel.name}>
                              {channel.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                /> 

                <FormField
                  control={form.control}
                  name="customerGroup"
                  // rules={{ required: "Customer group is required" }}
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
                            <SelectValue placeholder={loadingCustomerGroups ? "Loading customer groups..." : "Select customer group"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {customerGroups.map((customerGroup) => (
                            <SelectItem key={customerGroup.id} value={customerGroup.code}>
                              {customerGroup.name}
                            </SelectItem>
                          ))}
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
                  // rules={{ required: "Sales office is required" }}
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
                            <SelectValue placeholder={loadingSalesOffices ? "Loading sales offices..." : "Select sales office"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {salesOffices.map((salesOffice) => (
                            <SelectItem key={salesOffice.id} value={salesOffice.code}>
                              {salesOffice.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                

                <FormField
                  control={form.control}
                  name="salesGroup"
                  // rules={{ required: "Sales Group is required" }}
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
                            <SelectValue placeholder={loadingSalesGroups ? "Loading sales groups..." : "Select sales group"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {salesGroups.map((group) => (
                            <SelectItem key={group.id} value={group.code}>
                              {group.name}
                            </SelectItem>
                          ))}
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
                  name="salesAgent"
                  // rules={{ required: "Sales Agent is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Agent *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder={loadingSalesAgents ? "Loading sales agents..." : "Select Sales Agent"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {salesAgents.map((agent) => (
                            <SelectItem key={agent.id} value={agent.code}>
                              {agent.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              <FormField
                control={form.control}
                name="pricegroup"
                // rules={{ required: "Price group is required" }}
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
                          <SelectValue placeholder={loadingPriceGroups ? "Loading price groups..." : "Select price group"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {priceGroups.map((pg) => (
                          <SelectItem key={pg.id} value={pg.code}>
                            {pg.name}
                          </SelectItem>
                        ))}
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
                name="custpriceproced"
                // rules={{ required: "Customer price procedure is required" }}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox 
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'text-slate-100' 
                            : 'text-slate-900'
                        }`}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className={`transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'text-slate-200' 
                          : 'text-slate-800'
                      }`}>
                        With trade Discount? 
                      </FormLabel>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />   

              {form.watch("custpriceproced") && (
                <>
                  <FormField
                    control={form.control}
                    name="discount"
                    // rules={{ required: "Discount is required" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Discount *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="0"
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
                        <FormLabel>Signed Trade Discount Agreement *</FormLabel>
                        <FormControl>
                          <>
                            {/* hidden native input */}
                            <Input 
                              id="file_tradeDiscountAgreement"
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                              onChange={(e) => handleFileUpload('tradeDiscountAgreement', e.target.files[0])}
                              className="hidden"
                            />

{(() => {
  const docs = form.watch('uploadedDocs') || []
  const doc = docs.find(d => d.field === 'tradeDiscountAgreement')

  return (
    <div className="flex items-center gap-3 w-full">
      <Button
        type="button"
        variant="outline"
        onClick={() => document.getElementById('file_tradeDiscountAgreement')?.click()}
        className="gap-2"
      >
        Choose File
        <Upload className="h-4 w-4 text-slate-500" />
      </Button>

      {doc ? (
        <span className="text-sm text-green-600 dark:text-green-400">
          Uploaded: {doc.original_name || doc.attachment_name}
        </span>
      ) : (
        <span className="text-sm text-slate-500">No file uploaded</span>
      )}

      {doc && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => clearUploadedFile('tradeDiscountAgreement', 'file_tradeDiscountAgreement')}
          className="ml-auto text-slate-500 hover:text-slate-700"
        >
          Clear
        </Button>
      )}
    </div>
  )
})()}
                          </>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              <FormField
                control={form.control}
                name="withTradeAssetRequest"
                // rules={{ required: "Trade Asset Request is required" }}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox 
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className={`transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'text-slate-100' 
                            : 'text-slate-900'
                        }`}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className={`transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'text-slate-200' 
                          : 'text-slate-800'
                      }`}>
                        With Trade Asset Request? 
                      </FormLabel>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />   

              {!form.watch("withTradeAssetRequest") && (
                <>
                  <FormField
                    control={form.control}
                    name="tradeAssetAgreement"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trade Asset Agreement *</FormLabel>
                        <FormControl>
                          <>
                            <Input
                              id="file_tradeAssetAgreement"
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                              onChange={(e) => handleFileUpload('tradeAssetAgreement', e.target.files[0])}
                              className="hidden"
                            />
                            <div className="flex items-center gap-3">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => document.getElementById('file_tradeAssetAgreement')?.click()}
                                className="gap-2"
                              >
                                Choose File
                                <Upload className="h-4 w-4 text-slate-500" />
                              </Button>
                              {(() => {
                                const docs = form.watch('uploadedDocs') || []
                                const doc = docs.find(d => d.field === 'tradeAssetAgreement')
                                return (
                                  <>
                                    {/* <Button
                                      type="button"
                                      variant="secondary"
                                      onClick={() => openPreview('tradeAssetAgreement')}
                                      disabled={!doc}
                                    >
                                      Preview
                                    </Button> */}
                                    <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                      {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                    </span>
                                    {doc && (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => clearUploadedFile('tradeAssetAgreement', 'file_tradeAssetAgreement')}
                                        className="ml-auto text-slate-500 hover:text-slate-700"
                                      >
                                        Clear
                                      </Button>
                                    )}
                                  </>
                                )
                              })()}
                            </div>
                          </>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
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
                  // rules={{ required: "Customer Type is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder={loadingCustomerTypes ? "Loading customer types..." : "Select Customer Type"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {customerTypes.map((ct) => (
                            <SelectItem key={ct.id} value={ct.code}>
                              {ct.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="modeOfPayment"
                  // rules={{ required: "Mode of Payment is required" }}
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
                            <SelectValue placeholder={loadingPriceGroups ? "Loading..." : "Select Mode of Payment"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {modeOfPayments?.map((mop) => (
                            <SelectItem key={mop.id} value={mop.code}>
                              {mop.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />   
              </div>

              

              <FormField
                  control={form.control}
                  name="requestedPaymentTerm"
                  // rules={{ required: "Requested payment terms is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Requested Payment Terms *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`w-64 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                            }`}>
                            <SelectValue placeholder={loadingRequestedPaymentTerms ? "Loading..." : "Select Payment Terms"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {requestedPaymentTerms.map((t) => (
                            <SelectItem key={t.id} value={t.code}>{t.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                
                {form.watch('requestedPaymentTerm') !== 'RPYMNTT-04' && form.watch('requestedPaymentTerm') !== 'RPYMNTT-05' && (
                  <>
                    <FormField
                      control={form.control}
                      name="requestedCreditLine"
                      // rules={{ required: "Requested credit line is required" }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Requested Credit Line *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className={`w-64 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100' 
                                  : 'bg-white border-slate-300 text-slate-900'
                              }`}>
                                <SelectValue placeholder={loadingRequestedCreditLines ? "Loading..." : "Select Credit Line"} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {requestedCreditLines.map((t) => (
                                <SelectItem key={t.id} value={t.code}>{t.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="requestedCreditLineAmount"
                      rules={{ 
                        required: "Credit Line Amount is required",
                        validate: (v) => {
                          if (!v || v.trim() === '') {
                            return "Credit Line Amount is required"
                          }
                          const digits = String(v || '').replace(/[^0-9]/g, '')
                          return digits.length > 0 || "Please enter a valid amount"
                        }
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Credit Line Amount *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter amount"
                              inputMode="decimal"
                              className={`w-64 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                              }`}
                              value={field.value}
                              onChange={(e) => {
                                const formatted = formatAccountingInput(e.target.value)
                                field.onChange(formatted)
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}


                  {form.watch('requestedPaymentTerm') !== 'RPYMNTT-05' && (
                                        <FormField
                                        control={form.control}
                                        name="customerCreditRecommendationForm"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Customer Credit Recommendation Form *</FormLabel>
                                            <FormControl>
                                              <>
                                                <Input
                                                  id="file_customerCreditRecommendationForm"
                                                  type="file"
                                                  accept=".pdf,.jpg,.jpeg,.png"
                                                  onChange={(e) => handleFileUpload('customerCreditRecommendationForm', e.target.files[0])}
                                                  className="hidden"
                                                />
                  
                                                <div className="flex flex-col gap-2">
                                                  <div className="flex items-center gap-3">
                                                    <Button
                                                      type="button"
                                                      variant="outline"
                                                      onClick={() => document.getElementById('file_customerCreditRecommendationForm')?.click()}
                                                      className="gap-2"
                                                    >
                                                      Choose File
                                                      <Upload className="h-4 w-4 text-slate-500" />
                                                    </Button>
                  
                                                    {(() => {
                                                      const docs = form.watch('uploadedDocs') || []
                                                      const doc = docs.find(d => d.field === 'customerCreditRecommendationForm')
                                                      return (
                                                        <>
                                                          {/* <Button
                                                            type="button"
                                                            variant="secondary"
                                                            onClick={() => openPreview('customerCreditRecommendationForm')}
                                                            disabled={!doc}
                                                          >
                                                            Preview
                                                          </Button> */}
                                                         <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                                          {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                                        </span>
                                                        {doc && (
                                                          <Button
                                                            type="button"
                                                            variant="ghost"
                                                            onClick={() => clearUploadedFile('customerCreditRecommendationForm', 'file_customerCreditRecommendationForm')}
                                                            className="text-slate-500 hover:text-slate-700"
                                                          >
                                                            Clear
                                                          </Button>
                                                        )}
                                                        </>
                                                      )
                                                    })()}
                                                  </div>
                  
                                                  <p className="text-sm text-slate-500">
                                                    Please attach a signed and approved CCRF. Approvers depend on the requested credit limit amount.
                                                  </p>
                                                </div>
                                              </>
                                            </FormControl>
                                            <FormMessage />
                                          </FormItem>
                                        )}
                                      />
                  )}

                  {/* OTHER PAYMENT TERMS */}
                  {form.watch('requestedPaymentTerm') === 'RPYMNTT-05' && (
                    <FormField
                      control={form.control}
                      name="otherPaymentTerms"
                      rules={{ 
                        required: "Other payment terms is required",
                        validate: (v) => {
                          const digits = String(v || '').replace(/[^0-9]/g, '')
                          return digits.length > 0 || "Please enter a valid answer"
                        }
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Other Payment Terms *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter answer"
                              inputMode="text"
                              pattern="[a-zA-Z0-9]*"
                              className={`w-64 transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                              }`}
                              value={field.value}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/[^0-9]/g, '')
                                const formatted = digits ? Number(digits).toLocaleString('en-US') : ''
                                field.onChange(formatted)
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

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

              {/* Optional: shipping options often live here, but you already collect these in Sales Information */}
              {/* deliveringPlant / shippingConditions are already in Step 2 */}
            </div>
            )}

            {/* Step 4: SHIPPING INFORMATION */}
            {currentStep === 4 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                BASIC (MINIMUM) DOCUMENTARY REQUIREMENTS
                <p className={`text-sm ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      File number limit: 5
                      Single file size limit: 100MB
                    Allowed file types: Word, Excel, PPT, PDF, Image, Video, Audio
                    </p>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              <FormField
                  control={form.control}
                  name="customerBusinessType"
                  // rules={{ required: "Credit control area is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Business Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select Customer Business Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cash">Reseller</SelectItem>
                          <SelectItem value="check">Sole Proprietor</SelectItem>
                          <SelectItem value="bank_transfer">Partnership or Corporation</SelectItem>   
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />         
              </div>

              
              <div className="space-y-4">
                {/* RESELLER FIELDS */}
                {form.watch('customerBusinessType') === 'cash' && (
                  <>
                    <FormField
                      control={form.control}
                      name="bir2303Form"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certificate of Registration (BIR Form 2303) or Tax Identification Number ID</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_bir2303Form"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('bir2303Form', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => document.getElementById('file_bir2303Form')?.click()}
                                  className="gap-2"
                                >
                                  Choose File
                                  <Upload className="h-4 w-4 text-slate-500" />
                                </Button>
                                {(() => {
                                  const docs = form.watch('uploadedDocs') || []
                                  const doc = docs.find(d => d.field === 'bir2303Form')
                                  return (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => openPreview('bir2303Form')}
                                        disabled={!doc}
                                      >
                                        Preview
                                      </Button>
                                      <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                        {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                      </span>
                                      {doc && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          onClick={() => clearUploadedFile('bir2303Form', 'file_bir2303Form')}
                                          className="text-slate-500 hover:text-slate-700"
                                        >
                                          Clear
                                        </Button>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="validIds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>2 Valid IDs</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_validIds"
                                type="file"
                                multiple
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleMultipleFileUpload('validIds', e.target.files)}
                                className="hidden"
                              />
                                                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('file_validIds')?.click()}
                                    className="gap-2"
                                  >
                                    Choose Files
                                    <Upload className="h-4 w-4 text-slate-500" />
                                  </Button>
                                  {(() => {
                                    const docs = form.watch('uploadedDocs') || []
                                    const validIdDocs = docs.filter(d => d.field === 'validIds')
                                    return (
                                      <div className="flex items-center gap-3">
                                        <span className={`text-sm whitespace-nowrap ${validIdDocs.length > 0 ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                          {validIdDocs.length > 0 
                                            ? `Uploaded: ${validIdDocs.length} file(s)` 
                                            : 'No files uploaded'
                                          }
                                        </span>
                                        {validIdDocs.length > 0 && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                              const prev = form.getValues()?.uploadedDocs || []
                                              const filtered = prev.filter(d => d.field !== 'validIds')
                                              form.setValue('uploadedDocs', filtered)
                                              const input = document.getElementById('file_validIds')
                                              if (input) input.value = ''
                                            }}
                                            className="text-slate-500 hover:text-slate-700 shrink-0"
                                          >
                                            Clear All
                                          </Button>
                                        )}
                                      </div>
                                    )
                                  })()}
                                </div>
                                <p className="text-sm text-slate-500">
                                  with 3 signatures of Owner and authorized signatory/ies
                                </p>
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="proofOfLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proof of Location of Business Office and Delivery</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_proofOfLocation"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('proofOfLocation', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('file_proofOfLocation')?.click()}
                                    className="gap-2"
                                  >
                                    Choose File
                                    <Upload className="h-4 w-4 text-slate-500" />
                                  </Button>
                                  {(() => {
                                    const docs = form.watch('uploadedDocs') || []
                                    const doc = docs.find(d => d.field === 'proofOfLocation')
                                    return (
                                      <>
                                        <Button
                                          type="button"
                                          variant="secondary"
                                          onClick={() => openPreview('proofOfLocation')}
                                          disabled={!doc}
                                        >
                                          Preview
                                        </Button>
                                        <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                          {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                        </span>
                                        {doc && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => clearUploadedFile('proofOfLocation', 'file_proofOfLocation')}
                                            className="text-slate-500 hover:text-slate-700"
                                          >
                                            Clear
                                          </Button>
                                        )}
                                      </>
                                    )
                                  })()}
                                </div>
                                <p className="text-sm text-slate-500">
                                  ie. Google Location Map and Photos of premises inside and outside with our Sales Agent
                                </p>
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {/* SOLE PROPRIETOR FIELDS */}
                {form.watch('customerBusinessType') === 'check' && (
                  <>
                    <FormField
                      control={form.control}
                      name="bir2303FormDuplicate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certificate of Registration (BIR Form 2303)</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_bir2303FormDuplicate"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('bir2303FormDuplicate', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => document.getElementById('file_bir2303FormDuplicate')?.click()}
                                  className="gap-2"
                                >
                                  Choose File
                                  <Upload className="h-4 w-4 text-slate-500" />
                                </Button>
                                {(() => {
                                  const docs = form.watch('uploadedDocs') || []
                                  const doc = docs.find(d => d.field === 'bir2303FormDuplicate')
                                  return (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => openPreview('bir2303FormDuplicate')}
                                        disabled={!doc}
                                      >
                                        Preview
                                      </Button>
                                      <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                        {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                      </span>
                                      {doc && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          onClick={() => clearUploadedFile('bir2303FormDuplicate', 'file_bir2303FormDuplicate')}
                                          className="text-slate-500 hover:text-slate-700"
                                        >
                                          Clear
                                        </Button>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="validIds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>2 Valid IDs</FormLabel>
                          <FormControl>
                            <>
                            <Input
                                id="file_validIds_spouse"
                                type="file"
                                multiple
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleMultipleFileUpload('validIds', e.target.files)}
                                className="hidden"
                              />
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('file_validIds_spouse')?.click()}
                                    className="gap-2"
                                  >
                                    Choose Files
                                    <Upload className="h-4 w-4 text-slate-500" />
                                  </Button>
                                  {(() => {
                                    const docs = form.watch('uploadedDocs') || []
                                    const validIdDocs = docs.filter(d => d.field === 'validIds')
                                    return (
                                      <div className="flex items-center gap-3">
                                        <span className={`text-sm whitespace-nowrap ${validIdDocs.length > 0 ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                          {validIdDocs.length > 0 
                                            ? `Uploaded: ${validIdDocs.length} file(s)` 
                                            : 'No files uploaded'
                                          }
                                        </span>
                                        {validIdDocs.length > 0 && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                              const prev = form.getValues()?.uploadedDocs || []
                                              const filtered = prev.filter(d => d.field !== 'validIds')
                                              form.setValue('uploadedDocs', filtered)
                                              const input = document.getElementById('file_validIds_spouse')
                                              if (input) input.value = ''
                                            }}
                                            className="text-slate-500 hover:text-slate-700 shrink-0"
                                          >
                                            Clear All
                                          </Button>
                                        )}
                                      </div>
                                    )
                                  })()}
                                </div>
                                <p className="text-sm text-slate-500">
                                  with 3 signatures of Owner, Spouse and authorized signatory/ies
                                </p>
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="signedPaw"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Signed PAW</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_signedPaw"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('signedPaw', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('file_signedPaw')?.click()}
                                    className="gap-2"
                                  >
                                    Choose File
                                    <Upload className="h-4 w-4 text-slate-500" />
                                  </Button>

                                  {(() => {
                                    const docs = form.watch('uploadedDocs') || []
                                    const doc = docs.find(d => d.field === 'signedPaw')
                                    return (
                                      <>
                                        <Button
                                          type="button"
                                          variant="secondary"
                                          onClick={() => openPreview('signedPaw')}
                                          disabled={!doc}
                                        >
                                          Preview
                                        </Button>
                                        <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                          {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                        </span>
                                        {doc && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => clearUploadedFile('signedPaw', 'file_signedPaw')}
                                            className="text-slate-500 hover:text-slate-700"
                                          >
                                            Clear
                                          </Button>
                                        )}
                                      </>
                                    )
                                  })()}
                                </div>

                                <p className="text-sm text-slate-500">
                                  ie. Google Location Map and Photos of premises inside and outside with our Sales Agent
                                </p>
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="writtenEndorsement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Written Endorsement</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_writtenEndorsement"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('writtenEndorsement', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('file_writtenEndorsement')?.click()}
                                    className="gap-2"
                                  >
                                    Choose File
                                    <Upload className="h-4 w-4 text-slate-500" />
                                  </Button>
                                  {(() => {
                                    const docs = form.watch('uploadedDocs') || []
                                    const doc = docs.find(d => d.field === 'writtenEndorsement')
                                    return (
                                      <>
                                        <Button
                                          type="button"
                                          variant="secondary"
                                          onClick={() => openPreview('writtenEndorsement')}
                                          disabled={!doc}
                                        >
                                          Preview
                                        </Button>
                                        <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                          {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                        </span>
                                        {doc && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => clearUploadedFile('writtenEndorsement', 'file_writtenEndorsement')}
                                            className="text-slate-500 hover:text-slate-700"
                                          >
                                            Clear
                                          </Button>
                                        )}
                                      </>
                                    )
                                  })()}
                                </div>
                                <p className="text-sm text-slate-500">
                                  signed by the registered owner assigning the authorized signatory (if different from registered owner)
                                </p>
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="businessPermit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Permit</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_businessPermit"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('businessPermit', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => document.getElementById('file_businessPermit')?.click()}
                                  className="gap-2"
                                >
                                  Choose File
                                  <Upload className="h-4 w-4 text-slate-500" />
                                </Button>
                                {(() => {
                                  const docs = form.watch('uploadedDocs') || []
                                  const doc = docs.find(d => d.field === 'businessPermit')
                                  return (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => openPreview('businessPermit')}
                                        disabled={!doc}
                                      >
                                        Preview
                                      </Button>
                                      <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                        {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                      </span>
                                      {doc && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          onClick={() => clearUploadedFile('businessPermit', 'file_businessPermit')}
                                          className="text-slate-500 hover:text-slate-700"
                                        >
                                          Clear
                                        </Button>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {/* PARTNERSHIP OR CORPORATION FIELDS */}
                {form.watch('customerBusinessType') === 'bank_transfer' && (
                  <>
                                        <FormField
                      control={form.control}
                      name="bir2303FormDuplicate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Certificate of Registration (BIR Form 2303)</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_bir2303FormDuplicate_2"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('bir2303FormDuplicate', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => document.getElementById('file_bir2303FormDuplicate_2')?.click()}
                                  className="gap-2"
                                >
                                  Choose File
                                  <Upload className="h-4 w-4 text-slate-500" />
                                </Button>
                                {(() => {
                                  const docs = form.watch('uploadedDocs') || []
                                  const doc = docs.find(d => d.field === 'bir2303FormDuplicate')
                                  return (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => openPreview('bir2303FormDuplicate')}
                                        disabled={!doc}
                                      >
                                        Preview
                                      </Button>
                                      <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                        {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                      </span>
                                      {doc && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          onClick={() => clearUploadedFile('bir2303FormDuplicate', 'file_bir2303FormDuplicate_2')}
                                          className="text-slate-500 hover:text-slate-700"
                                        >
                                          Clear
                                        </Button>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="proofOfLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proof of Location of Business Office and Delivery</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_proofOfLocation_2"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('proofOfLocation', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => document.getElementById('file_proofOfLocation_2')?.click()}
                                    className="gap-2"
                                  >
                                    Choose File
                                    <Upload className="h-4 w-4 text-slate-500" />
                                  </Button>
                                  {(() => {
                                    const docs = form.watch('uploadedDocs') || []
                                    const doc = docs.find(d => d.field === 'proofOfLocation')
                                    return (
                                      <>
                                        <Button
                                          type="button"
                                          variant="secondary"
                                          onClick={() => openPreview('proofOfLocation')}
                                          disabled={!doc}
                                        >
                                          Preview
                                        </Button>
                                        <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                          {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                        </span>
                                        {doc && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => clearUploadedFile('proofOfLocation', 'file_proofOfLocation_2')}
                                            className="text-slate-500 hover:text-slate-700"
                                          >
                                            Clear
                                          </Button>
                                        )}
                                      </>
                                    )
                                  })()}
                                </div>
                                <p className="text-sm text-slate-500">
                                  Kindly attached PAW subject to GTN 
                                </p>
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="articleOfPartnership"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Article of Partnership or Incorporation</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_articleOfPartnership"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('articleOfPartnership', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => document.getElementById('file_articleOfPartnership')?.click()}
                                  className="gap-2"
                                >
                                  Choose File
                                  <Upload className="h-4 w-4 text-slate-500" />
                                </Button>
                                {(() => {
                                  const docs = form.watch('uploadedDocs') || []
                                  const doc = docs.find(d => d.field === 'articleOfPartnership')
                                  return (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => openPreview('articleOfPartnership')}
                                        disabled={!doc}
                                      >
                                        Preview
                                      </Button>
                                      <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                        {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                      </span>
                                      {doc && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          onClick={() => clearUploadedFile('articleOfPartnership', 'file_articleOfPartnership')}
                                          className="text-slate-500 hover:text-slate-700"
                                        >
                                          Clear
                                        </Button>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="businessPermit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Permit</FormLabel>
                          <FormControl>
                            <>
                              <Input
                                id="file_businessPermit_2"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFileUpload('businessPermit', e.target.files[0])}
                                className="hidden"
                              />
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => document.getElementById('file_businessPermit_2')?.click()}
                                  className="gap-2"
                                >
                                  Choose File
                                  <Upload className="h-4 w-4 text-slate-500" />
                                </Button>
                                {(() => {
                                  const docs = form.watch('uploadedDocs') || []
                                  const doc = docs.find(d => d.field === 'businessPermit')
                                  return (
                                    <>
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => openPreview('businessPermit')}
                                        disabled={!doc}
                                      >
                                        Preview
                                      </Button>
                                      <span className={`text-sm ${doc ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`}>
                                        {doc ? `Uploaded: ${doc.original_name || doc.attachment_name}` : 'No file uploaded'}
                                      </span>
                                      {doc && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          onClick={() => clearUploadedFile('businessPermit', 'file_businessPermit_2')}
                                          className="text-slate-500 hover:text-slate-700"
                                        >
                                          Clear
                                        </Button>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                            </>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </div>
            </div>
            )}

            {/* Step 5: BIR 2303 FORM Upload */}
            {currentStep === 5 && (
            <div className="space-y-4 sm:space-y-6">
              <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
              }`}>
                Documents
              </h3>
              
              <FormField
                control={form.control}
                name="bir2303Form"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Documents</FormLabel>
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
                        type="button" 
                        disabled={isSubmitting}
                        onClick={() => {
                          setShowConfirmModal(true)
                          return
                        }}
                        className="gap-2 w-full sm:w-auto"
                      >
                        <Save className="h-4 w-4" />
                        {isSubmitting ? 'Creating...' : 'Register Customer'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </div>
        {/* Confirmation Modal */}
        <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle>Confirm Customer Registration</DialogTitle>
              <DialogDescription>
                Please review all the information before submitting
              </DialogDescription>
            </DialogHeader>
            
            {/* Preview Content */}
            <div className="overflow-y-auto flex-1 pr-2 -mr-2">
              {(() => {
                const formValues = form.getValues()
                
                // Helper function to get display name from code
                const getDisplayName = (code, options, codeField = 'code') => {
                  if (!code) return 'N/A'
                  const option = options.find(opt => opt[codeField] === code || opt.code === code || opt.ref_id === code)
                  return option ? option.name : code
                }
                
                // Helper function to format address
                const formatAddress = (street, street2, district, houseNumber, postalCode, city, country, region) => {
                  const parts = []
                  if (houseNumber) parts.push(houseNumber)
                  if (street) parts.push(street)
                  if (street2) parts.push(street2)
                  if (district) parts.push(district)
                  if (city) parts.push(city)
                  if (region) parts.push(region)
                  if (postalCode) parts.push(postalCode)
                  if (country) parts.push(country)
                  return parts.length > 0 ? parts.join(', ') : 'N/A'
                }
                
                // Helper function to get uploaded documents count
                const getUploadedDocsCount = (fieldName) => {
                  const docs = formValues.uploadedDocs || []
                  return docs.filter(d => d.field === fieldName).length
                }
                const getUploadedDocNames = (fieldName) => {
                  const docs = formValues.uploadedDocs || []
                  return docs
                    .filter(d => d.field === fieldName)
                    .map(d => d.original_name || d.attachment_name || 'Uploaded document')
                }
                const getDocStatusDisplay = (fieldName, { showCount = false } = {}) => {
                  const names = getUploadedDocNames(fieldName)
                  if (!names.length) {
                    return {
                      text: 'Not uploaded',
                      className: 'text-slate-500 dark:text-slate-400',
                    }
                  }
                  const label = showCount ? `${names.length} file(s): ` : ''
                  return {
                    text: `${label}${names.join(', ')}`,
                    className: 'text-green-600 dark:text-green-400',
                  }
                }
                const renderDocStatus = (fieldName, options) => {
                  const { text, className } = getDocStatusDisplay(fieldName, options)
                  return <span className={className}>{text}</span>
                }
                
                return (
                  <div className={`space-y-6 mt-4 ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>
                    {/* General Information */}
                    <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <h3 className={`text-lg font-semibold mb-4 pb-2 border-b ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        General Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {isRegularCustomer && (
                          <>
                            <div>
                              <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Company:</span>
                              <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                                {getDisplayName(formValues.company, companies, 'code') || formValues.company || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Invoice Name:</span>
                              <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                                {formValues.invoiceName || 'N/A'}
                              </p>
                            </div>
                          </>
                        )}
                        {isBillToParty && (
                          <>
                            <div>
                              <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Bill-to-Party:</span>
                              <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                                {formValues.billToParty || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Branch Name:</span>
                              <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                                {formValues.branchName || 'N/A'}
                              </p>
                            </div>
                          </>
                        )}
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Business Style:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {formValues.businessStyle || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Tax Identification Number:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {formValues.taxIdentificationNumber || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Opening Hours (AM):</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {formValues.openingHoursAm || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Delivery Day:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {formValues.deliveryDay || 'N/A'}
                          </p>
                        </div>
                      </div>
                      
                      {/* Purchasing Department */}
                      <div className={`mt-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        <h4 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Purchasing Department</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Contact Person:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                              {formValues.contactPersonPd || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Mobile Number:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                              {formValues.mobileNumberPd || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Email Address:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                              {formValues.emailAddressPd || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Accounting Department */}
                      <div className={`mt-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        <h4 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Accounting Department</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Contact Person:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                              {formValues.contactPersonAd || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Mobile Number:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                              {formValues.mobileNumberAd || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Email Address:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                              {formValues.emailAddressAd || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Shipping Address */}
                      <div className={`mt-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        <h4 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Shipping Address</h4>
                        <p className={`text-sm px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                          {formatAddress(
                            formValues.streetAddressSA,
                            formValues.street2AddressSA,
                            formValues.districtSA,
                            formValues.HouseNumberSA,
                            formValues.PostalCodeSA,
                            formValues.CitySA,
                            formValues.CountrySA,
                            formValues.RegionSA
                          )}
                        </p>
                      </div>
                      
                      {/* Billing Address */}
                      <div className={`mt-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        <h4 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Billing Address</h4>
                        <p className={`text-sm px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                          {formatAddress(
                            formValues.streetAddressBA,
                            formValues.street2AddressBA,
                            formValues.districtBA,
                            formValues.HouseNumberBA,
                            formValues.PostalCodeBA,
                            formValues.CityBA,
                            formValues.CountryBA,
                            formValues.RegionBA
                          )}
                        </p>
                      </div>
                    </div>
                    
                    {/* Sales Information */}
                    <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <h3 className={`text-lg font-semibold mb-4 pb-2 border-b ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        Sales Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Division:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {getDisplayName(formValues.division, divisionOptions, 'ref_id')}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Distribution Channel:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {getDisplayName(formValues.distributionChannel, distributionChannels)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Customer Group:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {getDisplayName(formValues.customerGroup, customerGroups)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Sales Office:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {getDisplayName(formValues.salesOffice, salesOffices)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Sales Group:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {getDisplayName(formValues.salesGroup, salesGroups)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Sales Agent:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {getDisplayName(formValues.salesAgent, salesAgents)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Price Group:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {getDisplayName(formValues.pricegroup, priceGroups)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>With Trade Discount:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${formValues.custpriceproced ? (theme === 'dark' ? 'bg-green-900/50 text-green-400 border border-green-700' : 'bg-green-50 text-green-700 border border-green-200') : (theme === 'dark' ? 'bg-slate-700 text-slate-400 border border-slate-600' : 'bg-slate-100 text-slate-500 border border-slate-300')}`}>
                            {formValues.custpriceproced ? 'Yes' : 'No'}
                          </p>
                        </div>
                        {formValues.custpriceproced && (
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Discount:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-green-400 border border-slate-600' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                              {formValues.discount || 'N/A'}
                            </p>
                          </div>
                        )}
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>With Trade Asset Request:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${formValues.withTradeAssetRequest ? (theme === 'dark' ? 'bg-green-900/50 text-green-400 border border-green-700' : 'bg-green-50 text-green-700 border border-green-200') : (theme === 'dark' ? 'bg-slate-700 text-slate-400 border border-slate-600' : 'bg-slate-100 text-slate-500 border border-slate-300')}`}>
                            {formValues.withTradeAssetRequest ? 'Yes' : 'No'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Billing Information */}
                    <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <h3 className={`text-lg font-semibold mb-4 pb-2 border-b ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        Billing Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Customer Type:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {getDisplayName(formValues.customerType, customerTypes)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Mode of Payment:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                            {getDisplayName(formValues.modeOfPayment, modeOfPayments)}
                          </p>
                        </div>
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Requested Payment Terms:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {getDisplayName(formValues.requestedPaymentTerm, requestedPaymentTerms)}
                          </p>
                        </div>
                        {formValues.requestedPaymentTerm !== 'RPYMNTT-04' && formValues.requestedPaymentTerm !== 'RPYMNTT-05' && (
                          <>
                            <div>
                              <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Requested Credit Line:</span>
                              <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                                {getDisplayName(formValues.requestedCreditLine, requestedCreditLines)}
                              </p>
                            </div>
                            <div>
                              <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Credit Line Amount:</span>
                              <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-green-400 border border-slate-600' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                                {formValues.requestedCreditLineAmount ? formatAccountingAmount(formValues.requestedCreditLineAmount) : '₱0.00'}
                              </p>
                            </div>
                          </>
                        )}
                        {formValues.requestedPaymentTerm === 'RPYMNTT-05' && (
                          <div>
                            <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Other Payment Terms:</span>
                            <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-100 border border-slate-600' : 'bg-white text-slate-900 border border-slate-300'}`}>
                              {formValues.otherPaymentTerms || 'N/A'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Document Requirements */}
                    <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <h3 className={`text-lg font-semibold mb-4 pb-2 border-b ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                        Document Requirements
                      </h3>
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Customer Business Type:</span>
                          <p className={`mt-1 px-3 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-slate-700 text-blue-400 border border-slate-600' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {formValues.customerBusinessType === 'cash' ? 'Reseller' :
                             formValues.customerBusinessType === 'check' ? 'Sole Proprietor' :
                             formValues.customerBusinessType === 'bank_transfer' ? 'Partnership or Corporation' :
                             'N/A'}
                          </p>
                        </div>
                        
                        {/* Uploaded Documents Summary */}
                        <div className={`mt-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                          <h4 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Uploaded Documents</h4>
                          <div className="space-y-2">
                            {formValues.custpriceproced && (
                              <div className="flex justify-between">
                                <span>Trade Discount Agreement:</span>
                                {renderDocStatus('tradeDiscountAgreement')}
                              </div>
                            )}
                            {!formValues.withTradeAssetRequest && (
                              <div className="flex justify-between">
                                <span>Trade Asset Agreement:</span>
                                {renderDocStatus('tradeAssetAgreement')}
                              </div>
                            )}
                            {formValues.requestedPaymentTerm !== 'RPYMNTT-05' && (
                              <div className="flex justify-between">
                                <span>Customer Credit Recommendation Form:</span>
                                {renderDocStatus('customerCreditRecommendationForm')}
                              </div>
                            )}
                            {formValues.customerBusinessType === 'cash' && (
                              <>
                                <div className="flex justify-between">
                                  <span>BIR Form 2303 or TIN ID:</span>
                                  {renderDocStatus('bir2303Form')}
                                </div>
                                <div className="flex justify-between">
                                  <span>2 Valid IDs:</span>
                                  {renderDocStatus('validIds', { showCount: true })}
                                </div>
                                <div className="flex justify-between">
                                  <span>Proof of Location:</span>
                                  {renderDocStatus('proofOfLocation')}
                                </div>
                              </>
                            )}
                            {formValues.customerBusinessType === 'check' && (
                              <>
                                <div className="flex justify-between">
                                  <span>BIR Form 2303:</span>
                                  {renderDocStatus('bir2303FormDuplicate')}
                                </div>
                                <div className="flex justify-between">
                                  <span>2 Valid IDs:</span>
                                  {renderDocStatus('validIds', { showCount: true })}
                                </div>
                                <div className="flex justify-between">
                                  <span>Signed PAW:</span>
                                  {renderDocStatus('signedPaw')}
                                </div>
                                <div className="flex justify-between">
                                  <span>Written Endorsement:</span>
                                  {renderDocStatus('writtenEndorsement')}
                                </div>
                                <div className="flex justify-between">
                                  <span>Business Permit:</span>
                                  {renderDocStatus('businessPermit')}
                                </div>
                              </>
                            )}
                            {formValues.customerBusinessType === 'bank_transfer' && (
                              <>
                                <div className="flex justify-between">
                                  <span>BIR Form 2303:</span>
                                  {renderDocStatus('bir2303FormDuplicate')}
                                </div>
                                <div className="flex justify-between">
                                  <span>Proof of Location:</span>
                                  {renderDocStatus('proofOfLocation')}
                                </div>
                                <div className="flex justify-between">
                                  <span>Article of Partnership/Incorporation:</span>
                                  {renderDocStatus('articleOfPartnership')}
                                </div>
                                <div className="flex justify-between">
                                  <span>Business Permit:</span>
                                  {renderDocStatus('businessPermit')}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
            
            <DialogFooter className="flex-col sm:flex-row gap-2 mt-4 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowConfirmModal(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowConfirmModal(false)
                  setIsSubmitArmed(true)
                  // Use requestAnimationFrame to ensure state is committed before submit
                  requestAnimationFrame(() => {
                    const formEl = document.querySelector('form')
                    if (formEl) {
                      formEl.requestSubmit()
                    }
                  })
                }}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Creating...' : 'Confirm Registration'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Account Creation Success Modal */}
        <Dialog open={showAccountSuccessModal} onOpenChange={setShowAccountSuccessModal}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Check className="h-5 w-5 text-green-600" />
                Customer Registration Successful
              </DialogTitle>
              <DialogDescription>
                Customer and account have been created successfully
              </DialogDescription>
            </DialogHeader>
            
            <div className={`space-y-4 mt-4 ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>
              {accountCreationResult?.accountId ? (
                <>
                  <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'}`}>
                    <h3 className={`font-semibold mb-3 ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                      Customer Account Created
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Customer Name:</span>
                        <span className={theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}>{accountCreationResult.customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Document ID:</span>
                        <span className={`font-mono ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>{accountCreationResult.docId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Account ID:</span>
                        <span className={`font-mono ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>{accountCreationResult.customerId || accountCreationResult.accountId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Username/Email:</span>
                        <span className={theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}>{accountCreationResult.username}</span>
                      </div>
                      {accountCreationResult.temporaryPassword && (
                        <div className={`mt-4 p-3 rounded border ${theme === 'dark' ? 'bg-yellow-900/20 border-yellow-700' : 'bg-yellow-50 border-yellow-200'}`}>
                          <div className="flex justify-between items-center mb-2">
                            <span className={`font-semibold ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-700'}`}>Temporary Password:</span>
                            <span className={`font-mono text-lg font-bold ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'}`}>
                              {accountCreationResult.temporaryPassword}
                            </span>
                          </div>
                          <p className={`text-xs ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'}`}>
                            ⚠️ Please save this password. The customer will need it to log in for the first time.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : accountCreationResult?.skippedReason ? (
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-yellow-900/20 border-yellow-700' : 'bg-yellow-50 border-yellow-200'}`}>
                  <h3 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-700'}`}>
                    Customer Account Not Created
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Customer Name:</span>
                      <span className={theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}>{accountCreationResult.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Document ID:</span>
                      <span className={`font-mono ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>{accountCreationResult.docId}</span>
                    </div>
                    <div className={`mt-3 p-3 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-white'}`}>
                      <span className={`font-medium ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-700'}`}>Reason:</span>
                      <p className={`mt-1 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                        {accountCreationResult.skippedReason}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-200'}`}>
                  <p className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}>
                    Customer registration completed successfully.
                  </p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                onClick={() => {
                  setShowAccountSuccessModal(false)
                  form.reset()
                  router.visit(isPublic ? '/customer/login' : '/customers')
                }}
                className="w-full sm:w-auto"
              >
                {isPublic ? 'Continue to Login' : 'Continue to Customers List'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
    </TooltipProvider>
  )
}
