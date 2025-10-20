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
  DollarSign, 
  CreditCard,
  Banknote,
  Calendar,
  MoreHorizontal,
  Edit,
  Trash2,
  Receipt,
  FileText,
  List,
  File,
  Eye,
  Download,
  Printer,
  Filter,
  RotateCcw
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState, useEffect } from 'react'
import { router } from '@inertiajs/react'

// Component now uses real data from the FinancialRequestController

export default function Disbursements({ auth, financialRequests = [], categorizedRequests = {}, requestTypeCounts: serverRequestTypeCounts = {} }) {
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('pending')
  const [activeFilter, setActiveFilter] = useState('')
  const [filteredRequests, setFilteredRequests] = useState(financialRequests)

  // Get current tab requests
  const getCurrentTabRequests = () => {
    // Use categorized requests from server if available, otherwise categorize locally
    if (categorizedRequests && Object.keys(categorizedRequests).length > 0) {
      return categorizedRequests[activeTab] || []
    }
    
    // Fallback to local categorization
    const categorized = categorizeRequests(filteredRequests)
    return categorized[activeTab] || []
  }

  // Enhanced workflow status calculation (matching View.jsx logic)
  const getWorkflowStatus = (request) => {
    if (!request.workflowData) return { currentStep: 1, totalSteps: 6, progress: 0, isCostCenterApproved: false }
    
    const { processStatus = {}, approverSteps = {}, totalSteps: templateTotalSteps = 0 } = request.workflowData
    const totalSteps = templateTotalSteps > 0 ? templateTotalSteps : Object.keys(approverSteps).length
    let completedSteps = 0
    let currentStep = 1
    let isCostCenterApproved = false
    
    // Check each step to see if it's completed
    Object.entries(approverSteps).forEach(([sequence, actors]) => {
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
          
          // Check if this is cost center approval (typically step 1)
          if (sequence === '1' && (actor.actor_id?.toLowerCase().includes('cost') || actor.action?.toLowerCase().includes('cost'))) {
            isCostCenterApproved = true
          }
        }
      })
      
      // If this step has approval, mark it as completed and move to next step
      if (stepIsCompleted) {
        completedSteps++
        currentStep = parseInt(sequence) + 1
      } else {
        // If this step doesn't have approval yet, this is the current step
        if (parseInt(sequence) <= currentStep) {
          currentStep = parseInt(sequence)
        }
      }
    })
    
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

  // Get workflow gauge data excluding requestor (sequence = 1)
  const getWorkflowGaugeData = (request) => {
    if (!request.workflowData) return { currentStep: 0, totalSteps: 0, progress: 0, steps: [] }
    
    const { processStatus = {}, approverSteps = {}, totalSteps: templateTotalSteps = 0 } = request.workflowData
    
    // Calculate total steps excluding sequence 1 (requestor)
    // If we have template total steps, subtract 1 for requestor
    // Otherwise, count all sequences and subtract 1
    const allSequences = Object.keys(approverSteps).map(s => parseInt(s)).sort((a, b) => a - b)
    const hasRequestorSequence = allSequences.includes(1)
    const totalSteps = templateTotalSteps > 0 ? 
      (hasRequestorSequence ? templateTotalSteps - 1 : templateTotalSteps) :
      (hasRequestorSequence ? allSequences.length - 1 : allSequences.length)
    
    // Filter out sequence 1 (requestor) and create steps array
    const filteredSequences = Object.entries(approverSteps)
      .filter(([sequence]) => sequence !== '1')
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
    
    let completedSteps = 0
    let currentStep = 0
    const steps = []
    
    filteredSequences.forEach(([sequence, actors], index) => {
      let stepIsCompleted = false
      let currentActor = ''
      
      // Check if any actor in this step has approved
      actors.forEach(actor => {
        const statusKey = `${sequence}|${actor.actor_id}|${actor.action}`
        const status = processStatus[statusKey]
        const statusUpper = status?.toUpperCase() || ''
        
        if (statusUpper === 'APPROVED' || statusUpper === 'DONE' || statusUpper === 'SUBMIT' || statusUpper === 'SUBMITTED') {
          stepIsCompleted = true
        }
        currentActor = actor.actor_id || actor.action || 'Unknown'
      })
      
      // Map sequence to step names
      const stepName = sequence === '2' ? 'Cost Center Head' :
                     sequence === '3' ? 'Accounting Head' :
                     sequence === '4' ? 'Controller' :
                     sequence === '5' ? 'Cashier' :
                     sequence === '6' ? 'Finance Director' :
                     `Step ${sequence}`
      
      steps.push({
        sequence: parseInt(sequence),
        name: stepName,
        isCompleted: stepIsCompleted,
        actor: currentActor
      })
      
      if (stepIsCompleted) {
        completedSteps++
      } else if (currentStep === 0) {
        currentStep = index + 1
      }
    })
    
    // If all steps are completed, currentStep should be totalSteps + 1
    if (completedSteps >= totalSteps) {
      currentStep = totalSteps + 1
    }
    
    const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0
    
    return {
      currentStep: Math.min(currentStep, totalSteps + 1),
      totalSteps,
      progress: Math.min(progress, 100),
      steps
    }
  }

  // Categorize requests by status (enhanced with workflow logic)
  const categorizeRequests = (requests) => {
    const pending = []
    const ongoing = []
    const approved = []
    const cancelled = []

    requests.forEach(req => {
      const statusRaw = (req.status_to_show || req.status || '').toLowerCase()
      const workflowStatus = getWorkflowStatus(req)
      
      if (statusRaw === 'approved' || statusRaw === 'done' || workflowStatus.progress === 100) {
        approved.push(req)
      } else if (statusRaw === 'cancelled' || statusRaw === 'canceled') {
        cancelled.push(req)
      } else if (statusRaw === 'declined' || statusRaw === 'rejected' || statusRaw.includes('return')) {
        pending.push(req)
      } else if (workflowStatus.isCostCenterApproved || workflowStatus.currentStep > 1) {
        // Move to ongoing if cost center has approved or if we're past step 1
        ongoing.push(req)
      } else {
        // Only show in pending if it's still at step 1 and cost center hasn't approved
        pending.push(req)
      }
    })

    return { pending, ongoing, approved, cancelled }
  }

  // Apply filter by request type
  const applyFilter = (filterType) => {
    setActiveFilter(filterType)
    if (!filterType) {
      setFilteredRequests(financialRequests)
    } else {
      setFilteredRequests(financialRequests.filter(req => req.request_type === filterType))
    }
  }

  // Get request type counts
  const getRequestTypeCounts = () => {
    // Use server data if available, otherwise calculate locally
    if (serverRequestTypeCounts && Object.keys(serverRequestTypeCounts).length > 0) {
      return serverRequestTypeCounts
    }
    
    const counts = { RFP: 0, ERL: 0, ERGR: 0 }
    financialRequests.forEach(req => {
      if (counts.hasOwnProperty(req.request_type)) {
        counts[req.request_type]++
      }
    })
    return counts
  }

  // Get tab counts
  const getTabCounts = () => {
    // Use server data if available, otherwise calculate locally
    if (categorizedRequests && Object.keys(categorizedRequests).length > 0) {
      return {
        pending: categorizedRequests.pending?.length || 0,
        ongoing: categorizedRequests.ongoing?.length || 0,
        approved: categorizedRequests.approved?.length || 0,
        cancelled: categorizedRequests.cancelled?.length || 0
      }
    }
    
    const categorized = categorizeRequests(filteredRequests)
    return {
      pending: categorized.pending.length,
      ongoing: categorized.ongoing.length,
      approved: categorized.approved.length,
      cancelled: categorized.cancelled.length
    }
  }

  const handleCreateFinancialRequest = async (requestData) => {
    try {
      // Submit to the API endpoint
      const response = await fetch('/disbursements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
        },
        body: JSON.stringify(requestData)
      })
      
      if (response.ok) {
        // Redirect to disbursements page to see the new request
        router.visit('/disbursements')
      } else {
        console.error('Failed to create disbursement')
      }
    } catch (error) {
      console.error('Error creating disbursement:', error)
    }
  }

  const handlePrint = (docNumber, requestType) => {
    // Open print window with the disbursement
    const printUrl = `/api/financial-requests/print?doc_number=${encodeURIComponent(docNumber)}&doc_type=${encodeURIComponent(requestType)}`
    window.open(printUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes')
  }

  const handleDownload = (docNumber, requestType) => {
    // Open download window with the disbursement
    const downloadUrl = `/api/financial-requests/download?doc_number=${encodeURIComponent(docNumber)}&doc_type=${encodeURIComponent(requestType)}&download=1`
    window.open(downloadUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes')
  }

  const requestTypeCountsData = getRequestTypeCounts()
  const tabCounts = getTabCounts()
  const currentRequests = getCurrentTabRequests()

  return (
    <Layout auth={auth}>
      <div className="space-y-8">
        {/* Header Section */}
        <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Disbursement Management</h1>
              <p className="text-slate-300 text-sm sm:text-base lg:text-lg">
                View and manage disbursements
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => router.visit('/disbursements/new')}
                className={`gap-2 transition-colors duration-200 ${
                  theme === 'dark' 
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                    : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create</span>
                <span className="sm:hidden">Create</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Request Type Filter Tiles */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3">
          <div 
            className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 cursor-pointer ${
              activeFilter === 'RFP' 
                ? 'bg-blue-600' 
                : theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
            }`}
            onClick={() => applyFilter(activeFilter === 'RFP' ? '' : 'RFP')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">RFP</p>
                <p className="text-3xl font-bold">{requestTypeCountsData.RFP}</p>
                <p className="text-xs text-slate-400">Click to show only RFP requests</p>
              </div>
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div 
            className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 cursor-pointer ${
              activeFilter === 'ERL' 
                ? 'bg-green-600' 
                : theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
            }`}
            onClick={() => applyFilter(activeFilter === 'ERL' ? '' : 'ERL')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">ERL</p>
                <p className="text-3xl font-bold">{requestTypeCountsData.ERL}</p>
                <p className="text-xs text-slate-400">Click to show only ERL requests</p>
              </div>
              <List className="h-8 w-8 text-slate-400" />
            </div>
          </div>
          <div 
            className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 cursor-pointer ${
              activeFilter === 'ERGR' 
                ? 'bg-purple-600' 
                : theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
            }`}
            onClick={() => applyFilter(activeFilter === 'ERGR' ? '' : 'ERGR')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm font-medium">ERGR</p>
                <p className="text-3xl font-bold">{requestTypeCountsData.ERGR}</p>
                <p className="text-xs text-slate-400">Click to show only ERGR requests</p>
              </div>
              <File className="h-8 w-8 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        {activeFilter && (
          <div className={`rounded-lg p-4 border transition-colors duration-200 ${
            theme === 'dark' 
              ? 'bg-blue-900/20 border-blue-700 text-blue-200' 
              : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span className="font-medium">Filter Active:</span>
                <span>Showing only {activeFilter} requests</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => applyFilter('')}
                className="text-blue-600 hover:text-blue-800"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Show All
              </Button>
            </div>
          </div>
        )}

        {/* Tabbed Interface */}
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
            }`}>Financial Requests</h3>
            <p className={`text-sm transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>View and manage requests</p>
          </div>

          {/* Tabs */}
          <div className={`border-b transition-colors duration-200 ${
            theme === 'dark' ? 'border-slate-600' : 'border-slate-200'
          }`}>
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {[
                { id: 'pending', label: 'Pending', count: tabCounts.pending, description: 'Newly created requests and those waiting for Cost Center Head approval' },
                { id: 'ongoing', label: 'On-Going', count: tabCounts.ongoing, description: 'Requests approved by Cost Center Head, now in further approval process' },
                { id: 'approved', label: 'Approved', count: tabCounts.approved, description: 'Fully approved requests' },
                { id: 'cancelled', label: 'Cancelled', count: tabCounts.cancelled, description: 'Cancelled requests' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? theme === 'dark'
                        ? 'border-blue-400 text-blue-400'
                        : 'border-blue-600 text-blue-600'
                      : theme === 'dark'
                        ? 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-500'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                  title={tab.description}
                >
                  {tab.label}
                  <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                    activeTab === tab.id
                      ? theme === 'dark'
                        ? 'bg-blue-900 text-blue-200'
                        : 'bg-blue-100 text-blue-800'
                      : theme === 'dark'
                        ? 'bg-slate-700 text-slate-300'
                        : 'bg-slate-100 text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Tab-specific alerts */}
            {activeTab === 'pending' && (
              <div className={`mb-4 p-4 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-blue-900/20 border-blue-700 text-blue-200' 
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}>
                <div className="flex items-start gap-2">
                  <div className="h-5 w-5 text-blue-500 mt-0.5">ℹ</div>
                  <div>
                    <p className="font-medium">Note:</p>
                    <p className="text-sm">This tab shows newly created requests and those waiting for Cost Center Head approval. Requests will move to "On-Going" once the Cost Center Head has approved them.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ongoing' && (
              <div className={`mb-4 p-4 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-green-900/20 border-green-700 text-green-200' 
                  : 'bg-green-50 border-green-200 text-green-800'
              }`}>
                <div className="flex items-start gap-2">
                  <div className="h-5 w-5 text-green-500 mt-0.5">✓</div>
                  <div>
                    <p className="font-medium">Note:</p>
                    <p className="text-sm">This tab shows requests that have been approved by the Cost Center Head and are now in the further approval process (Accounting, Controller, Cashier, etc.).</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cancelled' && (
              <div className={`mb-4 p-4 rounded-lg border transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'bg-orange-900/20 border-orange-700 text-orange-200' 
                  : 'bg-orange-50 border-orange-200 text-orange-800'
              }`}>
                <div className="flex items-start gap-2">
                  <div className="h-5 w-5 text-orange-500 mt-0.5">ℹ</div>
                  <div>
                    <p className="font-medium">Note:</p>
                    <p className="text-sm">This tab shows cancelled requests only. Declined requests appear in the Pending tab for further action.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Table */}
          <div className="overflow-x-auto">
            <Table>
            <TableHeader>
              <TableRow className={`transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
              }`}>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>#</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>Document Number</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>Payee</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>Created By</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                    }`}>Amount</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Status</TableHead>
                <TableHead className={`font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Created</TableHead>
                <TableHead className={`w-[50px] font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                }`}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                  {currentRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Receipt className="h-12 w-12 text-slate-400" />
                          <p className={`text-lg font-medium transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                          }`}>No records to display</p>
                    </div>
                  </TableCell>
                    </TableRow>
                  ) : (
                    currentRequests.map((request) => (
                      <TableRow key={request.id} className={`transition-colors ${
                        theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                      }`}>
                        <TableCell className="font-medium">{request.id}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                            theme === 'dark' 
                              ? 'bg-blue-900 text-blue-200' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {request.doc_number}
                      </span>
                        </TableCell>
                        <TableCell>{request.payee}</TableCell>
                        <TableCell>{request.created_by_name}</TableCell>
                        <TableCell className="text-right">
                          ₱{request.items_total.toLocaleString()}
                  </TableCell>
                  <TableCell>
                            <div className="space-y-2">
                              {(() => {
                                const workflowStatus = getWorkflowStatus(request)
                                const statusDisplay = workflowStatus.progress === 100 ? 'approved' : 
                                                   activeTab === 'cancelled' ? 'cancelled' :
                                                   workflowStatus.isCostCenterApproved || workflowStatus.currentStep > 1 ? 'ongoing' : 'pending'
                                
                                return (
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                                        statusDisplay === 'approved' 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                            : statusDisplay === 'pending'
                                            ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                            : statusDisplay === 'cancelled'
                                            ? 'bg-red-100 text-red-800 border border-red-200'
                                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
                                          statusDisplay === 'approved' ? 'bg-emerald-500' : 
                                          statusDisplay === 'pending' ? 'bg-yellow-500' : 
                                          statusDisplay === 'cancelled' ? 'bg-red-500' : 'bg-blue-500'
                        }`}></div>
                                      {statusDisplay.charAt(0).toUpperCase() + statusDisplay.slice(1)}
                      </span>
                                )
                              })()}
                              
                              {(() => {
                                const gaugeData = getWorkflowGaugeData(request)
                                if (gaugeData.totalSteps === 0) return null
                                
                                return (
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-slate-600">
                                        {gaugeData.currentStep > gaugeData.totalSteps ? 'Completed' : 
                                         gaugeData.currentStep === 0 ? 'Not Started' :
                                         gaugeData.steps[gaugeData.currentStep - 1]?.name || 'Processing'}
                                      </span>
                                      <span className="text-slate-500">
                                        {gaugeData.currentStep > gaugeData.totalSteps ? gaugeData.totalSteps : gaugeData.currentStep} of {gaugeData.totalSteps}
                                      </span>
                                    </div>
                                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                                      <div 
                                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                                        style={{ width: `${gaugeData.progress}%` }}
                                      ></div>
                                    </div>
                                    
                                    {/* Current Approver */}
                                    {(() => {
                                      const currentStep = gaugeData.currentStep
                                      const currentStepData = gaugeData.steps[currentStep - 1]
                                      
                                      if (!currentStepData || currentStep > gaugeData.totalSteps) return null
                                      
                                      return (
                                        <div className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                                          <span className="font-medium">Current: </span>
                                          <span>{currentStepData.name}</span>
                                          {currentStepData.actor && currentStepData.actor !== 'Unknown' && (
                                            <span className="text-slate-500 ml-1">({currentStepData.actor})</span>
                                          )}
                                        </div>
                                      )
                                    })()}
                                  </div>
                                )
                              })()}
                            </div>
                  </TableCell>
                  <TableCell className={`text-sm transition-colors duration-200 ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                          {new Date(request.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                          <div className="flex items-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0"
                              onClick={() => router.visit(`/disbursements/view/${request.view_token}`)}
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {(() => {
                              const workflowStatus = getWorkflowStatus(request)
                              const canEdit = request.can_edit && 
                                             activeTab !== 'ongoing' && 
                                             !workflowStatus.isCostCenterApproved && 
                                             workflowStatus.currentStep === 1
                              
                              return canEdit ? (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 w-8 p-0"
                                  title="Edit Request"
                                  onClick={() => router.visit(`/disbursements/edit/${request.edit_token}`)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              ) : null
                            })()}
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0"
                              title="Print Request"
                              onClick={() => handlePrint(request.doc_number, request.request_type)}
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0"
                              title="Download Request"
                              onClick={() => handleDownload(request.doc_number, request.request_type)}
                            >
                              <Download className="h-4 w-4" />
                    </Button>
                          </div>
                  </TableCell>
                </TableRow>
                    ))
                  )}
            </TableBody>
            </Table>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  )
}
