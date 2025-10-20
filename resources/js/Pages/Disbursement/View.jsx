import Layout from '@/Layouts/Layout'
import { Button } from "@/Components/ui/button"
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Edit, 
  Eye,
  FileText,
  Calendar,
  DollarSign,
  User,
  Building,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  History,
  Users,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  SkipForward,
  Info,
  UserCheck,
  Timer,
  Shield,
  PlayCircle,
  PauseCircle,
  ArrowRight,
  Zap,
  Star,
  Award,
  Target,
  TrendingUp,
  Activity
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useEffect } from 'react'
import { router } from '@inertiajs/react'

export default function DisbursementView({ auth, financialRequest, items = [], attachments = [], transactionHistory = [], workflowData = {} }) {
  const { theme } = useTheme()
  const [activeSection, setActiveSection] = useState('header')

  // Field visibility configuration (from NewDisbursementForm.jsx)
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

  // Format currency
  const formatCurrency = (amount, currency = 'PHP') => {
    if (!amount) return '0.00'
    const num = parseFloat(amount)
    if (isNaN(num)) return '0.00'
    return `${currency} ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  // Format datetime
  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Get status badge with icons
  const getStatusBadge = (status) => {
    const statusUpper = status?.toUpperCase() || ''
    let className = 'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium gap-1.5 '
    let icon = null
    
    if (statusUpper === 'APPROVED' || statusUpper === 'DONE') {
      className += 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700'
      icon = <CheckCircle2 className="h-3 w-3" />
    } else if (statusUpper === 'PENDING' || statusUpper === 'SUBMITTED' || statusUpper === 'SUBMIT') {
      className += 'bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-700'
      icon = <Timer className="h-3 w-3" />
    } else if (statusUpper === 'CANCELLED' || statusUpper === 'DECLINED' || statusUpper === 'REJECTED') {
      className += 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-700'
      icon = <XCircle className="h-3 w-3" />
    } else if (statusUpper.includes('RETURN')) {
      className += 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700'
      icon = <AlertCircle className="h-3 w-3" />
    } else if (statusUpper.includes('WAITING') || statusUpper.includes('WAIT')) {
      className += 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700'
      icon = <Clock className="h-3 w-3" />
    } else if (statusUpper.includes('SKIP')) {
      className += 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'
      icon = <SkipForward className="h-3 w-3" />
    } else {
      className += 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'
      icon = <Info className="h-3 w-3" />
    }
    
    return (
      <span className={className}>
        {icon}
        {status}
      </span>
    )
  }

  // Get workflow status (excluding requestor sequence = 1)
  const getWorkflowStatus = () => {
    if (!workflowData) return { currentStep: 1, totalSteps: 6, progress: 0, isCostCenterApproved: false }
    
    const { processStatus = {}, approverSteps = {}, totalSteps: templateTotalSteps = 0 } = workflowData
    
    // Calculate total steps excluding sequence 1 (requestor)
    const allSequences = Object.keys(approverSteps).map(s => parseInt(s)).sort((a, b) => a - b)
    const hasRequestorSequence = allSequences.includes(1)
    const totalSteps = templateTotalSteps > 0 ? 
      (hasRequestorSequence ? templateTotalSteps - 1 : templateTotalSteps) :
      (hasRequestorSequence ? allSequences.length - 1 : allSequences.length)
    
    let completedSteps = 0
    let currentStep = 1
    let isCostCenterApproved = false
    
    // Check each step to see if it's completed (excluding sequence 1)
    Object.entries(approverSteps)
      .filter(([sequence]) => sequence !== '1')
      .forEach(([sequence, actors]) => {
        let stepHasApproval = false
        let stepIsCompleted = false
        
        // Check if any actor in this step has approved
        actors.forEach(actor => {
          const statusKey = `${sequence}|${actor.actor_id}|${actor.action}`
          const status = processStatus[statusKey]
          const statusUpper = status?.toUpperCase() || ''
          
          if (statusUpper === 'APPROVED' || statusUpper === 'DONE' || statusUpper === 'SUBMIT' || statusUpper === 'SUBMITTED') {
            stepHasApproval = true
            stepIsCompleted = true
          }
        })
        
        // If this step has approval, mark it as completed and move to next step
        if (stepIsCompleted) {
          completedSteps++
          currentStep = parseInt(sequence)
        } else {
          // If this step doesn't have approval yet, this is the current step
          if (parseInt(sequence) <= currentStep) {
            currentStep = parseInt(sequence)
          }
        }
      })
    
    // Check if cost center has approved (sequence 1)
    Object.entries(approverSteps).forEach(([sequence, actors]) => {
      if (sequence === '1') {
        actors.forEach(actor => {
          const statusKey = `${sequence}|${actor.actor_id}|${actor.action}`
          const status = processStatus[statusKey]
          const statusUpper = status?.toUpperCase() || ''
          
          if (statusUpper === 'APPROVED' || statusUpper === 'DONE' || statusUpper === 'SUBMIT' || statusUpper === 'SUBMITTED') {
            isCostCenterApproved = true
          }
        })
      }
    })
    
    // Adjust currentStep for display (since we're excluding sequence 1)
    if (currentStep > 1) {
      currentStep = currentStep - 1
    }
    
    // If all steps are completed, currentStep should be totalSteps + 1
    if (completedSteps >= totalSteps) {
      currentStep = totalSteps + 1
    }
    
    const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0
    
    return {
      currentStep: Math.min(currentStep, totalSteps + 1),
      totalSteps,
      progress: Math.min(progress, 100),
      isCostCenterApproved
    }
  }

  const workflowStatus = getWorkflowStatus()

  // Enhanced workflow helpers
  const getStepIcon = (sequence, status, isCompleted, isCurrent) => {
    if (isCompleted) return <CheckCircle2 className="h-5 w-5 text-green-500" />
    if (isCurrent) return <PlayCircle className="h-5 w-5 text-blue-500 animate-pulse" />
    return <Clock className="h-5 w-5 text-slate-400" />
  }

  const getActionIcon = (action) => {
    const actionLower = action?.toLowerCase() || ''
    if (actionLower.includes('approve')) return <CheckCircle className="h-4 w-4 text-green-500" />
    if (actionLower.includes('review')) return <Eye className="h-4 w-4 text-blue-500" />
    if (actionLower.includes('submit')) return <Zap className="h-4 w-4 text-yellow-500" />
    if (actionLower.includes('reject')) return <XCircle className="h-4 w-4 text-red-500" />
    return <Target className="h-4 w-4 text-slate-500" />
  }

  const getStepStatusColor = (status, isCompleted, isCurrent) => {
    if (isCompleted) return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20'
    if (isCurrent) return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20'
    return 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
  }

  const getProgressBarColor = (progress) => {
    if (progress >= 100) return 'bg-green-500'
    if (progress >= 75) return 'bg-blue-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  // Print and Download handlers
  const handlePrint = () => {
    if (!financialRequest?.doc_number) {
      console.error('No document number available for printing')
      return
    }
    
    // Open print window with the financial request
    const printUrl = `/api/financial-requests/print?doc_number=${encodeURIComponent(financialRequest.doc_number)}&doc_type=${encodeURIComponent(financialRequest.request_type)}`
    window.open(printUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes')
  }

  const handleDownload = () => {
    if (!financialRequest?.doc_number) {
      console.error('No document number available for download')
      return
    }
    
    // Open download window with the financial request
    const downloadUrl = `/api/financial-requests/download?doc_number=${encodeURIComponent(financialRequest.doc_number)}&doc_type=${encodeURIComponent(financialRequest.request_type)}&download=1`
    window.open(downloadUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes')
  }

  const handleDocumentDownload = (attachment) => {
    if (!attachment.file_path && !attachment.stored_filename) {
      console.error('No file path available for document download')
      return
    }
    
    // Create download link for individual document
    const downloadUrl = `/api/financial-requests/attachment/${attachment.id}/download`
    window.open(downloadUrl, '_blank')
  }

  return (
    <Layout auth={auth}>
      <div className="space-y-6">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => router.visit('/disbursements')}
                    className="text-white hover:bg-white/20"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  {(() => {
                    const workflowStatus = getWorkflowStatus()
                    const canEdit = financialRequest?.can_edit && 
                                   !workflowStatus.isCostCenterApproved && 
                                   workflowStatus.currentStep === 1
                    
                    return canEdit ? (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => router.visit(`/disbursements/edit/${financialRequest.edit_token}`)}
                        className="text-white hover:bg-white/20"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    ) : null
                  })()}
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                  Disbursement View
                </h1>
              </div>
              <p className="text-slate-300 text-sm sm:text-base lg:text-lg">
                View disbursement details and workflow status
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline"
                className="gap-2 transition-colors duration-200 text-white border-white/30 hover:bg-white/20"
                onClick={handlePrint}
                title="Print Request"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button 
                variant="outline"
                className="gap-2 transition-colors duration-200 text-white border-white/30 hover:bg-white/20"
                onClick={handleDownload}
                title="Download Request"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
              {(() => {
                const workflowStatus = getWorkflowStatus()
                const canEdit = financialRequest?.can_edit && 
                               !workflowStatus.isCostCenterApproved && 
                               workflowStatus.currentStep === 1
                
                return canEdit ? (
                  <Button 
                    variant="outline"
                    className="gap-2 transition-colors duration-200 text-white border-white/30 hover:bg-white/20"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                ) : null
              })()}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={`rounded-xl border shadow-lg overflow-hidden transition-colors duration-200 ${
          theme === 'dark' 
            ? 'border-slate-700 bg-slate-800' 
            : 'border-slate-200 bg-white'
        }`}>
          <div className={`px-4 sm:px-6 py-4 border-b transition-colors duration-200 ${
            theme === 'dark' 
              ? 'bg-slate-700 border-slate-600' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <nav className="flex space-x-8" aria-label="Sections">
              {[
                { id: 'header', label: 'Request Information', icon: FileText },
                { id: 'items', label: 'Expense Itemssss', icon: DollarSign },
                { id: 'footer', label: 'Payment Details', icon: CreditCard },
                { id: 'workflow', label: 'Workflow', icon: Users },
                { id: 'history', label: 'Transaction History', icon: History }
              ].map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeSection === section.id
                      ? theme === 'dark'
                        ? 'border-blue-400 text-blue-400'
                        : 'border-blue-600 text-blue-600'
                      : theme === 'dark'
                        ? 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-500'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <section.icon className="h-4 w-4" />
                  {section.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Section Content */}
          <div className="p-6">
            {/* Request Information Section */}
            {activeSection === 'header' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Request Type
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.request_type || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Company
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.company || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Document Type
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.doc_type || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Document Number
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.doc_number || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Document Date
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {formatDate(financialRequest?.doc_date)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Cost Center
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.cost_center || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Expenditure Type
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.expenditure_type || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Currency
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.currency || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Is Budgeted
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.is_budgeted ? 'Yes' : 'No'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Balance
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {formatCurrency(financialRequest?.balance)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Budget
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {formatCurrency(financialRequest?.budget)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Expense Items Section */}
            {activeSection === 'items' && (
              <div className="space-y-6">
                {items.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500">No item details recorded.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <div key={item.id || index} className={`rounded-lg border p-4 ${
                        theme === 'dark' 
                          ? 'border-slate-600 bg-slate-700' 
                          : 'border-slate-200 bg-slate-50'
                      }`}>
                        <div className="flex justify-between items-center mb-4">
                          <h5 className={`font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                          }`}>
                            Item {index + 1}
                          </h5>
                        </div>

                        {/* Category and Description - Hidden for RFP */}
                        {!shouldHideField('category', financialRequest?.request_type) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Category
                              </label>
                              <div className={`px-3 py-2 rounded-md border ${
                                theme === 'dark' 
                                  ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}>
                                {item.category_name || item.category || 'N/A'}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Description
                              </label>
                              <div className={`px-3 py-2 rounded-md border ${
                                theme === 'dark' 
                                  ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}>
                                {item.description || 'N/A'}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Reference Number and PO Number - Hidden for ERL and ERGR */}
                        {!shouldHideField('reference_number', financialRequest?.request_type) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Reference Number
                              </label>
                              <div className={`px-3 py-2 rounded-md border ${
                                theme === 'dark' 
                                  ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}>
                                {item.reference_number || 'N/A'}
                              </div>
                            </div>
                            {!shouldHideField('po_number', financialRequest?.request_type) && (
                              <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                  PO Number
                                </label>
                                <div className={`px-3 py-2 rounded-md border ${
                                  theme === 'dark' 
                                    ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}>
                                  {item.po_number || 'N/A'}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Due Date, Cash Advance, Form of Payment - Hidden for ERL and ERGR */}
                        {(!shouldHideField('due_date', financialRequest?.request_type) || 
                          !shouldHideField('cash_advance', financialRequest?.request_type) || 
                          !shouldHideField('form_of_payment', financialRequest?.request_type)) && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            {!shouldHideField('due_date', financialRequest?.request_type) && (
                              <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                  Due Date
                                </label>
                                <div className={`px-3 py-2 rounded-md border ${
                                  theme === 'dark' 
                                    ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}>
                                  {formatDate(item.due_date)}
                                </div>
                              </div>
                            )}
                            {!shouldHideField('cash_advance', financialRequest?.request_type) && (
                              <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                  Cash Advance?
                                </label>
                                <div className={`px-3 py-2 rounded-md border ${
                                  theme === 'dark' 
                                    ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}>
                                  {item.cash_advance === 'yes' || item.cash_advance === true ? 'Yes' : 'No'}
                                </div>
                              </div>
                            )}
                            {!shouldHideField('form_of_payment', financialRequest?.request_type) && (
                              <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                  Form of Payment
                                </label>
                                <div className={`px-3 py-2 rounded-md border ${
                                  theme === 'dark' 
                                    ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}>
                                  {item.form_of_payment || 'N/A'}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* ERGR/ERL specific fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              CARF No.
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.carf_no || 'N/A'}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              PCV No.
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.pcv_no || 'N/A'}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Invoice Date
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {formatDate(item.invoice_date)}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Invoice #
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.invoice_number || 'N/A'}
                            </div>
                          </div>
                        </div>

                        {/* Supplier Name */}
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Supplier's/Store Name
                          </label>
                          <div className={`px-3 py-2 rounded-md border ${
                            theme === 'dark' 
                              ? 'bg-slate-600 border-slate-500 text-slate-200' 
                              : 'bg-white border-slate-200 text-slate-800'
                          }`}>
                            {item.supplier_name || 'N/A'}
                          </div>
                        </div>

                        {/* TIN and Address */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              TIN
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.tin || 'N/A'}
                            </div>
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Address
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.address || 'N/A'}
                            </div>
                          </div>
                        </div>

                        {/* Tax-related fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Gross Amount
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {formatCurrency(item.gross_amount)}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Vatable?
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.vatable === 'yes' ? 'Yes' : 'No'}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              VAT Amount
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {formatCurrency(item.vat_amount)}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Withholding Tax/Final Tax
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {item.withholding_tax || 'N/A'}
                            </div>
                          </div>
                        </div>

                        {/* Amount Withhold and Net Payable */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Amount Withhold
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {formatCurrency(item.amount_withhold)}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Net Payable Amount
                            </label>
                            <div className={`px-3 py-2 rounded-md border ${
                              theme === 'dark' 
                                ? 'bg-slate-600 border-slate-500 text-slate-200' 
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}>
                              {formatCurrency(item.net_payable_amount)}
                            </div>
                          </div>
                        </div>

                        {/* Item Attachments */}
                        <div className="mt-6">
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                            Item Attachments
                          </label>
                          {(() => {
                            // Filter attachments for this specific item
                            const itemAttachments = attachments.filter(attachment => 
                              attachment.item_id === item.id
                            )
                            
                            // Debug logging
                            console.log('Item ID:', item.id)
                            console.log('All attachments:', attachments)
                            console.log('Item attachments:', itemAttachments)
                            
                            if (itemAttachments.length === 0) {
                              return (
                                <div className={`text-center py-6 border-2 border-dashed rounded-lg transition-colors duration-200 ${
                                  theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                                }`}>
                                  <FileText className={`h-8 w-8 mx-auto mb-2 transition-colors duration-200 ${
                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                  }`} />
                                  <p className={`text-sm transition-colors duration-200 ${
                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                  }`}>
                                    No attachments for this item
                                  </p>
                                </div>
                              )
                            }
                            
                            return (
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 mb-3">
                                  <FileText className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Attachments ({itemAttachments.length})
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {itemAttachments.map((attachment, attachmentIndex) => (
                                    <div key={attachmentIndex} className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 hover:shadow-md ${
                                      theme === 'dark' 
                                        ? 'bg-slate-700 border-slate-600 hover:bg-slate-600' 
                                        : 'bg-slate-50 border-slate-200 hover:bg-white'
                                    }`}>
                                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                                        <div className={`p-2 rounded-lg ${
                                          theme === 'dark' ? 'bg-slate-600' : 'bg-slate-100'
                                        }`}>
                                          <FileText className={`w-4 h-4 ${
                                            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                          }`} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <p className={`text-sm font-medium truncate ${
                                            theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                          }`} title={attachment.original_filename || attachment.stored_filename || `Attachment ${attachmentIndex + 1}`}>
                                            {attachment.original_filename || attachment.stored_filename || `Attachment ${attachmentIndex + 1}`}
                                          </p>
                                          <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-xs px-2 py-1 rounded-full ${
                                              theme === 'dark' 
                                                ? 'bg-slate-600 text-slate-300' 
                                                : 'bg-slate-200 text-slate-700'
                                            }`}>
                                              {attachment.file_extension?.toUpperCase() || 'FILE'}
                                            </span>
                                            <span className={`text-xs ${
                                              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                            }`}>
                                              {attachment.human_file_size || `${(attachment.file_size / 1024 / 1024).toFixed(2)} MB`}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex items-center space-x-2 flex-shrink-0">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                          title="Download attachment"
                                          onClick={() => handleDocumentDownload(attachment)}
                                        >
                                          <Download className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Payment Details Section */}
            {activeSection === 'footer' && (
              <div className="space-y-6">
                {/* Payee and Amount - Hidden for RFP */}
                {!shouldHideField('payee', financialRequest?.request_type) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Payee
                      </label>
                      <div className={`px-3 py-2 rounded-md border ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-200' 
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}>
                        {financialRequest?.payee || 'N/A'}
                      </div>
                    </div>
                    {!shouldHideField('amount_figures', financialRequest?.request_type) && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Amount in Figures
                        </label>
                        <div className={`px-3 py-2 rounded-md border ${
                          theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600 text-slate-200' 
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}>
                          {formatCurrency(financialRequest?.amount_figures)}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Amount in Words - Hidden for RFP */}
                {!shouldHideField('amount_words', financialRequest?.request_type) && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Amount in Words
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.amount_in_words || 'N/A'}
                    </div>
                  </div>
                )}

                {/* Payment For - Hidden for RFP */}
                {!shouldHideField('payment_for', financialRequest?.request_type) && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Payment For
                    </label>
                    <div className={`px-3 py-2 rounded-md border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-slate-200' 
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      {financialRequest?.payment_for || 'N/A'}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Special Instructions
                  </label>
                  <div className={`px-3 py-2 rounded-md border ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-slate-200' 
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}>
                    {financialRequest?.special_instructions || 'N/A'}
                  </div>
                </div>

                {/* ERL specific fields - Only visible for ERL */}
                {!shouldHideField('from_company', financialRequest?.request_type) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        From Company
                      </label>
                      <div className={`px-3 py-2 rounded-md border ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-200' 
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}>
                        {financialRequest?.from_company || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        To Company
                      </label>
                      <div className={`px-3 py-2 rounded-md border ${
                        theme === 'dark' 
                          ? 'bg-slate-700 border-slate-600 text-slate-200' 
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}>
                        {financialRequest?.to_company || 'N/A'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Supporting Documents */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Supporting Documents
                    </label>
                    {(() => {
                      // Filter attachments to show only supporting documents
                      const supportingDocs = attachments.filter(attachment => 
                        attachment.attachment_type === 'supporting_document' || 
                        attachment.item_id === null || 
                        !attachment.item_id
                      )
                      
                      if (supportingDocs.length === 0) {
                        return (
                          <div className={`text-center py-8 border-2 border-dashed rounded-lg transition-colors duration-200 ${
                            theme === 'dark' ? 'border-slate-600' : 'border-slate-300'
                          }`}>
                            <FileText className={`h-12 w-12 mx-auto mb-4 transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                            }`} />
                            <p className={`transition-colors duration-200 ${
                              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                            }`}>
                              No supporting documents uploaded.
                            </p>
                          </div>
                        )
                      }
                      
                      return (
                        <div>
                          <p className={`text-sm font-medium mb-3 transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            Supporting Documents ({supportingDocs.length})
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {supportingDocs.map((attachment, index) => (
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
                                    }`} title={attachment.original_filename || attachment.stored_filename || `Document ${index + 1}`}>
                                      {attachment.original_filename || attachment.stored_filename || `Document ${index + 1}`}
                                    </p>
                                    <p className={`text-xs ${
                                      theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                    }`}>
                                      {attachment.human_file_size || `${(attachment.file_size / 1024 / 1024).toFixed(2)} MB`}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2 flex-shrink-0">
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    theme === 'dark' 
                                      ? 'bg-slate-600 text-slate-300' 
                                      : 'bg-slate-200 text-slate-700'
                                  }`}>
                                    {attachment.file_extension?.toUpperCase() || 'FILE'}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-blue-500 hover:text-blue-700"
                                    title="Download document"
                                    onClick={() => handleDocumentDownload(attachment)}
                                  >
                                    <Download className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })()}
                  </div>
                </div>

                {/* ERL specific checkboxes - Only visible for ERL */}
                {!shouldHideField('credit_to_payroll', financialRequest?.request_type) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <input 
                        type="checkbox" 
                        checked={financialRequest?.credit_to_payroll || false}
                        disabled
                        className="rounded"
                      />
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Credit To Payroll
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="checkbox" 
                        checked={financialRequest?.issue_check || false}
                        disabled
                        className="rounded"
                      />
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Issue Check
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Workflow Section */}
            {activeSection === 'workflow' && (
              <div className="space-y-8">
                {/* Enhanced Progress Header */}
                <div className={`rounded-xl border-2 p-6 shadow-lg transition-all duration-300 hover:shadow-xl ${
                  theme === 'dark' 
                    ? 'border-slate-600 bg-gradient-to-r from-slate-800 to-slate-700' 
                    : 'border-slate-200 bg-gradient-to-r from-slate-50 to-white'
                }`}>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-full ${
                        theme === 'dark' ? 'bg-slate-600' : 'bg-slate-100'
                      }`}>
                        <Activity className="h-6 w-6 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
                          Workflow Progress
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Track your request through the approval process
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium">
                          Step {workflowStatus.currentStep} of {workflowStatus.totalSteps}
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {Math.round(workflowStatus.progress)}%
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced Progress Bar */}
                  <div className="relative">
                    <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-3 mb-2 overflow-hidden">
                      <div 
                        className={`${getProgressBarColor(workflowStatus.progress)} h-3 rounded-full transition-all duration-1000 ease-out relative`}
                        style={{ width: `${workflowStatus.progress}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Started</span>
                      <span className="font-medium">Complete</span>
                    </div>
                  </div>
                </div>

                {/* Enhanced Approver Steps */}
                {workflowData?.approverSteps && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                      <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                        Approval Steps
                      </h4>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                      {Object.entries(workflowData.approverSteps)
                        .filter(([sequence]) => sequence !== '1') // Exclude requestor sequence
                        .map(([sequence, actors], stepIndex) => {
                        const originalStepNumber = parseInt(sequence)
                        const displayStepNumber = stepIndex + 1 // Re-index starting from 1
                        
                        // Check if this step has any approval
                        let stepHasApproval = false
                        actors.forEach(actor => {
                          const statusKey = `${sequence}|${actor.actor_id}|${actor.action}`
                          const status = workflowData.processStatus?.[statusKey]
                          const statusUpper = status?.toUpperCase() || ''
                          if (statusUpper === 'APPROVED' || statusUpper === 'DONE' || statusUpper === 'SUBMIT' || statusUpper === 'SUBMITTED') {
                            stepHasApproval = true
                          }
                        })
                        
                        const isCompleted = stepHasApproval
                        const isCurrent = displayStepNumber === workflowStatus.currentStep && !stepHasApproval
                        
                        return (
                          <div 
                            key={sequence} 
                            className={`group relative rounded-xl border-2 p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg ${getStepStatusColor(
                              workflowData.processStatus?.[`${sequence}|${actors[0]?.actor_id}|${actors[0]?.action}`], 
                              isCompleted, 
                              isCurrent
                            )}`}
                          >
                            {/* Step Header */}
                            <div className="flex items-center gap-4 mb-4">
                              <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                                isCompleted 
                                  ? 'border-green-500 bg-green-100 dark:bg-green-900/30' 
                                  : isCurrent 
                                  ? 'border-blue-500 bg-blue-100 dark:bg-blue-900/30' 
                                  : 'border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-700'
                              }`}>
                                {getStepIcon(sequence, workflowData.processStatus?.[`${sequence}|${actors[0]?.actor_id}|${actors[0]?.action}`], isCompleted, isCurrent)}
                              </div>
                              <div>
                                <h4 className="font-bold text-lg text-slate-800 dark:text-slate-200">
                                  Step {displayStepNumber}
                                </h4>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  {isCompleted ? 'Completed' : isCurrent ? 'In Progress' : 'Pending'}
                                </p>
                              </div>
                              {isCurrent && (
                                <div className="ml-auto">
                                  <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                    <span className="font-medium">Active</span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Actors */}
                            <div className="space-y-4">
                              {actors.map((actor, actorIndex) => {
                                const statusKey = `${sequence}|${actor.actor_id}|${actor.action}`
                                const status = workflowData.processStatus?.[statusKey] || 'Pending'
                                const isActorCompleted = status === 'Approved' || status === 'Done' || status === 'Submit' || status === 'Submitted'
                                const isActorSkipped = status?.toLowerCase().includes('skip') || status?.toLowerCase().includes('peer approved')
                                
                                // Hide actors who are skipped due to peer approval to keep UI clean
                                if (isActorSkipped) {
                                  return null
                                }
                                
                                return (
                                  <div 
                                    key={actorIndex} 
                                    className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                                      theme === 'dark' 
                                        ? 'border-slate-600 bg-slate-700/50' 
                                        : 'border-slate-200 bg-white/50'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-full ${
                                          isActorCompleted 
                                            ? 'bg-green-100 dark:bg-green-900/30' 
                                            : 'bg-slate-100 dark:bg-slate-600'
                                        }`}>
                                          <User className={`h-4 w-4 ${
                                            isActorCompleted ? 'text-green-600' : 'text-slate-600'
                                          }`} />
                                        </div>
                                        <div>
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-800 dark:text-slate-200">
                                              {actor.actor_id}
                                            </span>
                                            {getActionIcon(actor.action)}
                                          </div>
                                          <div className="flex items-center gap-2 mt-1">
                                            <span className="text-sm text-slate-600 dark:text-slate-400">
                                              {actor.action}
                                            </span>
                                            {actor.decided_at && (
                                              <span className="text-xs text-slate-500 dark:text-slate-500">
                                                • {new Date(actor.decided_at).toLocaleDateString()}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        {getStatusBadge(status)}
                                        {isActorCompleted && (
                                          <Award className="h-4 w-4 text-yellow-500" />
                                        )}
                                      </div>
                                    </div>
                                    
                                    {actor.remarks && (
                                      <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                        <p className="text-sm text-slate-700 dark:text-slate-300 italic">
                                          "{actor.remarks}"
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </div>

                            {/* Step Connector */}
                            {stepIndex < Object.keys(workflowData.approverSteps).filter(([seq]) => seq !== '1').length - 1 && (
                              <div className="absolute -right-3 top-1/2 transform -translate-y-1/2 z-10">
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                  isCompleted 
                                    ? 'border-green-500 bg-green-500' 
                                    : 'border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-700'
                                }`}>
                                  <ArrowRight className={`h-3 w-3 ${
                                    isCompleted ? 'text-white' : 'text-slate-400'
                                  }`} />
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Workflow Summary */}
                <div className={`rounded-xl border p-6 ${
                  theme === 'dark' 
                    ? 'border-slate-600 bg-slate-800/50' 
                    : 'border-slate-200 bg-slate-50'
                }`}>
                  <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="h-5 w-5 text-green-500" />
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">
                      Workflow Summary
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500">
                        {Math.round(workflowStatus.progress)}%
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Complete
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-500">
                        {workflowStatus.currentStep}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Current Step
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-slate-600 dark:text-slate-400">
                        {workflowStatus.totalSteps}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Total Steps
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-500">
                        {Math.max(0, workflowStatus.totalSteps - workflowStatus.currentStep)}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Remaining
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Transaction History Section */}
            {activeSection === 'history' && (
              <div className="space-y-6">
                {transactionHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                      theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
                    }`}>
                      <History className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                      No Transaction History
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400">
                      No workflow actions have been recorded for this request yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Latest Transaction Highlight */}
                    {transactionHistory.length > 0 && (
                      <div className={`rounded-lg border-l-4 p-4 ${
                        theme === 'dark' 
                          ? 'border-blue-400 bg-blue-950/20 border-slate-600' 
                          : 'border-blue-500 bg-blue-50 border-slate-200'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                          <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                            Latest Activity
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`px-2 py-1 rounded text-xs font-medium ${
                              theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-800'
                            }`}>
                              Step {transactionHistory[0].sequence}
                            </div>
                            <span className="text-sm text-slate-700 dark:text-slate-300">
                              {transactionHistory[0].actor_display_name || transactionHistory[0].actor_id}
                            </span>
                            {getStatusBadge(transactionHistory[0].new_status || transactionHistory[0].event)}
                          </div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {formatDateTime(transactionHistory[0].created_at)}
                          </span>
                        </div>
                        {transactionHistory[0].remarks && (
                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            {transactionHistory[0].remarks}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Transaction History Table */}
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                        <thead className={`${
                          theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50'
                        }`}>
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                              Step
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                              Approver
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                              Date & Time
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                              Remarks
                            </th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${
                          theme === 'dark' ? 'divide-slate-700 bg-slate-800' : 'divide-slate-200 bg-white'
                        }`}>
                          {transactionHistory.map((txn, index) => (
                            <tr 
                              key={txn.id || index} 
                              className={`transition-colors duration-200 ${
                                index === 0 
                                  ? theme === 'dark' 
                                    ? 'bg-blue-950/10 border-l-2 border-blue-400' 
                                    : 'bg-blue-50/50 border-l-2 border-blue-500'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                              }`}
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                    theme === 'dark' 
                                      ? 'bg-slate-600 text-slate-200' 
                                      : 'bg-slate-200 text-slate-700'
                                  }`}>
                                    {txn.sequence}
                                  </div>
                                  {index === 0 && (
                                    <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                                      <UserCheck className="h-3 w-3" />
                                      <span className="font-medium">Latest</span>
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    theme === 'dark' ? 'bg-slate-600' : 'bg-slate-200'
                                  }`}>
                                    <User className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                      {txn.actor_display_name || txn.actor_id}
                                    </div>
                                    {txn.created_by && txn.created_by !== txn.actor_id && (
                                      <div className="text-xs text-slate-500 dark:text-slate-400">
                                        by {txn.created_by}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getStatusBadge(txn.new_status || txn.event)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-1 text-sm text-slate-900 dark:text-slate-100">
                                  <Calendar className="h-4 w-4 text-slate-400" />
                                  {formatDateTime(txn.created_at)}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-900 dark:text-slate-100 max-w-xs">
                                <div className="break-words">
                                  {txn.remarks ? (
                                    <span className="text-slate-700 dark:text-slate-300">
                                      {txn.remarks}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 dark:text-slate-500 italic">
                                      —
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
