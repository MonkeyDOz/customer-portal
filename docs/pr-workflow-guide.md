Overview
To add workflow approval to a new module (e.g. a PR module), you need to:
Define the workflow type and steps in the database.
Initialize the workflow when a PR is created/submitted.
Expose API endpoints to read workflow state and post decisions.
Add frontend UI (history + timeline + action buttons) that calls those APIs.
I’ll walk through each step using a hypothetical PR module as the example.
1. Database configuration
1.1 work_flow_type – register the module
Create a row for your new module, e.g.:
type_code: PR
type_name: Purchase Request
is_active: 1
doc_number_prefix: something like 0303 (used to build doc_number)
This is similar to how CSTMR and OS are set up (see migration 2026_01_12_005902_add_doc_number_prefix_to_work_flow_type_table.php).
1.2 work_flow_template – define the approval steps
For each approval sequence for PR, add rows like:
work_flow_id: PR
sequence: 1, 2, 3, …
actor_id: the approver’s username or a code you match to a user
action: human label / role, e.g. Requestor, Dept_Head, Finance_Head
is_parallel / is_parellel: 0 or 1 (parallel approvals)
Note (optional): e.g. “one approval only” for parallel‑one‑must-approve steps.
Pattern (copy from existing CSTMR config)
In your DB, CSTMR rows look like (example from your screenshot):
sequence 1: Requestor, action Submit
sequence 2: Cost_Center_Head, status Waiting for Approval
sequence 3: MIS_Department, etc.
Do the same for PR with the correct sequences and actors.
2. Initialize workflow when creating a PR
You already do this for Customers in GeneralInfoController using WorkflowService::initializeWorkflow:
GeneralInfoController.php
Lines 12-105
$workflow = app()->make(WorkflowService::class);$workflow->initializeWorkflow(    'CSTMR',    (string)$data['doc_id'],    (string)($data['company'] ?? ''),    (string)($data['division'] ?? ''),    (string)($data['created_by'] ?? (auth()->user()->display_name ?? 'System')));
For your PR module:
Decide what your PR model is (e.g. PurchaseRequest).
Decide what you’ll use as doc_number (similar to OrderSlipController where doc_num is built from the WorkflowType prefix).
In your PR controller’s store method (after inserting the PR + items):
Call WorkflowService::initializeWorkflow('PR', $docNumber, ...):
/** @var \App\Services\WorkflowService $workflow */$workflow = app()->make(\App\Services\WorkflowService::class);$user = auth()->user();$createdBy = $user?->display_name    ?? $user?->username    ?? 'System';$workflow->initializeWorkflow(    'PR',               // typeCode / doc_type for PR module    (string) $docNumber, // your PR's document number    null,               // company (optional, if used in your template)    null,               // department (optional)    $createdBy          // who created/submitted the request);
This will:
Insert sequence 1 and sequence 2+ rows into work_flow_process for doc_type = 'PR' using the work_flow_template you defined.
Trigger DB triggers to populate work_flow_action_log.
> If you want “create + submit” in one go (like your Customers), you can treat sequence 1 as already submitted (that’s how WorkflowService is written).
3. Add workflow APIs for PR
You already have:
WorkflowController.php
Lines 252-261
public function customerHistory(string $docId) { ... }public function action(Request $request) { ... } // handles all doc_types
and we added orderHistory for OS.
3.1 Add prHistory in WorkflowController
Copy orderHistory and change type code / doc type:
public function prHistory(string $docNum){    try {        $typeRow = DB::table('work_flow_type')            ->where('type_code', 'PR')            ->where('is_active', 1)            ->first();        $actionLogQuery = DB::table('work_flow_action_log')            ->select('sequence', 'actor_id', 'action', 'new_status', 'remarks', 'created_at', 'event', 'prev_status')            ->where('doc_number', $docNum)            ->where(function ($q) use ($typeRow) {                $q->where('doc_type', 'PR');                if ($typeRow) {                    $q->orWhere('work_flow_type_id', $typeRow->id);                }            })            ->orderBy('created_at', 'desc')            ->orderBy('sequence', 'desc')            ->orderBy('id', 'desc');        $actionLogs = $actionLogQuery->get();        $history = $actionLogs->map(function ($r) {            return [                'sequence' => (int)($r->sequence ?? 0),                'actor_id' => (string)($r->actor_id ?? ''),                'actor_display_name' => (string)($r->actor_id ?? ''),                'action' => (string)($r->action ?? ''),                'new_status' => (string)($r->new_status ?? ''),                'remarks' => (string)($r->remarks ?? ''),                'created_at' => $r->created_at,                'event' => (string)($r->event ?? ''),                'prev_status' => (string)($r->prev_status ?? ''),            ];        });        $processRows = DB::table('work_flow_process')            ->select('sequence', 'actor_id', 'action', 'status')            ->where('doc_number', $docNum)            ->where(function ($q) use ($typeRow) {                $q->where('doc_type', 'PR');                if ($typeRow) {                    $q->orWhere('work_flow_type_id', $typeRow->id);                }            })            ->orderBy('sequence')            ->orderBy('id')            ->get();        $approverSteps = [];        $processStatus = [];        $activeSequence = null;        foreach ($processRows as $proc) {            $seq = (string)($proc->sequence ?? '');            $actorId = (string)($proc->actor_id ?? '');            $action = (string)($proc->action ?? '');            $status = (string)($proc->status ?? '');            if (!isset($approverSteps[$seq])) {                $approverSteps[$seq] = [];            }            $isParallel = false;            $templateRow = DB::table('work_flow_template')                ->where('work_flow_id', 'PR')                ->where('sequence', $proc->sequence)                ->where('actor_id', $actorId)                ->where('action', $action)                ->first();            if ($templateRow) {                $isParallel = (bool)($templateRow->is_parallel ?? $templateRow->is_parellel ?? false);            }            $approverSteps[$seq][] = [                'actor_id' => $actorId,                'action' => $action,                'is_parallel' => $isParallel,            ];            $statusKey = $seq . '|' . $actorId . '|' . $action;            $processStatus[$statusKey] = $status;            if ($activeSequence === null &&                (stripos($status, 'Waiting for Approval') !== false ||                 stripos($status, 'Waiting') !== false)) {                $activeSequence = (int)$seq;            }        }        return response()->json([            'success' => true,            'transactionHistory' => $history,            'approverSteps' => $approverSteps,            'processStatus' => $processStatus,            'activeSequence' => $activeSequence,        ]);    } catch (\Throwable $e) {        Log::error('Failed to fetch PR workflow history: '.$e->getMessage());        return response()->json([            'success' => false,            'message' => 'Failed to fetch transaction history.'        ], 500);    }}
3.2 Add routes
In the /api + Workflow block of routes/web.php (where customer-workflow and order-workflow are):
web.php
Lines 252-261
Route::middleware('permission:customers.view')->group(function () {    Route::get('/customer-workflow/{docId}', [WorkflowController::class, 'customerHistory'])        ->name('customer-workflow.history');    Route::post('/workflow/action', [WorkflowController::class, 'action'])        ->name('workflow.action');    Route::get('/order-workflow/{docNum}', [WorkflowController::class, 'orderHistory'])        ->name('order-workflow.history');    // NEW: PR workflow    Route::get('/pr-workflow/{docNum}', [WorkflowController::class, 'prHistory'])        ->name('pr-workflow.history');});
> You don’t need a new decision endpoint; POST /api/workflow/action already handles all doc_type values, including PR.
4. Frontend – PR Approval View
You can mirror what you already have for:
Customers: resources/js/Components/ViewCustomerDetailsApprover.jsx
Order Slips: resources/js/Components/ViewOrderSlipDetailsApprover.jsx
For your PR module, you’ll likely have something like:
resources/js/Pages/PRApproval/View.jsx (Inertia page)
That page renders a component like ViewPurchaseRequestDetailsApprover.
4.1 Load PR + workflow data
In your PR approval detail component:
The page should receive purchaseRequest (or pr) from the backend, including doc_num (or equivalent).
In the component, call the workflow API:
const { theme } = useTheme()const { props } = usePage()const currentUser = props.auth?.userconst [transactionHistory, setTransactionHistory] = useState([])const [approverSteps, setApproverSteps] = useState({})const [processStatus, setProcessStatus] = useState({})const [activeSequence, setActiveSequence] = useState(null)const [workflowError, setWorkflowError] = useState(null)const [workflowLoading, setWorkflowLoading] = useState(false)useEffect(() => {  const loadWorkflowData = async () => {    const docNum = pr.doc_num // or pr.seriesNumber, etc.    if (!docNum) return    setWorkflowLoading(true)    setWorkflowError(null)    try {      const { data } = await api.get(`/api/pr-workflow/${encodeURIComponent(docNum)}`)      if (!data?.success) {        setTransactionHistory([])        setApproverSteps({})        setProcessStatus({})        setActiveSequence(null)        setWorkflowError(data?.message || 'Workflow data not available.')        return      }      setTransactionHistory(Array.isArray(data.transactionHistory) ? data.transactionHistory : [])      setApproverSteps(data.approverSteps || {})      setProcessStatus(data.processStatus || {})      setActiveSequence(data.activeSequence ?? null)    } catch (e) {      setTransactionHistory([])      setApproverSteps({})      setProcessStatus({})      setActiveSequence(null)      setWorkflowError('Unable to load workflow information.')    } finally {      setWorkflowLoading(false)    }  }  loadWorkflowData()}, [pr.doc_num])
4.2 Gate approver actions
Same pattern as Customer/OS:
Compute isCurrentUserActiveApprover.
Only show Approve / Decline / Return when:
PR status is not final (Approved/Rejected/Cancelled).
Workflow loaded and not errored.
isCurrentUserActiveApprover() is true.
activeSequence not null.
4.3 Submit decisions
When approver clicks a decision:
Optionally, update the main PR document status via your PR API.
Always call:
await api.post('/api/workflow/action', {  doc_type: 'PR',  doc_number: pr.doc_num,  sequence: activeSequence,  actor_id: approverInfo.actor_id,  action: approverInfo.action,  decision: 'APPROVE' | 'DECLINE' | 'RETURN_REQUESTOR' | 'RETURN_APPROVER' | 'CANCEL' | 'SUBMIT',  remarks,})
Client-side validation:
Remarks required for Decline and both Return actions.
Optional for Approve (unless you want to enforce otherwise).
Disable buttons while a request is in-flight to prevent double-submit.
4.4 UI blocks to copy
From existing components:
Status header + badge — use getStatusDisplay + getStatusStyling like OS.
Transaction History table:
Copy structure from ViewCustomerDetailsApprover or ViewOrderSlipDetailsApprover.
Approvers timeline:
Copy the Approvers section from ViewCustomerDetailsApprover and adapt labels.
5. Quick checklist for a new module (PR)
DB
Add work_flow_type row for PR.
Add work_flow_template rows for all sequences/actors for PR.
Backend
In PR store (and optionally when transitioning from “draft” to “submitted”), call WorkflowService::initializeWorkflow('PR', $docNumber, ...).
Add prHistory in WorkflowController.
Add GET /api/pr-workflow/{docNum} route.
Frontend
In PR approval view, load /api/pr-workflow/{docNum}.
Implement:
isCurrentUserActiveApprover, getCurrentApproverInfo, postWorkflowDecision.
Approval action panel (Approve / Decline / Return) with guards.
Transaction History and Approvers sections.
Wire buttons to:
Update PR status (if required).
Call /api/workflow/action with doc_type: 'PR'.
If you tell me what your PR model/controller are called and how you currently mark it as “submitted”, I can sketch the exact code snippets to paste into that controller and the corresponding React approval page.