import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, router } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { Input } from "@/Components/ui/input"
import { Label } from "@/Components/ui/label"
import { Textarea } from "@/Components/ui/textarea"
import { Checkbox } from "@/Components/ui/checkbox"
import { Switch } from "@/Components/ui/switch"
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/Components/ui/alert-dialog"
import { 
  DollarSign, 
  Receipt, 
  Calendar,
  User,
  FileText,
  Save,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  Building2,
  CreditCard,
  Upload,
  Plus,
  X
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'

export default function EditDisbursementForm({ onSubmit, financialRequest, existingItems = [], attachments = [], auth }) {
  // Debug: Log received props
  console.log('EditDisbursementForm received props:', {
    financialRequest,
    existingItems,
    attachments
  });

  const { theme } = useTheme()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState([])
  const [items, setItems] = useState([])
  const [alertDialog, setAlertDialog] = useState({
    open: false,
    title: '',
    description: '',
    action: null
  })

  // Database-driven dropdown data
  const [companies, setCompanies] = useState([])
  const [departments, setDepartments] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingDepartments, setLoadingDepartments] = useState(false)
  const [isPayeeEditable, setIsPayeeEditable] = useState(false)
  const [supportingDocuments, setSupportingDocuments] = useState([])

  // Handle payee switch toggle
  const handlePayeeSwitchChange = (checked) => {
    setIsPayeeEditable(checked)
    
    // If switching off, reset payee to current user's name
    if (!checked) {
      form.setValue('payee', auth?.user?.name || '')
    }
  }

  // Helper function to show alert dialog
  const showAlert = (title, description, action = null) => {
    setAlertDialog({
      open: true,
      title,
      description,
      action
    })
  }

  const steps = [
    { id: 1, title: "Request Information", description: "Basic request and company details" },
    { id: 2, title: "Expense Items", description: "Line items and expense calculations" },
    { id: 3, title: "Payment Details", description: "Payment information and final review" }
  ]

  const form = useForm({
    defaultValues: {
      // Header Details
      request_type: financialRequest?.request_type || "",
      company: financialRequest?.company || "",
      doc_type: financialRequest?.doc_type || "",
      doc_number: financialRequest?.doc_number || "",
      doc_date: financialRequest?.doc_date || new Date().toISOString().split('T')[0],
      cost_center: financialRequest?.cost_center || "",
      expenditure_type: financialRequest?.expenditure_type || "",
      currency: financialRequest?.currency || "PHP",
      is_budgeted: financialRequest?.is_budgeted === true ? "yes" : financialRequest?.is_budgeted === false ? "no" : "",
      balance: financialRequest?.balance || "",
      budget: financialRequest?.budget || "",
      
      // Footer Details
      payee: financialRequest?.payee || auth?.user?.name || "",
      amount_figures: financialRequest?.amount_figures || "",
      amount_in_words: financialRequest?.amount_in_words || "",
      payment_for: financialRequest?.payment_for || "",
      special_instructions: financialRequest?.special_instructions || "",
      from_company: financialRequest?.from_company || "",
      to_company: financialRequest?.to_company || "",
      credit_to_payroll: financialRequest?.credit_to_payroll || false,
      issue_check: financialRequest?.issue_check || false,
      
      // Items (will be handled separately)
      items: []
    },
  })

  // Populate items with existing data
  useEffect(() => {
    console.log('useEffect triggered with existingItems:', existingItems);
    if (existingItems && existingItems.length > 0) {
      console.log('Populating items with existing data...');
      existingItems.forEach((item, index) => {
        console.log(`Original item ${index + 1}:`, {
          category: item.category,
          description: item.description,
          gross_amount: item.gross_amount
        });
      });
      const formattedItems = existingItems.map((item, index) => ({
        id: item.id || Date.now() + index,
        category: item.category || "",
        description: item.description || "",
        reference_number: item.reference_number || "",
        po_number: item.po_number || "",
        due_date: item.due_date || "",
        cash_advance: item.cash_advance || "",
        form_of_payment: item.form_of_payment || "",
        gross_amount: item.gross_amount || "",
        vatable: item.vatable || "",
        vat_amount: item.vat_amount || "",
        withholding_tax: item.withholding_tax || "",
        amount_withhold: item.amount_withhold || "",
        net_payable_amount: item.net_payable_amount || "",
        carf_no: item.carf_no || "",
        pcv_no: item.pcv_no || "",
        invoice_date: item.invoice_date || "",
        invoice_number: item.invoice_number || "",
        supplier_name: item.supplier_name || "",
        tin: item.tin || "",
        address: item.address || "",
        attachments: item.attachments || []
      }))
      setItems(formattedItems)
      console.log('Items set to:', formattedItems);
    } else {
      console.log('No existing items to populate');
    }
  }, [existingItems])

  // Populate dropdowns when disbursement data is available
  useEffect(() => {
    if (financialRequest) {
      console.log('Setting form values from financialRequest:', financialRequest);
      
      // Set company value - convert company code to company name
      if (financialRequest.company) {
        // Find the company name from the companies list
        const companyObj = companies.find(comp => comp.code === financialRequest.company);
        if (companyObj) {
          form.setValue('company', companyObj.name);
          console.log('Set company to:', companyObj.name, '(from code:', financialRequest.company, ')');
          
          // Fetch departments for this company
          fetchDepartmentsByCompany(companyObj.name);
        } else {
          console.log('Company not found in companies list:', financialRequest.company);
        }
      }
      
      // Set is_budgeted value
      if (financialRequest.is_budgeted !== undefined) {
        const budgetedValue = financialRequest.is_budgeted === true ? "yes" : "no";
        form.setValue('is_budgeted', budgetedValue);
        console.log('Set is_budgeted to:', budgetedValue);
      }
    }
  }, [financialRequest, form]);

  // Set cost center after departments are loaded
  useEffect(() => {
    if (financialRequest?.cost_center && departments.length > 0) {
      // Find the department name from the departments list
      const departmentObj = departments.find(dept => dept.code === financialRequest.cost_center);
      if (departmentObj) {
        form.setValue('cost_center', departmentObj.name);
        console.log('Set cost_center to:', departmentObj.name, '(from code:', financialRequest.cost_center, ')');
      } else {
        console.log('Department not found in departments list:', financialRequest.cost_center);
      }
    }
  }, [departments, financialRequest, form]);

  // Auto-calculate total when items change
  useEffect(() => {
    if (items.length > 0) {
      calculateTotalAmount()
    }
  }, [items])

  // Update Document Type when Request Type changes
  useEffect(() => {
    const requestType = form.watch('request_type')
    if (requestType) {
      form.setValue('doc_type', requestType)
    }
  }, [form.watch('request_type')])

  // Fetch dropdown data on component mount
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/dropdowns')
        const result = await response.json()
        
        if (result.success) {
          setCompanies(result.data.companies || [])
          // Don't load all departments initially - only load when company is selected
          setDepartments([])
          setCategories(result.data.categories || [])
        } else {
          console.error('Failed to fetch dropdown data:', result.message)
          showAlert('Error', 'Failed to load form data. Please refresh the page.')
        }
      } catch (error) {
        console.error('Error fetching dropdown data:', error)
        showAlert('Error', 'Failed to load form data. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }

    fetchDropdownData()
  }, [])

  // Fetch departments when company changes
  const fetchDepartmentsByCompany = async (companyName) => {
    if (!companyName) {
      setDepartments([])
      setLoadingDepartments(false)
      return
    }

    try {
      setLoadingDepartments(true)
      const response = await fetch(`/api/departments/by-company?company_name=${encodeURIComponent(companyName)}`)
      const result = await response.json()
      
      if (result.success) {
        setDepartments(result.data || [])
      } else {
        console.error('Failed to fetch departments:', result.message)
        setDepartments([])
      }
    } catch (error) {
      console.error('Error fetching departments:', error)
      setDepartments([])
    } finally {
      setLoadingDepartments(false)
    }
  }

  const handleSubmit = async (data) => {
    console.log('handleSubmit called - this should only happen on final submission!', { currentStep, data });
    setIsSubmitting(true)
    try {
      // Final validation
      if (!validateCurrentStep()) {
        showAlert('Validation Error', 'Please complete all required fields before submitting.')
        return
      }
      
      // Generate doc_number if not provided
      if (!data.doc_number) {
        data.doc_number = generateDocNumber(data.request_type || 'FR')
      }
      
      // Add items to the data
      data.items = items
      
      // Prepare attachments for submission
      const attachments = []
      items.forEach((item, itemIndex) => {
        if (item.attachments && item.attachments.length > 0) {
          item.attachments.forEach((file, attachmentIndex) => {
            attachments.push({
              item_id: itemIndex + 1, // This will be the actual item ID when saved
              file: file,
              attachment_type: 'item_attachment',
              original_filename: file.name,
              file_size: file.size,
              mime_type: file.type,
              file_extension: file.name.split('.').pop()
            })
          })
        }
      })
      
      // Add supporting documents
      if (supportingDocuments.length > 0) {
        supportingDocuments.forEach((file, index) => {
          attachments.push({
            item_id: null, // Supporting documents are not tied to specific items
            file: file,
            attachment_type: 'supporting_document',
            original_filename: file.name,
            file_size: file.size,
            mime_type: file.type,
            file_extension: file.name.split('.').pop()
          })
        })
      }
      
      data.attachments = attachments
      
      // Calculate final totals
      calculateTotalAmount()
      data.amount_figures = form.getValues('amount_figures')
      data.amount_in_words = form.getValues('amount_in_words')
      
      console.log('Updating disbursement:', data)
      
      await onSubmit(data)
      
      // Success feedback
      showAlert('Success', 'Financial request updated successfully!', () => {
        // Navigate back to disbursements list after successful submission
        router.visit('/disbursements')
      })
    } catch (error) {
      console.error('Error creating disbursement:', error)
      showAlert('Error', 'Error creating disbursement. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const addItem = () => {
    const newItem = {
      id: Date.now(),
      category: "",
      description: "",
      reference_number: "",
      po_number: "",
      due_date: "",
      cash_advance: "",
      form_of_payment: "",
      gross_amount: "",
      vatable: "",
      vat_amount: "",
      withholding_tax: "",
      amount_withhold: "",
      net_payable_amount: "",
      carf_no: "",
      pcv_no: "",
      invoice_date: "",
      invoice_number: "",
      supplier_name: "",
      tin: "",
      address: "",
      attachments: []
    }
    setItems([...items, newItem])
  }

  const removeItem = (itemId) => {
    setItems(items.filter(item => item.id !== itemId))
  }

  // File upload handling
  const handleFileUpload = (itemId, files) => {
    const MAX_FILE_SIZE = 200 * 1024 * 1024 // 200MB in bytes
    const validFiles = []
    const invalidFiles = []

    Array.from(files).forEach(file => {
      if (file.size > MAX_FILE_SIZE) {
        invalidFiles.push(`${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`)
      } else {
        validFiles.push(file)
      }
    })

    if (invalidFiles.length > 0) {
      showAlert(
        'File Size Error',
        `The following files exceed the 200MB limit:\n${invalidFiles.join('\n')}`,
        null
      )
    }

    if (validFiles.length > 0) {
      setItems(items.map(item => 
        item.id === itemId 
          ? { ...item, attachments: [...(item.attachments || []), ...validFiles] }
          : item
      ))
    }
  }

  const removeAttachment = (itemId, attachmentIndex) => {
    setItems(items.map(item => 
      item.id === itemId 
        ? { 
            ...item, 
            attachments: item.attachments.filter((_, index) => index !== attachmentIndex)
          }
        : item
    ))
  }

  // Supporting documents handling
  const handleSupportingDocumentsUpload = (files) => {
    const MAX_FILE_SIZE = 200 * 1024 * 1024 // 200MB in bytes
    const validFiles = []
    const invalidFiles = []

    Array.from(files).forEach(file => {
      if (file.size > MAX_FILE_SIZE) {
        invalidFiles.push(`${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`)
      } else {
        validFiles.push(file)
      }
    })

    if (invalidFiles.length > 0) {
      showAlert(
        'File Size Error',
        `The following files exceed the 200MB limit:\n${invalidFiles.join('\n')}`,
        null
      )
    }

    if (validFiles.length > 0) {
      setSupportingDocuments([...supportingDocuments, ...validFiles])
    }
  }

  const removeSupportingDocument = (index) => {
    setSupportingDocuments(supportingDocuments.filter((_, i) => i !== index))
  }

  const updateItem = (itemId, field, value) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value }
        
        // Auto-calculate VAT and tax when relevant fields change
        if (['gross_amount', 'vatable', 'withholding_tax'].includes(field)) {
          const calculatedItem = calculateTaxForItem(updatedItem)
          // Update the items array with calculated values
          setTimeout(() => {
            calculateTotalAmount()
          }, 100)
          return calculatedItem
        }
        
        return updatedItem
      }
      return item
    }))
  }

  const calculateTaxForItem = (item) => {
    const grossAmount = parseFloat(item.gross_amount) || 0
    let vatAmount = 0
    let amountWithhold = 0
    let netPayable = grossAmount

    // Calculate VAT (12% if vatable is "yes")
    if (item.vatable === "yes") {
      vatAmount = grossAmount * 0.12
    }

    // Calculate withholding tax based on selection
    if (item.withholding_tax && item.withholding_tax !== "none") {
      const taxRates = {
        "expanded_withholding_tax": 0.02,
        "final_tax_5": 0.05,
        "final_tax_10": 0.10,
        "final_tax_15": 0.15,
        "final_tax_20": 0.20,
        "final_tax_25": 0.25,
        "final_tax_30": 0.30
      }
      
      const taxRate = taxRates[item.withholding_tax] || 0
      amountWithhold = grossAmount * taxRate
    }

    // Calculate net payable amount
    netPayable = grossAmount + vatAmount - amountWithhold

    return {
      ...item,
      vat_amount: vatAmount.toFixed(2),
      amount_withhold: amountWithhold.toFixed(2),
      net_payable_amount: netPayable.toFixed(2)
    }
  }

  // Auto-calculate total amount from items
  const calculateTotalAmount = () => {
    const total = items.reduce((sum, item) => {
      const netAmount = parseFloat(item.net_payable_amount) || 0
      return sum + netAmount
    }, 0)
    
    // Update the form's amount_figures field
    form.setValue('amount_figures', total.toFixed(2))
    
    // Auto-generate amount in words
    if (total > 0) {
      const amountInWords = convertNumberToWords(total, form.getValues('currency') || 'PHP')
      form.setValue('amount_in_words', amountInWords)
    }
  }

  // Convert number to words (simplified version)
  const convertNumberToWords = (num, currency = 'PHP') => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
    
    if (num === 0) return 'Zero'
    
    const integerPart = Math.floor(num)
    const decimalPart = Math.round((num - integerPart) * 100)
    
    let result = ''
    
    if (integerPart >= 1000) {
      const thousands = Math.floor(integerPart / 1000)
      result += convertHundreds(thousands) + ' Thousand '
    }
    
    const hundreds = integerPart % 1000
    if (hundreds > 0) {
      result += convertHundreds(hundreds)
    }
    
    if (result.trim() === '') result = 'Zero'
    
    const currencyName = currency === 'PHP' ? 'Pesos' : currency
    result += ` ${currencyName}`
    
    if (decimalPart > 0) {
      result += ` and ${decimalPart}/100`
    }
    
    return result.trim()
  }
  
  const convertHundreds = (num) => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
    
    let result = ''
    
    if (num >= 100) {
      result += ones[Math.floor(num / 100)] + ' Hundred '
      num %= 100
    }
    
    if (num >= 20) {
      result += tens[Math.floor(num / 10)] + ' '
      num %= 10
    } else if (num >= 10) {
      result += teens[num - 10] + ' '
      num = 0
    }
    
    if (num > 0) {
      result += ones[num] + ' '
    }
    
    return result.trim()
  }

  // Auto-generate document number
  const generateDocNumber = (requestType) => {
    const now = new Date()
    const year = now.getFullYear().toString().slice(-2)
    const month = (now.getMonth() + 1).toString().padStart(2, '0')
    const day = now.getDate().toString().padStart(2, '0')
    const hour = now.getHours().toString().padStart(2, '0')
    const minute = now.getMinutes().toString().padStart(2, '0')
    
    return `${requestType}${year}${month}${day}${hour}${minute}`
  }

  // Field visibility configuration (from financial-form.js)
  const fieldVisibility = {
    hideWhenRfp: [
      'category', 'attachment', 'description', 'amount', 'reference_number_2', 
      'date', 'amount2', 'from_company', 'to_company', 'credit_to_payroll', 'issue_check'
    ],
    hideWhenErl: [
      'reference_number', 'po_number', 'due_date', 'cash_advance', 
      'form_of_payment', 'form_of_payment_extra', 'budget_consumption'
    ],
    hideWhenErgr: [
      'reference_number_2', 'po_number', 'due_date', 'cash_advance', 
      'form_of_payment', 'form_of_payment_extra', 'budget_consumption',
      'reference_number', 'date', 'amount2', 'from_company', 'to_company', 
      'credit_to_payroll', 'issue_check'
    ],
    hideInitially: [
      'category', 'attachment', 'description', 'amount', 'reference_number',
      'reference_number_2', 'po_number', 'due_date', 'cash_advance',
      'form_of_payment', 'form_of_payment_extra', 'budget_consumption',
      'date', 'amount2', 'payee', 'amount_figures', 'amount_words',
      'payment_for', 'special_instruction', 'supporting_document',
      'from_company', 'to_company', 'credit_to_payroll', 'issue_check'
    ]
  }

  // Check if field should be hidden based on request type
  const shouldHideField = (fieldName, requestType) => {
    if (!requestType) {
      return fieldVisibility.hideInitially.includes(fieldName)
    }
    
    switch (requestType) {
      case 'RFP':
        return fieldVisibility.hideWhenRfp.includes(fieldName)
      case 'ERL':
        return fieldVisibility.hideWhenErl.includes(fieldName)
      case 'ERGR':
        return fieldVisibility.hideWhenErgr.includes(fieldName)
      default:
        return fieldVisibility.hideInitially.includes(fieldName)
    }
  }

  // Enhanced form validation
  const validateCurrentStep = () => {
    const currentStepData = form.getValues()
    console.log('Validating step', currentStep, 'with data:', currentStepData);
    
    switch (currentStep) {
      case 1:
        console.log('Step 1 validation:', {
          request_type: currentStepData.request_type,
          company: currentStepData.company,
          doc_date: currentStepData.doc_date
        });
        if (!currentStepData.request_type || !currentStepData.company || !currentStepData.doc_date) {
          console.log('Step 1 validation failed');
          return false
        }
        break
      case 2:
        console.log('Step 2 validation - items:', items);
        if (items.length === 0) {
          console.log('Step 2 validation failed: No items');
          return false
        }
        // Validate each item has required fields
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          console.log(`Step 2 validation - Item ${i + 1}:`, {
            category: item.category,
            description: item.description,
            gross_amount: item.gross_amount
          });
          // Only require gross_amount, category and description can be empty for existing items
          if (!item.gross_amount || item.gross_amount === "" || item.gross_amount === 0) {
            console.log(`Step 2 validation failed: Item ${i + 1} missing gross_amount`);
            return false
          }
        }
        console.log('Step 2 validation passed');
        break
      case 3:
        if (!currentStepData.payee || !currentStepData.amount_figures || !currentStepData.payment_for) {
          return false
        }
        break
    }
    return true
  }

  const nextStep = () => {
    console.log('nextStep called', { currentStep, totalSteps: steps.length });
    if (currentStep < steps.length) {
      // Validate current step before proceeding
      if (!validateCurrentStep()) {
        showAlert('Validation Error', 'Please fill in all required fields before proceeding.')
        return
      }
      
      // Auto-generate doc number if not provided
      if (currentStep === 1 && !form.getValues('doc_number')) {
        const requestType = form.getValues('request_type')
        if (requestType) {
          form.setValue('doc_number', generateDocNumber(requestType))
        }
      }
      
      // Auto-calculate total amount when moving to step 3
      if (currentStep === 2) {
        calculateTotalAmount()
      }
      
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
              href="/disbursements"
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors duration-200 bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400 w-fit"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Disbursements</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
            <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 flex-shrink-0" />
            <h1 className={`text-xl sm:text-2xl font-bold transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            }`}>
              EDIT DISBURSEMENT
            </h1>
          </div>
          <p className={`text-sm sm:text-base transition-colors duration-200 ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Edit the disbursement with updated payment information and supporting documents.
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
                        ? 'border-green-500 bg-green-500 text-white'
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
                          ? 'text-green-600 dark:text-green-400'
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
            
             {/* Step 1: Request Information */}
             {currentStep === 1 && (
             <div className="space-y-4 sm:space-y-6">
               <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                 theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
               }`}>
                 REQUEST INFORMATION
               </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="request_type"
                  rules={{ required: "Request type is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Request Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select request type" />
                          </SelectTrigger>
                        </FormControl>
                         <SelectContent>
                           <SelectItem value="ERGR">Expense Report (General Reimbursement)</SelectItem>
                           <SelectItem value="ERL">Expense Report (Liquidation)</SelectItem>
                           <SelectItem value="RFP">Request For Payment</SelectItem>
                         </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="company"
                  rules={{ required: "Company is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company *</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value)
                          // Reset cost center when company changes
                          form.setValue('cost_center', '')
                          // Fetch departments for selected company
                          fetchDepartmentsByCompany(value)
                        }} 
                        value={field.value} 
                        disabled={loading}
                      >
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder={loading ? "Loading..." : "Select company"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {companies.map((company) => (
                            <SelectItem key={`company-${company.id}`} value={company.name}>
                              {company.name} ({company.code})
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
                  name="doc_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Type</FormLabel>
                      <FormControl>
                        <Input 
                          value={form.watch('request_type') || ''}
                          readOnly
                          placeholder="Select Request Type first"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-300' 
                              : 'bg-slate-100 border-slate-300 text-slate-600'
                          }`}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                 {/* Document Number - Hidden (auto-generated) */}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="doc_date"
                  rules={{ required: "Document date is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Date *</FormLabel>
                      <FormControl>
                        <Input 
                          type="date"
                          className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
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
                  name="cost_center"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost Center</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value} 
                        disabled={loading || loadingDepartments || !form.watch('company')}
                      >
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue 
                              placeholder={
                                !form.watch('company') 
                                  ? "Select company first" 
                                  : loadingDepartments 
                                    ? "Loading departments..." 
                                    : departments.length === 0 
                                      ? "No departments found" 
                                      : "Select department"
                              } 
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {departments.map((department) => (
                            <SelectItem key={`dept-${department.id}`} value={department.name}>
                              {department.name} ({department.code})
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
                  name="expenditure_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expenditure Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className={`transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-700 border-slate-600 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Select expenditure type" />
                          </SelectTrigger>
                        </FormControl>
                         <SelectContent>
                           <SelectItem value="capex">Capex</SelectItem>
                           <SelectItem value="opex">Opex</SelectItem>
                           <SelectItem value="inventory">Inventory</SelectItem>
                           <SelectItem value="other">Others</SelectItem>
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
                   name="currency"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Currency</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                         <FormControl>
                           <SelectTrigger className={`transition-colors duration-200 ${
                             theme === 'dark' 
                               ? 'bg-slate-700 border-slate-600 text-slate-100' 
                               : 'bg-white border-slate-300 text-slate-900'
                           }`}>
                             <SelectValue placeholder="Select currency" />
                           </SelectTrigger>
                         </FormControl>
                         <SelectContent>
                           <SelectItem value="PHP">PHP</SelectItem>
                           <SelectItem value="USD">USD</SelectItem>
                           <SelectItem value="EUR">EUR</SelectItem>
                           <SelectItem value="JPY">JPY</SelectItem>
                           <SelectItem value="GBP">GBP</SelectItem>
                           <SelectItem value="AUD">AUD</SelectItem>
                           <SelectItem value="CAD">CAD</SelectItem>
                           <SelectItem value="CHF">CHF</SelectItem>
                           <SelectItem value="CNY">CNY</SelectItem>
                         </SelectContent>
                       </Select>
                       <FormMessage />
                     </FormItem>
                   )}
                 />

                 <FormField
                   control={form.control}
                   name="is_budgeted"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Tag (Is it budgeted)</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                         <FormControl>
                           <SelectTrigger className={`transition-colors duration-200 ${
                             theme === 'dark' 
                               ? 'bg-slate-700 border-slate-600 text-slate-100' 
                               : 'bg-white border-slate-300 text-slate-900'
                           }`}>
                             <SelectValue placeholder="Choose.." />
                           </SelectTrigger>
                         </FormControl>
                         <SelectContent>
                           <SelectItem value="yes">Yes</SelectItem>
                           <SelectItem value="no">No</SelectItem>
                         </SelectContent>
                       </Select>
                       <FormMessage />
                     </FormItem>
                   )}
                 />

                 <FormField
                   control={form.control}
                   name="balance"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Balance</FormLabel>
                       <FormControl>
                         <Input 
                           type="number"
                           step="0.01"
                           placeholder="0.00"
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
                   name="budget"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Budget</FormLabel>
                       <FormControl>
                         <Input 
                           type="number"
                           step="0.01"
                           placeholder="0.00"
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

             {/* Step 2: Expense Items */}
             {currentStep === 2 && (
             <div className="space-y-4 sm:space-y-6">
               <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                 theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
               }`}>
                 EXPENSE ITEMS
               </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className={`font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>
                    Request Items ({items.length})
                  </h4>
                  <Button
                    type="button"
                    onClick={addItem}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Item
                  </Button>
                </div>

                {items.map((item, index) => (
                  <div key={item.id} className={`p-4 border rounded-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'border-slate-600 bg-slate-700' : 'border-slate-200 bg-slate-50'
                  }`}>
                    <div className="flex justify-between items-center mb-4">
                      <h5 className={`font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                      }`}>
                        Item {index + 1}
                      </h5>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>

                    {/* Category and Description */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {/* Category - Hidden for RFP */}
                      {!shouldHideField('category', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Category
                          </Label>
                          <Select 
                            value={item.category} 
                            onValueChange={(value) => updateItem(item.id, 'category', value)}
                            disabled={loading}
                          >
                            <SelectTrigger className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100' 
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}>
                              <SelectValue placeholder={loading ? "Loading..." : "Select category"} />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={`category-${category.id}`} value={category.name}>
                                  {category.name} ({category.code})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Description - Hidden for RFP */}
                      {!shouldHideField('description', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Description
                          </Label>
                          <Textarea
                            value={item.description}
                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                            placeholder="Enter description"
                            rows={2}
                            className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                            }`}
                          />
                        </div>
                      )}

                      {/* Attachments - Only for ERL and ERGR */}
                      {(form.watch('request_type') === 'ERL' || form.watch('request_type') === 'ERGR') && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Attachments (Max 200MB per file)
                          </Label>
                          <div className="mt-1">
                            <Input
                              type="file"
                              multiple
                              onChange={(e) => handleFileUpload(item.id, e.target.files)}
                              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-600 border-slate-500 text-slate-100 file:bg-slate-700 file:border-slate-500 file:text-slate-300' 
                                  : 'bg-white border-slate-300 text-slate-900 file:bg-slate-100 file:border-slate-300 file:text-slate-700'
                              }`}
                            />
                            
                            {/* File List */}
                            {item.attachments && item.attachments.length > 0 && (
                              <div className="mt-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {item.attachments.map((file, index) => (
                                    <div key={index} className={`flex items-center justify-between p-2 rounded-md border ${
                                      theme === 'dark' 
                                        ? 'bg-slate-700 border-slate-600' 
                                        : 'bg-slate-50 border-slate-200'
                                    }`}>
                                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                                        <FileText className={`w-4 h-4 flex-shrink-0 ${
                                          theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                        }`} />
                                        <div className="min-w-0 flex-1">
                                          <p className={`text-sm font-medium truncate ${
                                            theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                          }`} title={file.name}>
                                            {file.name}
                                          </p>
                                          <p className={`text-xs ${
                                            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                          }`}>
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                          </p>
                                        </div>
                                      </div>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeAttachment(item.id, index)}
                                        className={`text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0 ${
                                          theme === 'dark' ? 'hover:bg-red-900/20' : ''
                                        }`}
                                      >
                                        <X className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* File Size Warning */}
                            <p className={`text-xs mt-1 ${
                              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                            }`}>
                              Supported formats: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX (Max 200MB per file)
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reference Number and PO Number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {/* Reference Number - Hidden for ERL */}
                      {!shouldHideField('reference_number', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Reference Number
                          </Label>
                          <Input
                            value={item.reference_number}
                            onChange={(e) => updateItem(item.id, 'reference_number', e.target.value)}
                            placeholder="Enter reference number"
                            className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                            }`}
                          />
                        </div>
                      )}

                      {/* PO Number - Hidden for ERL and ERGR */}
                      {!shouldHideField('po_number', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            PO Number
                          </Label>
                          <Input
                            value={item.po_number}
                            onChange={(e) => updateItem(item.id, 'po_number', e.target.value)}
                            placeholder="Enter PO number"
                            className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                            }`}
                          />
                        </div>
                      )}
                    </div>

                    {/* Due Date, Cash Advance, Form of Payment */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                      {/* Due Date - Hidden for ERL and ERGR */}
                      {!shouldHideField('due_date', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Due Date
                          </Label>
                          <Input
                            type="date"
                            value={item.due_date}
                            onChange={(e) => updateItem(item.id, 'due_date', e.target.value)}
                            className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100' 
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}
                          />
                        </div>
                      )}

                      {/* Cash Advance - Hidden for ERL and ERGR */}
                      {!shouldHideField('cash_advance', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Cash Advance?
                          </Label>
                          <Select value={item.cash_advance} onValueChange={(value) => updateItem(item.id, 'cash_advance', value)}>
                            <SelectTrigger className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100' 
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}>
                              <SelectValue placeholder="Choose.." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="yes">Yes</SelectItem>
                              <SelectItem value="no">No</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Form of Payment - Hidden for ERL and ERGR */}
                      {!shouldHideField('form_of_payment', form.watch('request_type')) && (
                        <div>
                          <Label className={`text-sm font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Form of Payment
                          </Label>
                          <Select value={item.form_of_payment} onValueChange={(value) => updateItem(item.id, 'form_of_payment', value)}>
                            <SelectTrigger className={`mt-1 transition-colors duration-200 ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-100' 
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}>
                              <SelectValue placeholder="Choose.." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="corporate_check">Corporate Check</SelectItem>
                              <SelectItem value="wire_transfer">Telegraphic/Wire Transfer</SelectItem>
                              <SelectItem value="cash">Cash</SelectItem>
                              <SelectItem value="manager_check">Manager Check</SelectItem>
                              <SelectItem value="credit_to_account">Credit to Account</SelectItem>
                              <SelectItem value="others">Others</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    {/* ERGR/ERL specific fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          CARF No.
                        </Label>
                        <Input
                          value={item.carf_no}
                          onChange={(e) => updateItem(item.id, 'carf_no', e.target.value)}
                          placeholder="Enter CARF Number"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          PCV No.
                        </Label>
                        <Input
                          value={item.pcv_no}
                          onChange={(e) => updateItem(item.id, 'pcv_no', e.target.value)}
                          placeholder="Enter PCV Number"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Invoice Date
                        </Label>
                        <Input
                          type="date"
                          value={item.invoice_date}
                          onChange={(e) => updateItem(item.id, 'invoice_date', e.target.value)}
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Invoice #
                        </Label>
                        <Input
                          value={item.invoice_number}
                          onChange={(e) => updateItem(item.id, 'invoice_number', e.target.value)}
                          placeholder="Enter Invoice Number"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Supplier Name */}
                    <div className="mb-4">
                      <Label className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                      }`}>
                        Supplier's/Store Name
                      </Label>
                      <Input
                        value={item.supplier_name}
                        onChange={(e) => updateItem(item.id, 'supplier_name', e.target.value)}
                        placeholder="Enter Supplier/Store Name"
                        className={`mt-1 transition-colors duration-200 ${
                          theme === 'dark' 
                            ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                        }`}
                      />
                    </div>

                    {/* TIN and Address */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          TIN
                        </Label>
                        <Input
                          value={item.tin}
                          onChange={(e) => updateItem(item.id, 'tin', e.target.value)}
                          placeholder="Enter TIN"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Address
                        </Label>
                        <Textarea
                          value={item.address}
                          onChange={(e) => updateItem(item.id, 'address', e.target.value)}
                          placeholder="Enter Address"
                          rows={2}
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Tax-related fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Gross Amount
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.gross_amount}
                          onChange={(e) => updateItem(item.id, 'gross_amount', e.target.value)}
                          placeholder="0.00"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100 placeholder:text-slate-400' 
                              : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Vatable?
                        </Label>
                        <Select value={item.vatable} onValueChange={(value) => updateItem(item.id, 'vatable', value)}>
                          <SelectTrigger className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Choose.." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          VAT Amount
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.vat_amount}
                          readOnly
                          placeholder="0.00"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-500 border-slate-400 text-slate-200' 
                              : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        />
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Withholding Tax/Final Tax
                        </Label>
                        <Select value={item.withholding_tax} onValueChange={(value) => updateItem(item.id, 'withholding_tax', value)}>
                          <SelectTrigger className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-100' 
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}>
                            <SelectValue placeholder="Choose.." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="expanded_withholding_tax">Expanded Withholding Tax (2%)</SelectItem>
                            <SelectItem value="final_tax_5">Final Tax (5%)</SelectItem>
                            <SelectItem value="final_tax_10">Final Tax (10%)</SelectItem>
                            <SelectItem value="final_tax_15">Final Tax (15%)</SelectItem>
                            <SelectItem value="final_tax_20">Final Tax (20%)</SelectItem>
                            <SelectItem value="final_tax_25">Final Tax (25%)</SelectItem>
                            <SelectItem value="final_tax_30">Final Tax (30%)</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Amount Withhold and Net Payable */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Amount Withhold
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.amount_withhold}
                          readOnly
                          placeholder="0.00"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-500 border-slate-400 text-slate-200' 
                              : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        />
                      </div>

                      <div>
                        <Label className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Net Payable Amount
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.net_payable_amount}
                          readOnly
                          placeholder="0.00"
                          className={`mt-1 transition-colors duration-200 ${
                            theme === 'dark' 
                              ? 'bg-slate-500 border-slate-400 text-slate-200' 
                              : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className={`text-center py-8 border-2 border-dashed rounded-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                  }`}>
                    <FileText className={`h-12 w-12 mx-auto mb-4 transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`} />
                    <p className={`transition-colors duration-200 ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      No items added yet. Click "Add Item" to get started.
                    </p>
                  </div>
                )}
              </div>
            </div>
            )}

             {/* Step 3: Payment Details */}
             {currentStep === 3 && (
             <div className="space-y-4 sm:space-y-6">
               <h3 className={`text-base sm:text-lg font-semibold border-b pb-2 transition-colors duration-200 ${
                 theme === 'dark' ? 'text-slate-200 border-slate-600' : 'text-slate-800 border-slate-300'
               }`}>
                 PAYMENT DETAILS
               </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {/* Payee - Hidden for RFP */}
                {!shouldHideField('payee', form.watch('request_type')) && (
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="payee"
                      rules={{ required: "Payee is required" }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payee *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter payee"
                              disabled={!isPayeeEditable}
                              className={`transition-colors duration-200 ${
                                theme === 'dark' 
                                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' 
                                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'
                              } ${
                                !isPayeeEditable 
                                  ? 'opacity-60 cursor-not-allowed' 
                                  : ''
                              }`}
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {/* Payee Edit Switch */}
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="payee-edit"
                        checked={isPayeeEditable}
                        onCheckedChange={handlePayeeSwitchChange}
                      />
                      <Label 
                        htmlFor="payee-edit" 
                        className={`text-sm font-medium transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        Edit Payee
                      </Label>
                    </div>
                  </div>
                )}

                {/* Amount Figures - Hidden for RFP */}
                {!shouldHideField('amount_figures', form.watch('request_type')) && (
                  <FormField
                    control={form.control}
                    name="amount_figures"
                    rules={{ 
                      required: "Amount is required",
                      min: { value: 0.01, message: "Amount must be greater than 0" }
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount in Figures *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            step="0.01"
                            placeholder="0.00"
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
                )}

                {/* Amount in Words - Hidden for RFP */}
                {!shouldHideField('amount_words', form.watch('request_type')) && (
                  <FormField
                    control={form.control}
                    name="amount_in_words"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount in Words</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., One Thousand Pesos"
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
                )}
              </div>

              <div className="space-y-4">
                {/* Payment For - Hidden for RFP */}
                {!shouldHideField('payment_for', form.watch('request_type')) && (
                  <FormField
                    control={form.control}
                    name="payment_for"
                    rules={{ required: "Payment for is required" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment For *</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what the payment is for"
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
                )}

                <FormField
                  control={form.control}
                  name="special_instructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Instructions</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any special instructions for this payment"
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

              {/* From Company and To Company - Only visible for ERL */}
              {!shouldHideField('from_company', form.watch('request_type')) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <FormField
                    control={form.control}
                    name="from_company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From Company</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter source company"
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
                    name="to_company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To Company</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter destination company"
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
              )}

              {/* Summary Section */}
              {items.length > 0 && (
                <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                  theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'
                }`}>
                  <h4 className={`font-semibold mb-3 transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                  }`}>
                    Request Summary
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        Total Items
                      </p>
                      <p className={`text-lg font-bold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {items.length}
                      </p>
                    </div>
                    <div>
                      <p className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        Total Amount
                      </p>
                      <p className={`text-lg font-bold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {form.watch('currency') || 'PHP'} {form.watch('amount_figures') || '0.00'}
                      </p>
                    </div>
                    <div>
                      <p className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        Request Type
                      </p>
                      <p className={`text-lg font-bold transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                      }`}>
                        {form.watch('request_type') || 'Not selected'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Supporting Documents */}
              <div className="space-y-4">
                <div>
                  <Label className={`text-sm font-medium transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                  }`}>
                    Supporting Documents (Max 200MB per file)
                  </Label>
                  <div className="mt-2">
                    <Input
                      type="file"
                      multiple
                      onChange={(e) => handleSupportingDocumentsUpload(e.target.files)}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                      className={`transition-colors duration-200 ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-100 file:bg-slate-600 file:border-slate-500 file:text-slate-300' 
                          : 'bg-white border-slate-300 text-slate-900 file:bg-slate-100 file:border-slate-300 file:text-slate-700'
                      }`}
                    />
                    
                    {/* Supporting Documents List */}
                    {supportingDocuments.length > 0 && (
                      <div className="mt-3">
                        <h5 className={`text-sm font-medium mb-3 transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Selected Supporting Documents ({supportingDocuments.length})
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {supportingDocuments.map((file, index) => (
                            <div key={index} className={`flex items-center justify-between p-3 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-700 border-slate-600' 
                                : 'bg-slate-50 border-slate-200'
                            }`}>
                              <div className="flex items-center space-x-3 flex-1 min-w-0">
                                <FileText className={`w-5 h-5 flex-shrink-0 ${
                                  theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                }`} />
                                <div className="min-w-0 flex-1">
                                  <p className={`text-sm font-medium truncate ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                  }`} title={file.name}>
                                    {file.name}
                                  </p>
                                  <p className={`text-xs ${
                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                  }`}>
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeSupportingDocument(index)}
                                className={`text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0 ${
                                  theme === 'dark' ? 'hover:bg-red-900/20' : ''
                                }`}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* File Size Warning */}
                    <p className={`text-xs mt-2 ${
                      theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      Supported formats: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX (Max 200MB per file)
                    </p>
                  </div>
                </div>
              </div>

              {/* Checkboxes - Only visible for ERL */}
              {form.watch('request_type') === 'ERL' && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="credit_to_payroll"
                      checked={form.watch('credit_to_payroll')}
                      onCheckedChange={(checked) => form.setValue('credit_to_payroll', checked)}
                    />
                    <Label 
                      htmlFor="credit_to_payroll"
                      className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      Credit to Payroll
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="issue_check"
                      checked={form.watch('issue_check')}
                      onCheckedChange={(checked) => form.setValue('issue_check', checked)}
                    />
                    <Label 
                      htmlFor="issue_check"
                      className={`text-sm font-medium transition-colors duration-200 ${
                        theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      Issue Check
                    </Label>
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
                        onClick={(e) => {
                          e.preventDefault() // Prevent form submission
                          prevStep()
                        }}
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
                        onClick={(e) => {
                          e.preventDefault() // Prevent form submission
                          if (validateCurrentStep()) {
                            markStepCompleted(currentStep)
                            nextStep()
                          } else {
                            showAlert('Validation Error', 'Please complete all required fields before proceeding.')
                          }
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
                         {isSubmitting ? 'Updating...' : 'Update Financial Request'}
                       </Button>
                     )}
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </div>

      {/* Alert Dialog */}
      <AlertDialog open={alertDialog.open} onOpenChange={(open) => setAlertDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{alertDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {alertDialog.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {alertDialog.action ? (
              <>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={alertDialog.action}>
                  Continue
                </AlertDialogAction>
              </>
            ) : (
              <AlertDialogAction onClick={() => setAlertDialog(prev => ({ ...prev, open: false }))}>
                OK
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
