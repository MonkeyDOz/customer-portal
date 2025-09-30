<?php

namespace App\Http\Controllers;

use App\Models\FinancialRequest;
use App\Models\FinancialRequestItem;
use App\Models\FinancialRequestAttachment;
use App\Models\WorkflowActionLog;
use App\Models\WorkflowProcess;
use App\Models\WorkflowTemplate;
use App\Models\WorkflowType;
use App\Http\Requests\StoreFinancialRequestRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FinancialRequestController extends Controller
{
    /**
     * Encrypt doc_number to create a secure token
     */
    private function encryptDocNumber($docNumber)
    {
        return encrypt($docNumber);
    }

    /**
     * Decrypt token to get doc_number
     */
    private function decryptToken($token)
    {
        try {
            return decrypt($token);
        } catch (\Exception $e) {
            abort(404, 'Invalid token');
        }
    }

    /**
     * Generate a secure token for a doc_number
     */
    public function generateToken($docNumber)
    {
        return $this->encryptDocNumber($docNumber);
    }
    /**
     * Display a listing of disbursements
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        
        // Get disbursements for the current user
        $financialRequests = FinancialRequest::where('created_by_user_id', $user->id)
            ->with(['items', 'attachments', 'createdBy'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Transform the data to match the frontend structure
        $transformedRequests = $financialRequests->map(function ($request) {
            // Get workflow data for this request
            $workflowData = $this->getWorkflowData($request);
            
            return [
                'id' => $request->id,
                'request_type' => $request->request_type,
                'doc_number' => $request->doc_number,
                'view_token' => $this->encryptDocNumber($request->doc_number),
                'edit_token' => $this->encryptDocNumber($request->doc_number),
                'company' => $request->company,
                'doc_type' => $request->doc_type,
                'doc_date' => $request->doc_date?->format('Y-m-d'),
                'payee' => $request->payee,
                'amount_figures' => $request->amount_figures,
                'currency' => $request->currency,
                'status' => $request->status,
                'status_to_show' => $request->status_to_show,
                'expenditure_type' => $request->expenditure_type,
                'payment_for' => $request->payment_for,
                'created_at' => $request->created_at?->format('Y-m-d H:i:s'),
                'created_by_name' => $request->createdBy?->display_name ?? 'Unknown',
                'items_total' => $request->total_amount,
                'can_edit' => $request->can_edit,
                'current_approvers' => $request->current_approvers,
                'approved_sequences' => $request->approved_sequences,
                'total_sequences' => $request->total_sequences,
                'cost_center_approved' => $request->cost_center_approved,
                'workflowData' => $workflowData,
            ];
        });

        // Categorize requests by status
        $categorizedRequests = $this->categorizeRequests($transformedRequests);
        
        // Get request type counts
        $requestTypeCounts = $this->getRequestTypeCounts($transformedRequests);

        return Inertia::render('Disbursement/Index', [
            'financialRequests' => $transformedRequests,
            'categorizedRequests' => $categorizedRequests,
            'requestTypeCounts' => $requestTypeCounts,
        ]);
    }

    /**
     * Store a newly created disbursement
     */
    public function store(Request $request)
    {
        $user = auth()->user();
        
        $validated = $request->validate([
            'request_type' => 'required|in:RFP,ERL,ERGR',
            'company' => 'required|string|max:150',
            'doc_type' => 'nullable|string|max:150',
            'doc_number' => 'nullable|string|max:150',
            'doc_date' => 'nullable|date',
            'cost_center' => 'nullable|string|max:150',
            'expenditure_type' => 'nullable|in:capex,opex',
            'balance' => 'nullable|numeric',
            'budget' => 'nullable|numeric',
            'currency' => 'nullable|string|max:10',
            'amount_figures' => 'nullable|numeric',
            'payee' => 'nullable|string|max:255',
            'amount_in_words' => 'nullable|string|max:500',
            'payment_for' => 'nullable|string',
            'special_instructions' => 'nullable|string',
            'is_budgeted' => 'nullable|boolean',
            'from_company' => 'nullable|string|max:150',
            'to_company' => 'nullable|string|max:150',
            'credit_to_payroll' => 'nullable|boolean',
            'issue_check' => 'nullable|boolean',
            'items' => 'nullable|array',
            'attachments' => 'nullable|array',
        ]);

        // Create the disbursement
        $financialRequest = FinancialRequest::create([
            ...$validated,
            'created_by_user_id' => $user->id,
            'status' => 'pending',
        ]);

        // Create items if provided
        if (isset($validated['items']) && is_array($validated['items'])) {
            foreach ($validated['items'] as $itemData) {
                FinancialRequestItem::create([
                    'doc_number' => $financialRequest->doc_number,
                    ...$itemData,
                ]);
            }
        }

        // Handle attachments if provided
        if (isset($validated['attachments']) && is_array($validated['attachments'])) {
            foreach ($validated['attachments'] as $attachmentData) {
                FinancialRequestAttachment::create([
                    'doc_number' => $financialRequest->doc_number,
                    ...$attachmentData,
                ]);
            }
        }

        return redirect()->route('disbursements.index')
            ->with('success', 'Financial request created successfully.');
    }

    /**
     * Store a newly created disbursement with comprehensive workflow and attachment handling
     * This method follows the same pattern as save_financial_request.php
     */
    public function storeComprehensive(Request $request)
    {
        \Log::info('storeComprehensive method called');
        
        try {
            $user = auth()->user();
            \Log::info('User authenticated:', ['user_id' => $user ? $user->id : 'null']);
        } catch (\Exception $e) {
            \Log::error('Authentication error:', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Authentication failed'], 401);
        }
        
        // Start database transaction
        \DB::beginTransaction();
        
        try {
            // Get data from request (temporarily without validation)
            $validated = $request->all();
            
            // Debug: Log the received data
            \Log::info('Financial Request Data Received:', $validated);

            // Parse JSON fields that come as strings
            if (isset($validated['items']) && is_string($validated['items'])) {
                $validated['items'] = json_decode($validated['items'], true) ?? [];
            }
            
            if (isset($validated['supportingDocuments']) && is_string($validated['supportingDocuments'])) {
                $validated['supportingDocuments'] = json_decode($validated['supportingDocuments'], true) ?? [];
            }

            // Debug: Log parsed items data
            \Log::info('Parsed items data:', ['items' => $validated['items'] ?? 'not set', 'type' => gettype($validated['items'] ?? null)]);

            // Auto-generate doc_type if not provided
            if (!isset($validated['doc_type']) || !$validated['doc_type']) {
                $validated['doc_type'] = $validated['request_type'] ?? 'RFP';
            }

            // Fix expenditure_type to match database ENUM values
            if (isset($validated['expenditure_type'])) {
                // Map form values to database ENUM values
                $expenditureTypeMap = [
                    'inventory' => 'opex',
                    'capex' => 'capex',
                    'opex' => 'opex',
                    'capital' => 'capex',
                    'operational' => 'opex'
                ];
                $validated['expenditure_type'] = $expenditureTypeMap[$validated['expenditure_type']] ?? 'opex';
            } else {
                $validated['expenditure_type'] = 'opex'; // Default value
            }

            // Fix request_type to match database ENUM values
            if (isset($validated['request_type'])) {
                $validated['request_type'] = strtoupper($validated['request_type']);
                if (!in_array($validated['request_type'], ['RFP', 'ERL', 'ERGR'])) {
                    $validated['request_type'] = 'RFP'; // Default value
                }
            } else {
                $validated['request_type'] = 'RFP'; // Default value
            }

            // Fix form_of_payment to match database ENUM values
            if (isset($validated['items']) && is_array($validated['items'])) {
                foreach ($validated['items'] as &$itemData) {
                    if (isset($itemData['form_of_payment'])) {
                        $allowedFormOfPayment = ['corporate_check', 'wire_transfer', 'cash', 'manager_check', 'credit_to_account', 'others'];
                        if (!in_array($itemData['form_of_payment'], $allowedFormOfPayment)) {
                            $itemData['form_of_payment'] = 'corporate_check'; // Default value
                        }
                    } else {
                        $itemData['form_of_payment'] = 'corporate_check'; // Default value
                    }

                    // Fix vatable to match database ENUM values
                    if (isset($itemData['vatable'])) {
                        $allowedVatable = ['yes', 'no'];
                        if (!in_array($itemData['vatable'], $allowedVatable)) {
                            $itemData['vatable'] = 'yes'; // Default value
                        }
                    } else {
                        $itemData['vatable'] = 'yes'; // Default value
                    }
                }
            }

            // Auto-generate doc_number if not provided
            if (!isset($validated['doc_number']) || !$validated['doc_number']) {
                $validated['doc_number'] = $this->generateDocNumber($validated['request_type'] ?? 'RFP', $validated['company'] ?? 'Unknown', $validated['cost_center'] ?? '');
            }

            // Ensure doc_number is unique
            $validated['doc_number'] = $this->ensureUniqueDocNumber($validated['doc_number']);

            // Create the financial request
            $financialRequestData = [
                'request_type' => $validated['request_type'],
                'company' => $validated['company'],
                'doc_type' => $validated['doc_type'],
                'doc_number' => $validated['doc_number'],
                'doc_date' => $validated['doc_date'],
                'cost_center' => $validated['cost_center'],
                'expenditure_type' => $validated['expenditure_type'],
                'balance' => $validated['balance'],
                'budget' => $validated['budget'],
                'currency' => $validated['currency'],
                'amount_figures' => $validated['amount_figures'],
                'payee' => $validated['payee'],
                'amount_in_words' => $validated['amount_in_words'],
                'payment_for' => $validated['payment_for'],
                'special_instructions' => $validated['special_instructions'],
                'is_budgeted' => $validated['is_budgeted'] === 'yes' ? 1 : 0,
                'from_company' => $validated['from_company'],
                'to_company' => $validated['to_company'],
                'credit_to_payroll' => $validated['credit_to_payroll'] ? 1 : 0,
                'issue_check' => $validated['issue_check'] ? 1 : 0,
                'created_by_user_id' => $user->id,
                'status' => 'pending',
            ];
            
            \Log::info('Creating Financial Request with data:', $financialRequestData);
            
            $financialRequest = FinancialRequest::create($financialRequestData);
            
            \Log::info('Financial Request created with ID:', ['id' => $financialRequest->id, 'doc_number' => $financialRequest->doc_number]);

            // Create items
            $itemIds = [];
            if (isset($validated['items']) && is_array($validated['items'])) {
                foreach ($validated['items'] as $itemData) {
                // Map category_code to sap_account_code if needed
                if (isset($itemData['category']) && $itemData['category']) {
                    $sapCode = $this->getSapAccountCode($itemData['category']);
                    if ($sapCode) {
                        $itemData['category'] = $sapCode;
                    }
                }

                $item = FinancialRequestItem::create([
                    'doc_number' => $financialRequest->doc_number,
                    'category' => $itemData['category'],
                    'description' => $itemData['description'],
                    'reference_number' => $itemData['reference_number'] ?? '',
                    'po_number' => $itemData['po_number'] ?? '',
                    'due_date' => !empty($itemData['due_date']) ? $itemData['due_date'] : null,
                    'cash_advance' => $itemData['cash_advance'] === 'yes' ? 1 : 0,
                    'form_of_payment' => $itemData['form_of_payment'] ?? '',
                    'gross_amount' => $itemData['gross_amount'],
                    'vatable' => $itemData['vatable'],
                    'vat_amount' => $itemData['vat_amount'],
                    'withholding_tax' => $itemData['withholding_tax'],
                    'amount_withhold' => $itemData['amount_withhold'],
                    'net_payable_amount' => $itemData['net_payable_amount'],
                    'carf_no' => $itemData['carf_no'] ?? '',
                    'pcv_no' => $itemData['pcv_no'] ?? '',
                    'invoice_date' => !empty($itemData['invoice_date']) ? $itemData['invoice_date'] : null,
                    'invoice_number' => $itemData['invoice_number'] ?? '',
                    'supplier_name' => $itemData['supplier_name'] ?? '',
                    'tin' => $itemData['tin'] ?? '',
                    'address' => $itemData['address'] ?? '',
                ]);
                
                $itemIds[] = $item->id;
                }
            }

            // Handle file attachments
            $this->handleFileAttachments($request, $financialRequest->doc_number, $itemIds);

            // Initialize workflow process
            $this->initializeWorkflowProcess($financialRequest);

            // Send notifications
            $this->sendNotification($financialRequest);

            // Commit transaction
            \DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Financial request saved successfully',
                'doc_number' => $financialRequest->doc_number,
                'financial_request_id' => $financialRequest->id,
            ]);

        } catch (\Exception $e) {
            // Rollback transaction
            \DB::rollback();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to save financial request: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Show the specified disbursement
     */
    public function show(FinancialRequest $financialRequest)
    {
        // Check if user can view this request (only creator can view)
        $user = auth()->user();
        if ($financialRequest->created_by_user_id !== $user->id) {
            abort(403, 'You are not allowed to view this record.');
        }

        // Load relationships
        $financialRequest->load(['items', 'attachments', 'createdBy']);
        
        // Transform the disbursement data
        $transformedRequest = [
            'id' => $financialRequest->id,
            'request_type' => $financialRequest->request_type,
            'company' => $financialRequest->company,
            'doc_type' => $financialRequest->doc_type,
            'doc_number' => $financialRequest->doc_number,
            'doc_date' => $financialRequest->doc_date?->format('Y-m-d'),
            'cost_center' => $financialRequest->cost_center,
            'expenditure_type' => $financialRequest->expenditure_type,
            'balance' => $financialRequest->balance,
            'budget' => $financialRequest->budget,
            'currency' => $financialRequest->currency,
            'amount_figures' => $financialRequest->amount_figures,
            'payee' => $financialRequest->payee,
            'amount_in_words' => $financialRequest->amount_in_words,
            'payment_for' => $financialRequest->payment_for,
            'special_instructions' => $financialRequest->special_instructions,
            'is_budgeted' => $financialRequest->is_budgeted,
            'from_company' => $financialRequest->from_company,
            'to_company' => $financialRequest->to_company,
            'credit_to_payroll' => $financialRequest->credit_to_payroll,
            'issue_check' => $financialRequest->issue_check,
            'status' => $financialRequest->status,
            'status_to_show' => $financialRequest->status_to_show,
            'created_at' => $financialRequest->created_at?->format('Y-m-d H:i:s'),
            'created_by_name' => $financialRequest->createdBy?->display_name ?? 'Unknown',
            'can_edit' => $financialRequest->can_edit,
        ];

        // Transform items data
        $transformedItems = $financialRequest->items->map(function ($item) {
            return [
                'id' => $item->id,
                'category' => $item->category,
                'category_name' => $item->category, // You might want to join with categories table
                'description' => $item->description,
                'reference_number' => $item->reference_number,
                'po_number' => $item->po_number,
                'due_date' => $item->due_date?->format('Y-m-d'),
                'cash_advance' => $item->cash_advance,
                'form_of_payment' => $item->form_of_payment,
                'gross_amount' => $item->gross_amount,
                'vatable' => $item->vatable,
                'vat_amount' => $item->vat_amount,
                'withholding_tax' => $item->withholding_tax,
                'amount_withhold' => $item->amount_withhold,
                'net_payable_amount' => $item->net_payable_amount,
                'carf_no' => $item->carf_no,
                'pcv_no' => $item->pcv_no,
                'invoice_date' => $item->invoice_date,
                'invoice_number' => $item->invoice_number,
                'supplier_name' => $item->supplier_name,
                'tin' => $item->tin,
                'address' => $item->address,
            ];
        });

        // Transform attachments data
        $transformedAttachments = $financialRequest->attachments->map(function ($attachment) {
            return [
                'id' => $attachment->id,
                'doc_number' => $attachment->doc_number,
                'item_id' => $attachment->item_id,
                'attachment_type' => $attachment->attachment_type,
                'original_filename' => $attachment->original_filename,
                'stored_filename' => $attachment->stored_filename,
                'file_path' => $attachment->file_path,
                'file_size' => $attachment->file_size,
                'file_size_human' => $attachment->file_size_human,
                'mime_type' => $attachment->mime_type,
                'file_extension' => $attachment->file_extension,
                'uploaded_by' => $attachment->uploaded_by,
                'uploaded_at' => $attachment->uploaded_at?->format('Y-m-d H:i:s'),
                'is_active' => $attachment->is_active,
            ];
        });

        // Get transaction history (you'll need to implement this based on your workflow system)
        $transactionHistory = $this->getTransactionHistory($financialRequest->doc_number, $financialRequest->request_type);
        
        // Get workflow data (you'll need to implement this based on your workflow system)
        $workflowData = $this->getWorkflowData($financialRequest);
        
        return Inertia::render('Disbursement/View', [
            'auth' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->display_name,
                    'email' => $user->email,
                    'username' => $user->username,
                    'photo' => $user->photo,
                    'status' => $user->status,
                    'companyid' => $user->companyid,
                ]
            ],
            'financialRequest' => $transformedRequest,
            'items' => $transformedItems,
            'attachments' => $transformedAttachments,
            'transactionHistory' => $transactionHistory,
            'workflowData' => $workflowData,
        ]);
    }

    /**
     * Get transaction history for a disbursement
     */
    private function getTransactionHistory($docNumber, $requestType)
    {
        // Fetch transaction history from work_flow_action_log table
        $actionLogs = WorkflowActionLog::where('doc_number', $docNumber)
            ->where('doc_type', $requestType)
            ->orderBy('created_at', 'desc')
            ->orderBy('sequence', 'desc')
            ->get();

        // Transform the data for frontend display
        return $actionLogs->map(function ($log) {
            return [
                'id' => $log->id,
                'sequence' => $log->sequence,
                'actor_id' => $log->actor_id,
                'actor_display_name' => $log->actor_display_name,
                'action' => $log->action,
                'prev_status' => $log->prev_status,
                'new_status' => $log->new_status,
                'event' => $log->event,
                'remarks' => $log->remarks,
                'created_by' => $log->created_by,
                'ip_address' => $log->ip_address,
                'created_at' => $log->created_at?->format('Y-m-d H:i:s'),
            ];
        })->toArray();
    }

    /**
     * Get workflow data for a disbursement
     */
    private function getWorkflowData($financialRequest)
    {
        // Fetch workflow process data from work_flow_process table
        $workflowProcesses = WorkflowProcess::where('doc_number', $financialRequest->doc_number)
            ->where('doc_type', $financialRequest->request_type)
            ->ordered()
            ->get();

        // Group by sequence to create approver steps
        $approverSteps = [];
        $processStatus = [];
        $existingSequences = [];

        foreach ($workflowProcesses as $process) {
            $sequence = $process->sequence;
            
            if (!isset($approverSteps[$sequence])) {
                $approverSteps[$sequence] = [];
            }
            
            $approverSteps[$sequence][] = [
                'actor_id' => $process->actor_id,
                'action' => $process->action,
                'status' => $process->status,
                'decided_by' => $process->decided_by,
                'decided_at' => $process->decided_at?->format('Y-m-d H:i:s'),
                'remarks' => $process->remarks,
            ];

            // Create process status key
            $statusKey = "{$sequence}|{$process->actor_id}|{$process->action}";
            $processStatus[$statusKey] = $process->status;
            
            // Track existing sequences
            if (!in_array($sequence, $existingSequences)) {
                $existingSequences[] = $sequence;
            }
        }

        // Get total steps from workflow template
        $totalSteps = 0;
        try {
            // Get workflow type and template to determine total steps
            $workflowType = WorkflowType::getByCode($financialRequest->request_type);
            if ($workflowType) {
                // Get the workflow template for this type and company
                $workflowTemplate = WorkflowTemplate::where('work_flow_type_id', $workflowType->id)
                    ->where('company', $financialRequest->company)
                    ->first();
                
                if ($workflowTemplate) {
                    // Get total steps from the workflow template
                    $totalSteps = WorkflowTemplate::getTotalSteps($workflowTemplate->work_flow_id);
                }
            }
        } catch (\Exception $e) {
            // Fallback to counting unique sequences from process data
            $totalSteps = count($existingSequences);
        }

        return [
            'processStatus' => $processStatus,
            'approverSteps' => $approverSteps,
            'existingSequences' => $existingSequences,
            'totalSteps' => $totalSteps,
            'workflowType' => $workflowType ?? null,
            'workflowTemplate' => $workflowTemplate ?? null,
        ];
    }

    /**
     * Determine workflow ID based on disbursement
     */
    private function determineWorkflowId($financialRequest)
    {
        // Get the workflow type based on request type
        $requestType = $financialRequest->request_type;
        $company = $financialRequest->company;
        
        // Try to find the workflow type by type_code
        $workflowType = WorkflowType::getByCode($requestType);
        
        if ($workflowType) {
            // Use the workflow type to find the appropriate workflow template
            $workflowTemplate = WorkflowTemplate::where('work_flow_type_id', $workflowType->id)
                ->where('company', $company)
                ->first();
            
            if ($workflowTemplate) {
                return $workflowTemplate->work_flow_id;
            }
        }
        
        // Fallback to simple mapping if no workflow type found
        switch ($requestType) {
            case 'RFP':
                return "RFP_WORKFLOW_{$company}";
            case 'ERL':
                return "ERL_WORKFLOW_{$company}";
            case 'ERGR':
                return "ERGR_WORKFLOW_{$company}";
            default:
                return "DEFAULT_WORKFLOW_{$company}";
        }
    }

    /**
     * Categorize requests by status
     */
    private function categorizeRequests($requests)
    {
        $pending = [];
        $ongoing = [];
        $approved = [];
        $cancelled = [];

        foreach ($requests as $request) {
            $statusRaw = strtolower(trim($request['status_to_show'] ?? $request['status'] ?? ''));
            $workflowData = $request['workflowData'] ?? [];
            
            // Calculate workflow status
            $workflowStatus = $this->calculateWorkflowStatus($workflowData);

            if ($statusRaw === 'approved' || $statusRaw === 'done' || $workflowStatus['progress'] === 100) {
                $approved[] = $request;
            } elseif ($statusRaw === 'cancelled' || $statusRaw === 'canceled') {
                $cancelled[] = $request;
            } elseif ($statusRaw === 'declined' || $statusRaw === 'rejected' || strpos($statusRaw, 'return') !== false) {
                $pending[] = $request;
            } elseif ($workflowStatus['isCostCenterApproved'] || $workflowStatus['currentStep'] > 1) {
                // Move to ongoing if cost center has approved or if we're past step 1
                $ongoing[] = $request;
            } else {
                // Only show in pending if it's still at step 1 and cost center hasn't approved
                $pending[] = $request;
            }
        }

        return [
            'pending' => $pending,
            'ongoing' => $ongoing,
            'approved' => $approved,
            'cancelled' => $cancelled,
        ];
    }

    /**
     * Calculate workflow status from workflow data
     */
    private function calculateWorkflowStatus($workflowData)
    {
        if (empty($workflowData)) {
            return ['currentStep' => 1, 'totalSteps' => 6, 'progress' => 0, 'isCostCenterApproved' => false];
        }
        
        $processStatus = $workflowData['processStatus'] ?? [];
        $approverSteps = $workflowData['approverSteps'] ?? [];
        $templateTotalSteps = $workflowData['totalSteps'] ?? 0;
        
        $totalSteps = $templateTotalSteps > 0 ? $templateTotalSteps : count($approverSteps);
        $completedSteps = 0;
        $currentStep = 1;
        $isCostCenterApproved = false;
        
        // Check each step to see if it's completed
        foreach ($approverSteps as $sequence => $actors) {
            $stepHasApproval = false;
            $stepIsCompleted = false;
            
            // Check if any actor in this step has approved
            foreach ($actors as $actor) {
                $statusKey = $sequence . '|' . $actor['actor_id'] . '|' . $actor['action'];
                $status = $processStatus[$statusKey] ?? '';
                $statusUpper = strtoupper($status);
                
                if (in_array($statusUpper, ['APPROVED', 'DONE', 'SUBMIT', 'SUBMITTED'])) {
                    $stepHasApproval = true;
                    $stepIsCompleted = true;
                    
                    // Check if this is cost center approval (typically step 1)
                    if ($sequence === '1' && (
                        stripos($actor['actor_id'], 'cost') !== false || 
                        stripos($actor['action'], 'cost') !== false
                    )) {
                        $isCostCenterApproved = true;
                    }
                }
            }
            
            // If this step has approval, mark it as completed and move to next step
            if ($stepIsCompleted) {
                $completedSteps++;
                $currentStep = intval($sequence) + 1;
            } else {
                // If this step doesn't have approval yet, this is the current step
                if (intval($sequence) <= $currentStep) {
                    $currentStep = intval($sequence);
                }
            }
        }
        
        // If all steps are completed, currentStep should be totalSteps + 1
        if ($completedSteps >= $totalSteps) {
            $currentStep = $totalSteps + 1;
        }
        
        $progress = $totalSteps > 0 ? ($completedSteps / $totalSteps) * 100 : 0;
        
        return [
            'currentStep' => min($currentStep, $totalSteps + 1),
            'totalSteps' => $totalSteps,
            'progress' => min($progress, 100),
            'isCostCenterApproved' => $isCostCenterApproved
        ];
    }

    /**
     * Get request type counts
     */
    private function getRequestTypeCounts($requests)
    {
        $counts = ['RFP' => 0, 'ERL' => 0, 'ERGR' => 0];
        
        foreach ($requests as $request) {
            if (isset($counts[$request['request_type']])) {
                $counts[$request['request_type']]++;
            }
        }
        
        return $counts;
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(FinancialRequest $financialRequest)
    {
        // Authorization: Only the creator can edit
        if ($financialRequest->created_by_user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        // Eager load relationships
        $financialRequest->load(['items', 'attachments', 'createdBy']);

        // Transform disbursement data
        $financialRequestData = [
            'id' => $financialRequest->id,
            'request_type' => $financialRequest->request_type,
            'company' => $financialRequest->company,
            'doc_type' => $financialRequest->doc_type,
            'doc_number' => $financialRequest->doc_number,
            'doc_date' => $financialRequest->doc_date?->format('Y-m-d'),
            'cost_center' => $financialRequest->cost_center,
            'expenditure_type' => $financialRequest->expenditure_type,
            'balance' => $financialRequest->balance,
            'budget' => $financialRequest->budget,
            'currency' => $financialRequest->currency,
            'amount_figures' => $financialRequest->amount_figures,
            'payee' => $financialRequest->payee,
            'amount_in_words' => $financialRequest->amount_in_words,
            'payment_for' => $financialRequest->payment_for,
            'special_instructions' => $financialRequest->special_instructions,
            'is_budgeted' => $financialRequest->is_budgeted,
            'from_company' => $financialRequest->from_company,
            'to_company' => $financialRequest->to_company,
            'credit_to_payroll' => $financialRequest->credit_to_payroll,
            'issue_check' => $financialRequest->issue_check,
            'status' => $financialRequest->status,
            'created_at' => $financialRequest->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $financialRequest->updated_at?->format('Y-m-d H:i:s'),
        ];

        // Transform items data
        $items = $financialRequest->items->map(function ($item) {
            return [
                'id' => $item->id,
                'category' => $item->category,
                'description' => $item->description,
                'reference_number' => $item->reference_number,
                'po_number' => $item->po_number,
                'due_date' => $item->due_date?->format('Y-m-d'),
                'cash_advance' => $item->cash_advance,
                'form_of_payment' => $item->form_of_payment,
                'gross_amount' => $item->gross_amount,
                'vatable' => $item->vatable,
                'vat_amount' => $item->vat_amount,
                'withholding_tax' => $item->withholding_tax,
                'amount_withhold' => $item->amount_withhold,
                'net_payable_amount' => $item->net_payable_amount,
                'carf_no' => $item->carf_no,
                'pcv_no' => $item->pcv_no,
                'invoice_date' => $item->invoice_date,
                'invoice_number' => $item->invoice_number,
                'supplier_name' => $item->supplier_name,
                'tin' => $item->tin,
                'address' => $item->address,
                'attachments' => $item->attachments->map(function ($attachment) {
                    return [
                        'id' => $attachment->id,
                        'original_filename' => $attachment->original_filename,
                        'file_size' => $attachment->file_size,
                        'human_file_size' => $attachment->human_file_size,
                        'mime_type' => $attachment->mime_type,
                        'file_extension' => $attachment->file_extension,
                    ];
                })->toArray(),
            ];
        })->toArray();

        // Transform attachments data
        $attachments = $financialRequest->attachments->map(function ($attachment) {
            return [
                'id' => $attachment->id,
                'attachment_type' => $attachment->attachment_type,
                'original_filename' => $attachment->original_filename,
                'file_size' => $attachment->file_size,
                'human_file_size' => $attachment->human_file_size,
                'mime_type' => $attachment->mime_type,
                'file_extension' => $attachment->file_extension,
                'uploaded_at' => $attachment->uploaded_at?->format('Y-m-d H:i:s'),
            ];
        })->toArray();

        // Get current user
        $user = auth()->user();

        return Inertia::render('Disbursement/Edit', [
            'auth' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->display_name,
                    'email' => $user->email,
                    'username' => $user->username,
                    'photo' => $user->photo,
                    'status' => $user->status,
                    'companyid' => $user->companyid,
                ]
            ],
            'financialRequest' => $financialRequestData,
            'items' => $items,
            'attachments' => $attachments,
        ]);
    }

    /**
     * Display the specified resource using encrypted token.
     */
    public function showByToken($token)
    {
        $docNumber = $this->decryptToken($token);
        $financialRequest = FinancialRequest::where('doc_number', $docNumber)->firstOrFail();
        
        // Check if user can view this request (only creator can view)
        if ($financialRequest->created_by_user_id !== auth()->id()) {
            abort(403);
        }

        // Eager load relationships
        $financialRequest->load(['items', 'attachments', 'createdBy']);

        // Transform disbursement data for frontend
        $financialRequestData = [
            'id' => $financialRequest->id,
            'request_type' => $financialRequest->request_type,
            'company' => $financialRequest->company,
            'doc_type' => $financialRequest->doc_type,
            'doc_number' => $financialRequest->doc_number,
            'edit_token' => $this->encryptDocNumber($financialRequest->doc_number),
            'doc_date' => $financialRequest->doc_date?->format('Y-m-d'),
            'cost_center' => $financialRequest->cost_center,
            'expenditure_type' => $financialRequest->expenditure_type,
            'balance' => $financialRequest->balance,
            'budget' => $financialRequest->budget,
            'currency' => $financialRequest->currency,
            'amount_figures' => $financialRequest->amount_figures,
            'payee' => $financialRequest->payee,
            'amount_in_words' => $financialRequest->amount_in_words,
            'payment_for' => $financialRequest->payment_for,
            'special_instructions' => $financialRequest->special_instructions,
            'is_budgeted' => $financialRequest->is_budgeted,
            'from_company' => $financialRequest->from_company,
            'to_company' => $financialRequest->to_company,
            'credit_to_payroll' => $financialRequest->credit_to_payroll,
            'issue_check' => $financialRequest->issue_check,
            'status' => $financialRequest->status,
            'status_to_show' => $financialRequest->status_to_show,
            'created_by_name' => $financialRequest->createdBy?->display_name,
            'items_total' => $financialRequest->items_total,
            'can_edit' => $financialRequest->can_edit,
            'current_approvers' => $financialRequest->current_approvers,
            'approved_sequences' => $financialRequest->approved_sequences,
            'total_sequences' => $financialRequest->total_sequences,
            'created_at' => $financialRequest->created_at?->format('Y-m-d H:i:s'),
        ];

        // Transform items data
        $items = $financialRequest->items->map(function ($item) {
            return [
                'id' => $item->id,
                'category' => $item->category,
                'category_name' => $item->category, // Placeholder - you might want to join with categories table
                'description' => $item->description,
                'reference_number' => $item->reference_number,
                'po_number' => $item->po_number,
                'due_date' => $item->due_date?->format('Y-m-d'),
                'cash_advance' => $item->cash_advance,
                'form_of_payment' => $item->form_of_payment,
                'gross_amount' => $item->gross_amount,
                'vatable' => $item->vatable,
                'vat_amount' => $item->vat_amount,
                'withholding_tax' => $item->withholding_tax,
                'amount_withhold' => $item->amount_withhold,
                'net_payable_amount' => $item->net_payable_amount,
                'carf_no' => $item->carf_no,
                'pcv_no' => $item->pcv_no,
                'invoice_date' => $item->invoice_date,
                'invoice_number' => $item->invoice_number,
                'supplier_name' => $item->supplier_name,
                'tin' => $item->tin,
                'address' => $item->address,
                'attachments' => $item->attachments->map(function ($attachment) {
                    return [
                        'id' => $attachment->id,
                        'original_filename' => $attachment->original_filename,
                        'file_size' => $attachment->file_size,
                        'human_file_size' => $attachment->human_file_size,
                        'mime_type' => $attachment->mime_type,
                        'file_extension' => $attachment->file_extension,
                        'uploaded_at' => $attachment->uploaded_at?->format('Y-m-d H:i:s'),
                    ];
                })->toArray(),
            ];
        })->toArray();

        // Transform attachments data
        $attachments = $financialRequest->attachments->map(function ($attachment) {
            return [
                'id' => $attachment->id,
                'attachment_type' => $attachment->attachment_type,
                'original_filename' => $attachment->original_filename,
                'file_size' => $attachment->file_size,
                'human_file_size' => $attachment->human_file_size,
                'mime_type' => $attachment->mime_type,
                'file_extension' => $attachment->file_extension,
                'uploaded_at' => $attachment->uploaded_at?->format('Y-m-d H:i:s'),
            ];
        })->toArray();

        // Get transaction history and workflow data
        $transactionHistory = $this->getTransactionHistory($financialRequest->doc_number, $financialRequest->request_type);
        $workflowData = $this->getWorkflowData($financialRequest);

        return Inertia::render('Disbursement/View', [
            'financialRequest' => $financialRequestData,
            'items' => $items,
            'attachments' => $attachments,
            'transactionHistory' => $transactionHistory,
            'workflowData' => $workflowData,
        ]);
    }

    /**
     * Show the form for editing the specified resource using encrypted token.
     */
    public function editByToken($token)
    {
        $docNumber = $this->decryptToken($token);
        $financialRequest = FinancialRequest::where('doc_number', $docNumber)->firstOrFail();
        
        // Check if user can edit this request (only creator can edit)
        if ($financialRequest->created_by_user_id !== auth()->id()) {
            abort(403);
        }

        // Eager load relationships
        $financialRequest->load(['items', 'attachments']);

        // Transform disbursement data for frontend
        $financialRequestData = [
            'id' => $financialRequest->id,
            'request_type' => $financialRequest->request_type,
            'company' => $financialRequest->company,
            'doc_type' => $financialRequest->doc_type,
            'doc_number' => $financialRequest->doc_number,
            'edit_token' => $token, // Use the same token for updates
            'doc_date' => $financialRequest->doc_date?->format('Y-m-d'),
            'cost_center' => $financialRequest->cost_center,
            'expenditure_type' => $financialRequest->expenditure_type,
            'balance' => $financialRequest->balance,
            'budget' => $financialRequest->budget,
            'currency' => $financialRequest->currency,
            'amount_figures' => $financialRequest->amount_figures,
            'payee' => $financialRequest->payee,
            'amount_in_words' => $financialRequest->amount_in_words,
            'payment_for' => $financialRequest->payment_for,
            'special_instructions' => $financialRequest->special_instructions,
            'is_budgeted' => $financialRequest->is_budgeted,
            'from_company' => $financialRequest->from_company,
            'to_company' => $financialRequest->to_company,
            'credit_to_payroll' => $financialRequest->credit_to_payroll,
            'issue_check' => $financialRequest->issue_check,
            'status' => $financialRequest->status,
            'created_at' => $financialRequest->created_at?->format('Y-m-d H:i:s'),
        ];

        // Transform items data
        $items = $financialRequest->items->map(function ($item) {
            return [
                'id' => $item->id,
                'category' => $item->category,
                'description' => $item->description,
                'reference_number' => $item->reference_number,
                'po_number' => $item->po_number,
                'due_date' => $item->due_date?->format('Y-m-d'),
                'cash_advance' => $item->cash_advance,
                'form_of_payment' => $item->form_of_payment,
                'gross_amount' => $item->gross_amount,
                'vatable' => $item->vatable,
                'vat_amount' => $item->vat_amount,
                'withholding_tax' => $item->withholding_tax,
                'amount_withhold' => $item->amount_withhold,
                'net_payable_amount' => $item->net_payable_amount,
                'carf_no' => $item->carf_no,
                'pcv_no' => $item->pcv_no,
                'invoice_date' => $item->invoice_date,
                'invoice_number' => $item->invoice_number,
                'supplier_name' => $item->supplier_name,
                'tin' => $item->tin,
                'address' => $item->address,
                'attachments' => $item->attachments->map(function ($attachment) {
                    return [
                        'id' => $attachment->id,
                        'original_filename' => $attachment->original_filename,
                        'file_size' => $attachment->file_size,
                        'human_file_size' => $attachment->human_file_size,
                        'mime_type' => $attachment->mime_type,
                        'file_extension' => $attachment->file_extension,
                        'uploaded_at' => $attachment->uploaded_at?->format('Y-m-d H:i:s'),
                    ];
                })->toArray(),
            ];
        })->toArray();

        // Transform attachments data
        $attachments = $financialRequest->attachments->map(function ($attachment) {
            return [
                'id' => $attachment->id,
                'attachment_type' => $attachment->attachment_type,
                'original_filename' => $attachment->original_filename,
                'file_size' => $attachment->file_size,
                'human_file_size' => $attachment->human_file_size,
                'mime_type' => $attachment->mime_type,
                'file_extension' => $attachment->file_extension,
                'uploaded_at' => $attachment->uploaded_at?->format('Y-m-d H:i:s'),
            ];
        })->toArray();

        // Get current user
        $user = auth()->user();

        return Inertia::render('Disbursement/Edit', [
            'auth' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->display_name,
                    'email' => $user->email,
                    'username' => $user->username,
                    'photo' => $user->photo,
                    'status' => $user->status,
                    'companyid' => $user->companyid,
                ]
            ],
            'financialRequest' => $financialRequestData,
            'items' => $items,
            'attachments' => $attachments,
        ]);
    }

    /**
     * Update the specified resource in storage using encrypted token.
     */
    public function updateByToken(Request $request, $token)
    {
        $docNumber = $this->decryptToken($token);
        $financialRequest = FinancialRequest::where('doc_number', $docNumber)->firstOrFail();
        
        // Check if user can edit this request (only creator can edit)
        if ($financialRequest->created_by_user_id !== auth()->id()) {
            abort(403);
        }

        // Validate the request
        $validatedData = $request->validate([
            'request_type' => 'required|in:RFP,ERL,ERGR',
            'company' => 'required|string|max:150',
            'doc_type' => 'required|string|max:150',
            'doc_date' => 'required|date',
            'cost_center' => 'nullable|string|max:150',
            'expenditure_type' => 'required|in:capex,opex',
            'balance' => 'nullable|numeric',
            'budget' => 'nullable|numeric',
            'currency' => 'required|string|max:10',
            'amount_figures' => 'required|numeric',
            'payee' => 'nullable|string|max:255',
            'amount_in_words' => 'nullable|string|max:500',
            'payment_for' => 'nullable|string',
            'special_instructions' => 'nullable|string',
            'is_budgeted' => 'nullable|boolean',
            'from_company' => 'nullable|string|max:150',
            'to_company' => 'nullable|string|max:150',
            'credit_to_payroll' => 'nullable|boolean',
            'issue_check' => 'nullable|boolean',
            'items' => 'required|array|min:1',
            'items.*.category' => 'nullable|string|max:150',
            'items.*.description' => 'nullable|string',
            'items.*.reference_number' => 'nullable|string|max:150',
            'items.*.po_number' => 'nullable|string|max:150',
            'items.*.due_date' => 'nullable|date',
            'items.*.cash_advance' => 'nullable|boolean',
            'items.*.form_of_payment' => 'nullable|string|max:150',
            'items.*.gross_amount' => 'required|numeric',
            'items.*.vatable' => 'nullable|string|max:150',
            'items.*.vat_amount' => 'nullable|numeric',
            'items.*.withholding_tax' => 'nullable|string|max:150',
            'items.*.amount_withhold' => 'nullable|numeric',
            'items.*.net_payable_amount' => 'required|numeric',
            'items.*.carf_no' => 'nullable|string|max:150',
            'items.*.pcv_no' => 'nullable|string|max:150',
            'items.*.invoice_date' => 'nullable|string|max:150',
            'items.*.invoice_number' => 'nullable|string|max:150',
            'items.*.supplier_name' => 'nullable|string|max:255',
            'items.*.tin' => 'nullable|string|max:150',
            'items.*.address' => 'nullable|string',
        ]);

        // Update the disbursement
        $financialRequest->update($validatedData);

        // Delete existing items and create new ones
        $financialRequest->items()->delete();
        
        foreach ($validatedData['items'] as $itemData) {
            $item = $financialRequest->items()->create($itemData);
            
            // Handle attachments for this item if they exist
            if (isset($itemData['attachments']) && is_array($itemData['attachments'])) {
                foreach ($itemData['attachments'] as $attachmentData) {
                    // For now, we'll just store the metadata
                    // In a real implementation, you'd handle file uploads here
                    $financialRequest->attachments()->create([
                        'item_id' => $item->id,
                        'attachment_type' => 'item_attachment',
                        'original_filename' => $attachmentData['name'] ?? 'unknown',
                        'stored_filename' => 'placeholder',
                        'file_path' => 'placeholder',
                        'file_size' => $attachmentData['size'] ?? 0,
                        'mime_type' => $attachmentData['type'] ?? 'application/octet-stream',
                        'file_extension' => pathinfo($attachmentData['name'] ?? 'unknown', PATHINFO_EXTENSION),
                        'uploaded_by' => auth()->user()->username ?? 'unknown',
                        'uploaded_at' => now(),
                    ]);
                }
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Financial request updated successfully'
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, FinancialRequest $financialRequest)
    {
        // Authorization: Only the creator can update
        if ($financialRequest->created_by_user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        // Validate the request
        $validatedData = $request->validate([
            'request_type' => 'required|in:RFP,ERL,ERGR',
            'company' => 'required|string|max:150',
            'doc_type' => 'required|string|max:150',
            'doc_number' => 'required|string|max:150',
            'doc_date' => 'required|date',
            'cost_center' => 'nullable|string|max:150',
            'expenditure_type' => 'nullable|in:capex,opex',
            'balance' => 'nullable|numeric',
            'budget' => 'nullable|numeric',
            'currency' => 'required|string|max:10',
            'amount_figures' => 'required|numeric',
            'payee' => 'nullable|string|max:255',
            'amount_in_words' => 'nullable|string|max:500',
            'payment_for' => 'nullable|string',
            'special_instructions' => 'nullable|string',
            'is_budgeted' => 'nullable|in:yes,no',
            'from_company' => 'nullable|string|max:150',
            'to_company' => 'nullable|string|max:150',
            'credit_to_payroll' => 'nullable|boolean',
            'issue_check' => 'nullable|boolean',
            'items' => 'required|array|min:1',
            'items.*.category' => 'nullable|string|max:150',
            'items.*.description' => 'nullable|string',
            'items.*.reference_number' => 'nullable|string|max:150',
            'items.*.po_number' => 'nullable|string|max:150',
            'items.*.due_date' => 'nullable|date',
            'items.*.cash_advance' => 'nullable|in:yes,no',
            'items.*.form_of_payment' => 'nullable|in:corporate_check,wire_transfer,cash,manager_check,credit_to_account,others',
            'items.*.gross_amount' => 'required|numeric',
            'items.*.vatable' => 'nullable|in:yes,no',
            'items.*.vat_amount' => 'nullable|numeric',
            'items.*.withholding_tax' => 'nullable|string|max:150',
            'items.*.amount_withhold' => 'nullable|numeric',
            'items.*.net_payable_amount' => 'required|numeric',
            'items.*.carf_no' => 'nullable|string|max:150',
            'items.*.pcv_no' => 'nullable|string|max:150',
            'items.*.invoice_date' => 'nullable|string|max:150',
            'items.*.invoice_number' => 'nullable|string|max:150',
            'items.*.supplier_name' => 'nullable|string|max:255',
            'items.*.tin' => 'nullable|string|max:150',
            'items.*.address' => 'nullable|string',
            'attachments' => 'nullable|array',
        ]);

        // Update the disbursement
        $financialRequest->update($validatedData);

        // Delete existing items and create new ones
        $financialRequest->items()->delete();
        
        foreach ($validatedData['items'] as $itemData) {
            $item = $financialRequest->items()->create($itemData);
            
            // Handle attachments for this item if any
            if (isset($validatedData['attachments'])) {
                foreach ($validatedData['attachments'] as $attachmentData) {
                    if ($attachmentData['item_id'] == $itemData['id'] ?? null) {
                        $financialRequest->attachments()->create([
                            'doc_number' => $financialRequest->doc_number,
                            'item_id' => $item->id,
                            'attachment_type' => 'item_attachment',
                            'original_filename' => $attachmentData['original_filename'],
                            'stored_filename' => 'placeholder_' . $attachmentData['original_filename'],
                            'file_path' => '/storage/attachments/placeholder_' . $attachmentData['original_filename'],
                            'file_size' => $attachmentData['file_size'],
                            'mime_type' => $attachmentData['mime_type'],
                            'file_extension' => $attachmentData['file_extension'],
                            'uploaded_by' => auth()->user()->username ?? 'system',
                            'is_active' => 1,
                        ]);
                    }
                }
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Financial request updated successfully',
            'data' => $financialRequest->fresh(['items', 'attachments'])
        ]);
    }

    /**
     * Print disbursement
     */
    public function print(Request $request)
    {
        $docNumber = $request->query('doc_number');
        $docType = $request->query('doc_type');

        if (!$docNumber) {
            return response()->json(['error' => 'Document number is required'], 400);
        }

        try {
            // Get the disbursement with all related data
            $financialRequest = FinancialRequest::with(['items', 'attachments', 'createdBy'])
                ->where('doc_number', $docNumber)
                ->first();

            if (!$financialRequest) {
                return response()->json(['error' => 'Financial request not found'], 404);
            }

            // Check if user has permission to print this document
            $canPrint = $this->canUserPrint($financialRequest);
            if (!$canPrint) {
                return response()->json(['error' => 'You do not have permission to print this document'], 403);
            }

            // Generate the print view based on request type
            $viewName = $this->getPrintViewName($financialRequest->request_type);
            
            return view($viewName, [
                'financialRequest' => $financialRequest,
                'items' => $financialRequest->items,
                'attachments' => $financialRequest->attachments,
                'workflowData' => $this->getWorkflowData($financialRequest),
                'transactionHistory' => $this->getTransactionHistory($financialRequest->doc_number, $financialRequest->request_type)
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to generate print view: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Download disbursement
     */
    public function download(Request $request)
    {
        $docNumber = $request->query('doc_number');
        $docType = $request->query('doc_type');
        $isDownload = $request->query('download') === '1';

        if (!$docNumber) {
            return response()->json(['error' => 'Document number is required'], 400);
        }

        try {
            // Get the disbursement with all related data
            $financialRequest = FinancialRequest::with(['items', 'attachments', 'createdBy'])
                ->where('doc_number', $docNumber)
                ->first();

            if (!$financialRequest) {
                return response()->json(['error' => 'Financial request not found'], 404);
            }

            // Check if user has permission to download this document
            $canPrint = $this->canUserPrint($financialRequest);
            if (!$canPrint) {
                return response()->json(['error' => 'You do not have permission to download this document'], 403);
            }

            // Generate the download view based on request type
            $viewName = $this->getPrintViewName($financialRequest->request_type);
            
            $response = response()->view($viewName, [
                'financialRequest' => $financialRequest,
                'items' => $financialRequest->items,
                'attachments' => $financialRequest->attachments,
                'workflowData' => $this->getWorkflowData($financialRequest),
                'transactionHistory' => $this->getTransactionHistory($financialRequest->doc_number, $financialRequest->request_type),
                'isDownload' => $isDownload
            ]);

            // Set appropriate headers for download
            $filename = "financial_request_{$docNumber}_{$financialRequest->request_type}.html";
            $response->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
            $response->header('Content-Type', 'text/html; charset=utf-8');

            return $response;

        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to generate download: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Check if user can print/download the disbursement
     */
    private function canUserPrint($financialRequest)
    {
        $user = auth()->user();
        
        // Allow if user is the creator
        if ($financialRequest->created_by_user_id === $user->id) {
            return true;
        }

        // Allow if user is admin
        if ($user->role === 'admin') {
            return true;
        }

        // Allow if user is in the workflow process
        $workflowProcess = WorkflowProcess::where('doc_number', $financialRequest->doc_number)
            ->where('doc_type', $financialRequest->request_type)
            ->where('actor_id', $user->username)
            ->orWhere('actor_id', $user->user_firstname)
            ->orWhere('actor_id', $user->user_lastname)
            ->orWhere('actor_id', $user->id)
            ->exists();

        return $workflowProcess;
    }

    /**
     * Get the appropriate print view name based on request type
     */
    private function getPrintViewName($requestType)
    {
        switch (strtoupper($requestType)) {
            case 'ERL':
                return 'print.erl';
            case 'ERGR':
                return 'print.ergr';
            case 'RFP':
                return 'print.rfp';
            default:
                return 'print.generic';
        }
    }

    /**
     * Generate document number following the same pattern as save_financial_request.php
     */
    private function generateDocNumber($requestType, $company, $costCenter)
    {
        // Get company and department codes
        $cCode = '';
        $dCode = '';

        try {
            if ($company) {
                $companyRecord = \DB::table('company')
                    ->where('company_code', $company)
                    ->first();
                if ($companyRecord) {
                    $cCode = (string)($companyRecord->company_id ?? '');
                }
            }
        } catch (\Exception $e) {
            // ignore and leave $cCode empty
        }

        try {
            if ($costCenter) {
                $departmentRecord = \DB::table('department')
                    ->where('department_code', $costCenter)
                    ->first();
                if ($departmentRecord) {
                    $dCode = (string)($departmentRecord->department_id ?? '');
                }
            }
        } catch (\Exception $e) {
            // ignore and leave $dCode empty
        }

        $prefix = $cCode . $dCode;
        $ymd = date('ymd');
        $hh = date('H');
        $mi = date('i');
        
        return $requestType . '-' . $prefix . $ymd . $hh . $mi;
    }

    /**
     * Ensure document number is unique
     */
    private function ensureUniqueDocNumber($docNumber)
    {
        $base = $docNumber;
        $next = 1;
        $final = $base;
        
        while (true) {
            $exists = FinancialRequest::where('doc_number', $final)->exists();
            if (!$exists) {
                return $final;
            }
            $final = $base . '-' . str_pad($next, 3, '0', STR_PAD_LEFT);
            $next++;
        }
    }

    /**
     * Get SAP account code for category
     */
    private function getSapAccountCode($categoryCode)
    {
        try {
            $category = \DB::table('categories')
                ->where('category_code', $categoryCode)
                ->first();
            
            if ($category && $category->sap_account_code) {
                return $category->sap_account_code;
            }
        } catch (\Exception $e) {
            // ignore mapping errors
        }
        
        return null;
    }

    /**
     * Handle file attachments
     */
    private function handleFileAttachments($request, $docNumber, $itemIds)
    {
        // Handle supporting documents
        if ($request->hasFile('supporting_document')) {
            $files = $request->file('supporting_document');
            if (is_array($files)) {
                foreach ($files as $file) {
                    if ($file->isValid()) {
                        $this->storeAttachment($file, $docNumber, 'supporting_document');
                    }
                }
            } else {
                if ($files->isValid()) {
                    $this->storeAttachment($files, $docNumber, 'supporting_document');
                }
            }
        }

        // Handle item attachments
        if ($request->hasFile('items_attachment')) {
            $files = $request->file('items_attachment');
            $itemIndex = 0;
            
            foreach ($files as $file) {
                if ($file->isValid() && isset($itemIds[$itemIndex])) {
                    $this->storeAttachment($file, $docNumber, 'item_attachment', $itemIds[$itemIndex]);
                }
                $itemIndex++;
            }
        }
    }

    /**
     * Store a single attachment
     */
    private function storeAttachment($file, $docNumber, $attachmentType, $itemId = null)
    {
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $mimeType = $file->getMimeType();
        $size = $file->getSize();
        
        // Generate unique filename
        $storedFilename = uniqid() . '_' . time() . '.' . $extension;
        
        // Determine storage path
        $storagePath = $attachmentType === 'supporting_document' 
            ? 'uploads/financial_requests/supporting_docs/'
            : 'uploads/financial_requests/attachments/';
        
        $filePath = $storagePath . $storedFilename;
        
        // Store the file
        $file->storeAs($storagePath, $storedFilename, 'public');
        
        // Save to database
        FinancialRequestAttachment::create([
            'doc_number' => $docNumber,
            'item_id' => $itemId,
            'attachment_type' => $attachmentType,
            'original_filename' => $originalName,
            'stored_filename' => $storedFilename,
            'file_path' => $filePath,
            'file_size' => $size,
            'mime_type' => $mimeType,
            'file_extension' => $extension,
            'uploaded_by' => auth()->user()->username ?? 'system',
            'is_active' => 1,
        ]);
    }

    /**
     * Initialize workflow process
     */
    private function initializeWorkflowProcess($financialRequest)
    {
        try {
            // Get workflow type ID
            $workflowType = \DB::table('work_flow_type')
                ->where('type_code', $financialRequest->request_type)
                ->where('is_active', 1)
                ->first();
            
            $workflowTypeId = $workflowType ? $workflowType->id : null;

            // Get template rows
            $templateRows = \DB::table('work_flow_template')
                ->where('work_flow_id', $financialRequest->request_type)
                ->where('company', $financialRequest->company)
                ->where(function($query) use ($financialRequest) {
                    $query->where('department', $financialRequest->cost_center)
                          ->orWhere('department', '')
                          ->orWhereNull('department');
                })
                ->orderBy('sequence')
                ->get();

            // Create sequence 1 (Requestor)
            $seq1Rows = $templateRows->where('sequence', 1);
            if ($seq1Rows->count() > 0) {
                foreach ($seq1Rows as $row) {
                    $actor = $this->getRequestorActor();
                    $this->createWorkflowProcess(
                        $financialRequest->request_type,
                        $workflowTypeId,
                        $financialRequest->doc_number,
                        $row->sequence,
                        $actor,
                        $row->action,
                        'Submit'
                    );
                }
            } else {
                // Fallback - create Requestor entry
                $this->createWorkflowProcess(
                    $financialRequest->request_type,
                    $workflowTypeId,
                    $financialRequest->doc_number,
                    1,
                    $this->getRequestorActor(),
                    'Requestor',
                    'Submit'
                );
            }

            // Create sequence 2 (Cost Center Head)
            $seq2Rows = $templateRows->where('sequence', 2);
            if ($seq2Rows->count() > 0) {
                foreach ($seq2Rows as $row) {
                    $this->createWorkflowProcess(
                        $financialRequest->request_type,
                        $workflowTypeId,
                        $financialRequest->doc_number,
                        $row->sequence,
                        $row->actor_id,
                        $row->action,
                        'Waiting for Approval'
                    );
                }
            } else {
                // Fallback - create Cost Center Head entry
                $this->createWorkflowProcess(
                    $financialRequest->request_type,
                    $workflowTypeId,
                    $financialRequest->doc_number,
                    2,
                    'Cost Center Head',
                    'Cost_Center_Head',
                    'Waiting for Approval'
                );
            }

        } catch (\Exception $e) {
            // Log error but don't fail the transaction
            \Log::error('Failed to initialize workflow process: ' . $e->getMessage());
        }
    }

    /**
     * Create workflow process entry
     */
    private function createWorkflowProcess($docType, $workflowTypeId, $docNumber, $sequence, $actorId, $action, $status)
    {
        if ($workflowTypeId) {
            \DB::table('work_flow_process')->insert([
                'doc_type' => $docType,
                'work_flow_type_id' => $workflowTypeId,
                'doc_number' => $docNumber,
                'sequence' => $sequence,
                'actor_id' => $actorId,
                'action' => $action,
                'status' => $status,
                'created_at' => now(),
            ]);
        } else {
            \DB::table('work_flow_process')->insert([
                'doc_type' => $docType,
                'doc_number' => $docNumber,
                'sequence' => $sequence,
                'actor_id' => $actorId,
                'action' => $action,
                'status' => $status,
                'created_at' => now(),
            ]);
        }
    }

    /**
     * Get requestor actor name
     */
    private function getRequestorActor()
    {
        $user = auth()->user();
        
        // Prefer full name, fallback to username, then to user ID
        $fullName = '';
        if ($user->user_firstname || $user->user_lastname) {
            $fullName = trim(($user->user_firstname ?? '') . ' ' . ($user->user_lastname ?? ''));
        }
        
        return $fullName ?: ($user->username ?: ($user->id ?: 'Requestor'));
    }

    /**
     * Send notification
     */
    private function sendNotification($financialRequest)
    {
        try {
            // This would integrate with your notification system
            // For now, we'll just log it
            \Log::info('Financial request notification sent', [
                'doc_number' => $financialRequest->doc_number,
                'request_type' => $financialRequest->request_type,
                'company' => $financialRequest->company,
                'cost_center' => $financialRequest->cost_center,
            ]);
        } catch (\Exception $e) {
            \Log::error('Failed to send notification: ' . $e->getMessage());
        }
    }
}
