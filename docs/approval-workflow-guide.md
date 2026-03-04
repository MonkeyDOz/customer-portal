## Approval Workflow Implementation Guide

This document explains how to implement and reuse the approval workflow pattern in the Customer Portal (Laravel + React) for:

- Customer Approval (`doc_type = 'CSTMR'`)
- Order Slip Approval (`doc_type = 'OS'`)
- And any future document types that should use the same engine.

The guide is organized **file-by-file** with the **exact kinds of code sections** to add or update.

---

## 1. Backend – Workflow Engine

### 1.1 `app/Http/Controllers/WorkflowController.php`

#### 1.1.1 Customer workflow history (`customerHistory`)

This already exists and is the reference implementation. It:

- Reads history from `work_flow_action_log` for `doc_type = 'CSTMR'`.
- Reads current approvers from `work_flow_process`.
- Returns:
  - `transactionHistory`
  - `approverSteps`
  - `processStatus`
  - `activeSequence`
  - Some extra fields (`sequence1Status`, `sequence2Approved`) for customer-specific rules.

Key responsibilities:

- Normalize raw DB rows into JSON for the frontend.
- Identify the **active sequence** (the first sequence with a “Waiting for Approval” status).
- Group rows by `sequence` into `approverSteps[sequence] = [{ actor_id, action, is_parallel }, ...]`.

You can use this method as the template when adding more doc types.

#### 1.1.2 Generic decision endpoint (`action`)

`WorkflowController::action(Request $request)` is the shared decision endpoint for *all* doc types.

It:

1. Validates input:
   - `doc_type` (e.g., `'CSTMR'`, `'OS'`)
   - `doc_number`
   - `sequence`
   - `actor_id`
   - `action`
   - `decision` (one of `APPROVE`, `DECLINE`, `RETURN_REQUESTOR`, `RETURN_APPROVER`, `CANCEL`, `SUBMIT`)
   - `remarks` (optional / required by business rules, enforced at UI)
   - `bp_code` (for MIS + CSTMR)
2. Maps `decision` → `newStatus` (human string).
3. Updates the corresponding row(s) in `work_flow_process`.
4. Lets DB triggers insert rows into `work_flow_action_log`.
5. Handles:
   - Parallel approvals.
   - Progression to next sequence.
   - Special behaviors:
     - `RETURN_REQUESTOR` / `RETURN_APPROVER` reset earlier sequences and delete higher ones.
     - `CANCEL` validates that the requestor is canceling.
     - MIS-department approval for Customers (BP code handling).

> When you add another doc type, you **do not** change this endpoint. You only change what the frontend sends (`doc_type` and `doc_number`) and make sure workflow templates are correctly configured.

#### 1.1.3 Order Slip workflow history (`orderHistory`)

**New method** to support Order Slip Approval using the same engine.

Add this to `WorkflowController` (near `customerHistory`):

```php
public function orderHistory(string $docNum)
{
    try {
        $typeRow = DB::table('work_flow_type')
            ->where('type_code', 'OS')
            ->where('is_active', 1)
            ->first();

        $actionLogQuery = DB::table('work_flow_action_log')
            ->select('sequence', 'actor_id', 'action', 'new_status', 'remarks', 'created_at', 'event', 'prev_status')
            ->where('doc_number', $docNum)
            ->where(function ($q) use ($typeRow) {
                $q->where('doc_type', 'OS');
                if ($typeRow) {
                    $q->orWhere('work_flow_type_id', $typeRow->id);
                }
            })
            ->orderBy('created_at', 'desc')
            ->orderBy('sequence', 'desc')
            ->orderBy('id', 'desc');

        $actionLogs = $actionLogQuery->get();

        $history = $actionLogs->map(function ($r) {
            return [
                'sequence' => (int)($r->sequence ?? 0),
                'actor_id' => (string)($r->actor_id ?? ''),
                'actor_display_name' => (string)($r->actor_id ?? ''),
                'action' => (string)($r->action ?? ''),
                'new_status' => (string)($r->new_status ?? ''),
                'remarks' => (string)($r->remarks ?? ''),
                'created_at' => $r->created_at,
                'event' => (string)($r->event ?? ''),
                'prev_status' => (string)($r->prev_status ?? ''),
            ];
        });

        $processQuery = DB::table('work_flow_process')
            ->select('sequence', 'actor_id', 'action', 'status')
            ->where('doc_number', $docNum);

        $processQuery->where(function ($q) use ($typeRow) {
            $q->where('doc_type', 'OS');
            if ($typeRow) {
                $q->orWhere('work_flow_type_id', $typeRow->id);
            }
        });

        $processRows = $processQuery
            ->orderBy('sequence')
            ->orderBy('id')
            ->get();

        $approverSteps = [];
        $processStatus = [];
        $activeSequence = null;

        foreach ($processRows as $proc) {
            $seq = (string)($proc->sequence ?? '');
            $actorId = (string)($proc->actor_id ?? '');
            $action = (string)($proc->action ?? '');
            $status = (string)($proc->status ?? '');

            if (!isset($approverSteps[$seq])) {
                $approverSteps[$seq] = [];
            }

            $isParallel = false;
            $templateRow = DB::table('work_flow_template')
                ->where('work_flow_id', 'OS')
                ->where('sequence', $proc->sequence)
                ->where('actor_id', $actorId)
                ->where('action', $action)
                ->first();

            if ($templateRow) {
                $isParallel = (bool)($templateRow->is_parallel ?? $templateRow->is_parellel ?? false);
            }

            $approverSteps[$seq][] = [
                'actor_id' => $actorId,
                'action' => $action,
                'is_parallel' => $isParallel,
            ];

            $statusKey = $seq . '|' . $actorId . '|' . $action;
            $processStatus[$statusKey] = $status;

            if (
                $activeSequence === null &&
                (stripos($status, 'Waiting for Approval') !== false ||
                 stripos($status, 'Waiting') !== false)
            ) {
                $activeSequence = (int)$seq;
            }
        }

        return response()->json([
            'success' => true,
            'transactionHistory' => $history,
            'approverSteps' => $approverSteps,
            'processStatus' => $processStatus,
            'activeSequence' => $activeSequence,
        ]);
    } catch (\Throwable $e) {
        Log::error('Failed to fetch OS workflow history: '.$e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Failed to fetch transaction history.'
        ], 500);
    }
}
```

> To support a new document type, copy this method and replace `'OS'` with the new `type_code` / `doc_type`.

---

## 2. Backend – Routes

### 2.1 `routes/web.php` (API routes)

Locate the **Workflow API routes** section:

```php
Route::middleware(['auth'])->prefix('api')->group(function () {
    // ...
    // WORKFLOW API ROUTES
    Route::middleware('permission:customers.view')->group(function () {
        Route::get('/customer-workflow/{docId}', [WorkflowController::class, 'customerHistory'])
            ->name('customer-workflow.history');
        Route::post('/workflow/action', [WorkflowController::class, 'action'])
            ->name('workflow.action');
        // ADD: Order Slip workflow history
        Route::get('/order-workflow/{docNum}', [WorkflowController::class, 'orderHistory'])
            ->name('order-workflow.history');
    });
    // ...
});
```

For another module (e.g., RTV), add:

```php
Route::get('/rtv-workflow/{docNum}', [WorkflowController::class, 'rtvHistory'])
    ->name('rtv-workflow.history');
```

After implementing the corresponding controller method.

---

## 3. Frontend – Shared Workflow Concepts

### 3.1 State shape (React components)

Both Customer and Order Slip Approver views use the same high-level state:

- `transactionHistory: Array<WorkflowLogRow>`
- `approverSteps: { [sequence: string]: Array<{ actor_id, action, is_parallel }> }`
- `processStatus: { [key: string]: string }` where key = `"sequence|actor_id|action"`
- `activeSequence: number | null`
- `workflowError: string | null`
- `workflowLoading: boolean`
- `remarks: string`
- `showApproveConfirm`, `showRejectConfirm`, `showReturnRequestorConfirm`, `showReturnApproverConfirm`
- `isProcessing: boolean`

### 3.2 Loading workflow data (per document)

Common pattern:

```js
const [transactionHistory, setTransactionHistory] = useState([])
const [approverSteps, setApproverSteps] = useState({})
const [processStatus, setProcessStatus] = useState({})
const [activeSequence, setActiveSequence] = useState(null)
const [workflowError, setWorkflowError] = useState(null)
const [workflowLoading, setWorkflowLoading] = useState(false)

useEffect(() => {
  const loadWorkflowData = async () => {
    const docIdOrNum = /* doc_id for CSTMR or doc_num for OS */
    if (!docIdOrNum) return

    setWorkflowLoading(true)
    setWorkflowError(null)

    try {
      const { data } = await api.get(`/api/<doc-type>-workflow/${encodeURIComponent(docIdOrNum)}`)

      if (!data?.success) {
        setTransactionHistory([])
        setApproverSteps({})
        setProcessStatus({})
        setActiveSequence(null)
        setWorkflowError(data?.message || 'Workflow data not available.')
        return
      }

      setTransactionHistory(Array.isArray(data.transactionHistory) ? data.transactionHistory : [])
      setApproverSteps(data.approverSteps || {})
      setProcessStatus(data.processStatus || {})
      setActiveSequence(data.activeSequence ?? null)
    } catch (e) {
      setTransactionHistory([])
      setApproverSteps({})
      setProcessStatus({})
      setActiveSequence(null)
      setWorkflowError('Unable to load workflow information.')
    } finally {
      setWorkflowLoading(false)
    }
  }

  loadWorkflowData()
}, [/* docIdOrNum */])
```

### 3.3 Active approver & permission guard

Use `usePage().props.auth.user` to get current user and compare with `actor_id`:

```js
const { props } = usePage()
const currentUser = props.auth?.user

const isCurrentUserActiveApprover = useCallback(() => {
  if (!activeSequence || !currentUser || !approverSteps[activeSequence]) return false

  const currentUsername = String(currentUser.username || '').trim()
  if (!currentUsername) return false

  const activeApprovers = approverSteps[activeSequence]
  return activeApprovers.some(approver => {
    const actorId = String(approver.actor_id || '').trim()
    return actorId && currentUsername.toLowerCase() === actorId.toLowerCase()
  })
}, [activeSequence, currentUser, approverSteps])

const getCurrentApproverInfo = useCallback(() => {
  if (!activeSequence || !approverSteps[activeSequence] || !currentUser) return null

  const currentUsername = String(currentUser.username || '').trim()
  if (!currentUsername) return null

  const activeApprovers = approverSteps[activeSequence]
  for (const approver of activeApprovers) {
    const actorId = String(approver.actor_id || '').trim()
    if (actorId && currentUsername.toLowerCase() === actorId.toLowerCase()) {
      return approver
    }
  }
  return null
}, [activeSequence, currentUser, approverSteps])
```

Only show the Approve / Decline / Return buttons if:

- The document is not in a final status (Approved/Declined/Cancelled).
- `workflowLoading` is false.
- `workflowError` is null/empty.
- `isCurrentUserActiveApprover()` is `true`.
- `activeSequence` is not null.

---

## 4. Frontend – Order Slip Approval Detail

**File**: `resources/js/Components/ViewOrderSlipDetailsApprover.jsx`

This file is the **Order Slip** counterpart to `ViewCustomerDetailsApprover.jsx`.

### 4.1 Main responsibilities

- Display core Order Slip details (branch, vendor, items).
- Show current status, requestor, approver, and approval signature/date.
- **Integrate workflow**:
  - Transaction History
  - Approvers (steps/timeline)
  - Approver actions (Approve / Decline / Return) with proper guards and remarks validation.
- Coordinate **document updates** (OrderSlip update API) with **workflow actions** (Workflow API).

### 4.2 Workflow decision helper

Add a shared function to post decisions:

```js
const [remarks, setRemarks] = useState('')

const postWorkflowDecision = useCallback(
  async (decision) => {
    const docNum = orderSlip?.doc_num || orderSlip?.seriesNumber
    if (!docNum || !activeSequence) return

    const approverInfo = getCurrentApproverInfo()
    if (!approverInfo) {
      alert('You are not authorized to perform this action.')
      return
    }

    const payload = {
      doc_type: 'OS',
      doc_number: docNum,
      sequence: activeSequence,
      actor_id: approverInfo.actor_id,
      action: approverInfo.action,
      decision,
      remarks: remarks || null,
    }

    const { data } = await api.post('/api/workflow/action', payload)
    if (!data?.success) {
      throw new Error(data?.message || 'Workflow action failed.')
    }

    // Refresh to reflect new status and history
    window.location.reload()
  },
  [orderSlip?.doc_num, orderSlip?.seriesNumber, activeSequence, getCurrentApproverInfo, remarks]
)
```

### 4.3 Approval / Decline / Return handlers

#### 4.3.1 Approve

- Require e-signature in the dialog.
- Update main `OrderSlip` record (status 3 = Approved, signature, approved date).
- Then post workflow decision.

```js
const handleApprove = async () => {
  if (isProcessing || !orderSlip?.id) return
  if (!signatureData) {
    setSignatureError('Please add your signature before approving.')
    return
  }

  try {
    const payload = buildPayload(3) // status_id: 3 -> APPROVED
    if (!payload.branch || !payload.vendorCode || !payload.articles?.length) {
      alert('Missing required data (branch, vendor code, or articles).')
      return
    }

    setIsProcessing(true)
    setSignatureError(null)

    const response = await fetch(`/api/order-slips/${orderSlip.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken || '',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(errorText || 'Failed to approve order slip.')
    }

    await postWorkflowDecision('APPROVE')
  } catch (error) {
    setSignatureError(error?.message || 'Failed to approve order slip. Please try again.')
    setIsProcessing(false)
  }
}
```

#### 4.3.2 Decline (remarks required)

- Require remarks on the client (UI validation).
- Update `OrderSlip` with status 4 = Rejected.
- Post workflow decision `DECLINE`.

```js
const handleReject = async () => {
  if (isProcessing || !orderSlip?.id) return
  if (!remarks.trim()) {
    alert('Remarks are required to reject this order slip.')
    return
  }

  try {
    const payload = buildPayload(4) // status_id: 4 -> REJECTED
    if (!payload.branch || !payload.vendorCode || !payload.articles?.length) {
      alert('Missing required data (branch, vendor code, or articles).')
      return
    }

    setIsProcessing(true)

    const response = await fetch(`/api/order-slips/${orderSlip.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken || '',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(errorText || 'Failed to reject order slip.')
    }

    await postWorkflowDecision('DECLINE')
  } finally {
    setIsProcessing(false)
    setShowRejectConfirm(false)
    setRemarks('')
  }
}
```

#### 4.3.3 Return to Requestor / Return to Approver (remarks required)

- Do **not** update the main `OrderSlip` status directly.
- Only post workflow decision.

```js
const handleReturnRequestor = async () => {
  if (isProcessing) return
  if (!remarks.trim()) {
    alert('Remarks are required to return to requestor.')
    return
  }
  setIsProcessing(true)
  try {
    await postWorkflowDecision('RETURN_REQUESTOR')
  } finally {
    setIsProcessing(false)
    setShowReturnRequestorConfirm(false)
    setRemarks('')
  }
}

const handleReturnApprover = async () => {
  if (isProcessing) return
  if (!remarks.trim()) {
    alert('Remarks are required to return to previous approver.')
    return
  }
  setIsProcessing(true)
  try {
    await postWorkflowDecision('RETURN_APPROVER')
  } finally {
    setIsProcessing(false)
    setShowReturnApproverConfirm(false)
    setRemarks('')
  }
}
```

### 4.4 Approver action panel (UI block)

Show this block only when the current user is the active approver and the document is not in a final state:

```jsx
{canAct && !workflowLoading && !workflowError && isCurrentUserActiveApprover() && activeSequence && (
  <div className={`rounded-lg transition-colors duration-200 ${
    theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200 shadow-sm'
  }`}>
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 flex-wrap">
        {/* Approve, Return to Requestor, Return to Approver (if seq > 1), Decline */}
      </div>
    </div>
  </div>
)}
```

### 4.5 Transaction History block

Use `transactionHistory` to show a scrolling table:

- Columns: Step, Actor, Status, Date & Time, Remarks.
- Map `new_status` to colored status pill.
- Format `created_at` with `toLocaleString`.
- Always visible (even after approval / return / decline).

### 4.6 Approvers (workflow timeline) block

Use `approverSteps` and `processStatus` to show each step/actor:

- Group by `sequence`.
- For each actor:
  - Show `actor_id` (or fallback to `action` label).
  - Show `action` (role).
  - Show status from `processStatus[key]`.
  - Highlight row if `sequence === activeSequence`.

---

## 5. Applying the Pattern to a New Module

To add a new approval workflow (e.g., for RTV or SO):

1. **Configure workflow tables**:
   - Add a row in `work_flow_type` with `type_code` (e.g., `'RTV'`) and `doc_number_prefix`.
   - Define approver steps in `work_flow_template` for that `type_code` and each `sequence`.
2. **Backend**:
   - Add a controller method `rtvHistory` that:
     - Filters `work_flow_action_log` and `work_flow_process` by the new `doc_type` / `type_code`.
     - Returns the same JSON shape as `orderHistory`.
   - Add a route:
     - `GET /api/rtv-workflow/{docNum}` → `WorkflowController@rtvHistory`.
   - Use the existing `WorkflowController::action` endpoint for decisions (no changes needed).
3. **Frontend detail page**:
   - Add workflow state (`transactionHistory`, `approverSteps`, `processStatus`, `activeSequence`, etc.).
   - Load workflow data from `/api/rtv-workflow/{docNum}`.
   - Implement:
     - Approver action panel (Approve / Decline / Return), gated with `isCurrentUserActiveApprover`.
     - Transaction History section.
     - Approvers timeline section.
   - For final decisions (Approve / Decline / Cancel), decide whether to also update the main entity’s status via its dedicated API, the same way `ViewOrderSlipDetailsApprover` keeps `OrderSlip` in sync.

Following this guide, any new document type can be wired into the same centralized workflow engine while reusing the **Customer Approval** UX and behavior. 

