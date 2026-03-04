<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WorkflowController extends Controller
{
    /**
     * Get transaction history for a CSTMR doc_id from work_flow_action_log
     */
    public function customerHistory(string $docId)
    {
        try {
            // Get workflow type for filtering
            $typeRow = DB::table('work_flow_type')
                ->where('type_code', 'CSTMR')
                ->where('is_active', 1)
                ->first();

            // Build transaction history from work_flow_action_log (immutable log that preserves all history)
            // This ensures history is not lost when sequences are deleted during RETURN_REQUESTOR
            $actionLogQuery = DB::table('work_flow_action_log')
                ->select('sequence', 'actor_id', 'action', 'new_status', 'remarks', 'created_at', 'event', 'prev_status')
                ->where('doc_number', $docId)
                ->where(function ($q) use ($typeRow) {
                    $q->where('doc_type', 'CSTMR');
                    if ($typeRow) {
                        $q->orWhere('work_flow_type_id', $typeRow->id);
                    }
                })
                ->orderBy('created_at', 'desc')
                ->orderBy('sequence', 'desc')
                ->orderBy('id', 'desc');

            $actionLogs = $actionLogQuery->get();

            // Transform action logs to history format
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

            // Get workflow process data for approvers
            $processQuery = DB::table('work_flow_process')
                ->select('sequence', 'actor_id', 'action', 'status')
                ->where('doc_number', $docId);
            
            $processQuery->where(function ($q) use ($typeRow) {
                $q->where('doc_type', 'CSTMR');
                if ($typeRow) {
                    $q->orWhere('work_flow_type_id', $typeRow->id);
                }
            });
            
            $processRows = $processQuery
                ->orderBy('sequence')
                ->orderBy('id')
                ->get();

            // Build professional audit trail from process decisions
            $auditTrail = [];
            try {
                // Prefer decided_at events; they represent actual actions taken
                $decisionRows = DB::table('work_flow_process')
                    ->select('sequence', 'actor_id', 'action', 'status', 'remarks', 'decided_by', 'decided_at')
                    ->where('doc_number', $docId)
                    ->where(function ($q) use ($typeRow) {
                        $q->where('doc_type', 'CSTMR');
                        if ($typeRow) {
                            $q->orWhere('work_flow_type_id', $typeRow->id);
                        }
                    })
                    ->whereNotNull('decided_at')
                    ->orderBy('decided_at', 'asc')
                    ->orderBy('sequence', 'asc')
                    ->get();

                foreach ($decisionRows as $d) {
                    $seq = (int)($d->sequence ?? 0);
                    $actor = trim((string)($d->actor_id ?? ''));
                    $role = trim((string)($d->action ?? ''));
                    $status = trim((string)($d->status ?? ''));
                    $by = trim((string)($d->decided_by ?? $actor));
                    $remarks = trim((string)($d->remarks ?? ''));
                    $time = $d->decided_at;

                    $statusUpper = strtoupper($status);
                    $message = null;

                    if ($statusUpper === 'SUBMITTED' || $statusUpper === 'SUBMIT') {
                        $message = "Request submitted by {$by}.";
                    } elseif ($statusUpper === 'APPROVED') {
                        $who = $by !== '' ? $by : ($actor !== '' ? $actor : 'approver');
                        $label = $role !== '' ? $role : 'Approver';
                        $message = "Sequence {$seq} - {$label}: Approved by {$who}.";
                    } elseif (strpos($statusUpper, 'RETURN TO REQUESTOR') !== false) {
                        $who = $by !== '' ? $by : ($actor !== '' ? $actor : 'approver');
                        $message = "Returned to requestor by {$who}.";
                    } elseif (strpos($statusUpper, 'RETURN TO APPROVER') !== false) {
                        $who = $by !== '' ? $by : ($actor !== '' ? $actor : 'approver');
                        $message = "Returned to previous approver by {$who}.";
                    } elseif ($statusUpper === 'DECLINED' || $statusUpper === 'REJECTED') {
                        $who = $by !== '' ? $by : ($actor !== '' ? $actor : 'approver');
                        $message = "Declined by {$who}.";
                    } elseif ($statusUpper === 'CANCELLED' || $statusUpper === 'CANCELED') {
                        $who = $by !== '' ? $by : ($actor !== '' ? $actor : 'user');
                        $message = "Request cancelled by {$who}.";
                    } elseif (strpos($statusUpper, 'SKIPPED') !== false) {
                        $label = $role !== '' ? $role : 'Approver';
                        $message = "Sequence {$seq} - {$label}: Skipped due to peer decision.";
                    }

                    if ($message !== null) {
                        if ($remarks !== '') {
                            $message .= " Remarks: {$remarks}.";
                        }
                        $auditTrail[] = [
                            'time' => $time,
                            'sequence' => $seq,
                            'actor_id' => $actor,
                            'action' => $role,
                            'status' => $status,
                            'by' => $by,
                            'message' => $message,
                        ];
                    }
                }
            } catch (\Throwable $e) {
                \Log::error('Failed building audit trail: '.$e->getMessage());
                $auditTrail = [];
            }

            // Auto-heal progression: if a sequence is fully approved but next sequence is missing, create it
            try {
                if ($processRows->isNotEmpty()) {
                    // Determine highest sequence present
                    $maxSeq = (int)$processRows->max('sequence');
                    // Find the smallest sequence that is still waiting
                    $allApprovedPerSeq = [];
                    foreach ($processRows->groupBy('sequence') as $seq => $rows) {
                        $total = $rows->count();
                        $approved = $rows->whereIn('status', ['Approved', 'Skipped (Peer Approved)'])->count();
                        $allApprovedPerSeq[(int)$seq] = ($total > 0 && $approved === $total);
                    }
                    // Identify a fully-approved sequence whose next sequence is missing
                    for ($s = 1; $s <= $maxSeq; $s++) {
                        if (!isset($allApprovedPerSeq[$s]) || $allApprovedPerSeq[$s] !== true) {
                            continue;
                        }
                        $nextSeq = $s + 1;
                        $nextExists = $processRows->firstWhere('sequence', $nextSeq) !== null;
                        if (!$nextExists) {
                            try {
                                /** @var \App\Services\WorkflowService $workflow */
                                $workflow = app()->make(\App\Services\WorkflowService::class);
                                $workflow->createNextSequenceFromTemplate('CSTMR', $docId, $s);
                                // Refresh rows after creation
                                $processRows = DB::table('work_flow_process')
                                    ->select('sequence', 'actor_id', 'action', 'status')
                                    ->where('doc_number', $docId)
                                    ->where(function ($q) use ($typeRow) {
                                        $q->where('doc_type', 'CSTMR');
                                        if (isset($typeRow) && $typeRow) {
                                            $q->orWhere('work_flow_type_id', $typeRow->id);
                                        }
                                    })
                                    ->orderBy('sequence')
                                    ->orderBy('id')
                                    ->get();
                                break;
                            } catch (\Throwable $e) {
                                \Log::error('Auto-heal progression failed: '.$e->getMessage());
                            }
                        }
                    }
                }
            } catch (\Throwable $e) {
                \Log::error('Auto-heal progression outer failure: '.$e->getMessage());
            }

            // Group by sequence for approverSteps
            $approverSteps = [];
            $processStatus = [];
            $activeSequence = null;
            $sequence1Status = '';
            $sequence2Approved = false;

            foreach ($processRows as $proc) {
                $seq = (string)($proc->sequence ?? '');
                $actorId = (string)($proc->actor_id ?? '');
                $action = (string)($proc->action ?? '');
                $status = (string)($proc->status ?? '');

                // Build approverSteps
                if (!isset($approverSteps[$seq])) {
                    $approverSteps[$seq] = [];
                }

                // Check if this is a parallel group (from template)
                $isParallel = false;
                $templateRow = DB::table('work_flow_template')
                    ->where('work_flow_id', 'CSTMR')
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

                // Build processStatus key: "sequence|actor_id|action"
                $statusKey = $seq . '|' . $actorId . '|' . $action;
                $processStatus[$statusKey] = $status;

                // Determine active sequence (first one with "Waiting for Approval")
                if ($activeSequence === null && 
                    (stripos($status, 'Waiting for Approval') !== false || 
                     stripos($status, 'Waiting') !== false)) {
                    $activeSequence = (int)$seq;
                }

                // Track sequence 1 status
                if ($seq === '1') {
                    $sequence1Status = $status;
                }

                // Check if sequence 2 is approved
                if ($seq === '2' && stripos($status, 'Approved') !== false) {
                    $sequence2Approved = true;
                }
            }

            return response()->json([
                'success' => true,
                'transactionHistory' => $history,
                'auditTrail' => $auditTrail,
                'approverSteps' => $approverSteps,
                'processStatus' => $processStatus,
                'activeSequence' => $activeSequence,
                'sequence1Status' => $sequence1Status,
                'sequence2Approved' => $sequence2Approved,
            ]);
        } catch (\Throwable $e) {
            Log::error('Failed to fetch CSTMR workflow history: '.$e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch transaction history.'
            ], 500);
        }
    }

    /**
     * Get transaction history for an Order Slip (OS) doc_number from work_flow_action_log
     * Mirrors customerHistory but uses workflow type OS.
     */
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

                if ($activeSequence === null &&
                    (stripos($status, 'Waiting for Approval') !== false ||
                     stripos($status, 'Waiting') !== false)) {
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

    /**
     * Handle workflow action (Approve, Decline, Return to Requestor, Return to Approver, Cancel)
     */
    public function action(Request $request)
    {
        try {
            // First validate all required base fields
            $rules = [
                'doc_type' => 'required|string',
                'doc_number' => 'required|string',
                'sequence' => 'required|integer|min:1',
                'actor_id' => 'required|string',
                'action' => 'required|string',
                'decision' => 'required|string|in:APPROVE,DECLINE,RETURN_REQUESTOR,RETURN_APPROVER,CANCEL,SUBMIT',
                'remarks' => 'nullable|string|max:500',
                'bp_code' => 'nullable|string|max:100',
            ];

            $validated = $request->validate($rules);

            $docType = $validated['doc_type'];
            $docNumber = $validated['doc_number'];
            $sequence = (int)$validated['sequence'];
            $actorId = $validated['actor_id'];
            $action = $validated['action'];
            $decision = strtoupper($validated['decision']);
            $remarks = $validated['remarks'] ?? '';
            $bpCode = trim($validated['bp_code'] ?? '');

            // Debug logging
            Log::info('Workflow action received', [
                'doc_type' => $docType,
                'doc_number' => $docNumber,
                'sequence' => $sequence,
                'action' => $action,
                'decision' => $decision,
                'bp_code' => $bpCode,
                'bp_code_length' => strlen($bpCode),
                'remarks' => $remarks,
            ]);

            // Check if this is MIS_Department approval - if so, bp_code is required
            // Try multiple variations of the action name (case-insensitive, handle spaces/underscores/hyphens)
            $actionLower = strtolower(trim($action));
            $isMisDept = strpos($actionLower, 'mis') !== false && strpos($actionLower, 'department') !== false;
            
            Log::info('MIS Department check', [
                'action' => $action,
                'action_lower' => $actionLower,
                'is_mis_dept' => $isMisDept,
                'decision' => $decision,
            ]);
            if ($isMisDept && $decision === 'APPROVE') {
                if (empty($bpCode)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'BP Code is required for MIS Department approval.'
                    ], 422);
                }
                if (strlen($bpCode) !== 10 || !ctype_digit($bpCode)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'BP Code must be exactly 10 digits (numbers only).'
                    ], 422);
                }
            }

            // Map decision to status
            $statusMap = [
                'APPROVE' => 'Approved',
                'SUBMIT' => 'Submitted',
                'RETURN_REQUESTOR' => 'Return to Requestor',
                'RETURN_APPROVER' => 'Return to Approver',
                'DECLINE' => 'Declined',
                'CANCEL' => 'Cancelled',
            ];
            $newStatus = $statusMap[$decision] ?? null;

            if (!$newStatus) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid decision'
                ], 400);
            }

            $user = auth()->user();
            $decider = $user->display_name ?? $user->username ?? 'System';

            return DB::transaction(function () use ($docType, $docNumber, $sequence, $actorId, $action, $decision, $newStatus, $remarks, $decider, $user, $bpCode) {
                // Handle CANCEL specially
                if ($decision === 'CANCEL') {
                    // For CANCEL, validate that user is authorized (must be the requestor for sequence 1)
                    $currentUsername = trim((string)($user->username ?? ''));
                    
                    if (empty($currentUsername)) {
                        return response()->json([
                            'success' => false,
                            'message' => 'User username not found'
                        ], 403);
                    }

                    // If canceling from sequence 1, validate user is the requestor
                    if ($sequence === 1) {
                        // Validate that the actor_id matches the current user's username
                        if (strcasecmp($currentUsername, $actorId) !== 0) {
                            return response()->json([
                                'success' => false,
                                'message' => 'You are not authorized to cancel this request. Only the requestor can cancel.'
                            ], 403);
                        }
                    }

                    DB::table('work_flow_process')
                        ->where('doc_type', $docType)
                        ->where('doc_number', $docNumber)
                        ->update([
                            'status' => 'Cancelled',
                            'decided_by' => $decider,
                            'decided_at' => now(),
                            'remarks' => $remarks,
                        ]);

                    // Update customer status if applicable
                    if ($docType === 'CSTMR') {
                        DB::table('tbl_general_info')
                            ->where('doc_id', $docNumber)
                            ->update(['status_id' => 5]); // CANCELLED status
                    }

                    // Log the action
                    $this->logWorkflowAction($docType, $docNumber, $sequence, $actorId, $action, 'status_change', 'Submitted', 'Cancelled', $remarks, $decider);

                    return response()->json([
                        'success' => true,
                        'message' => 'Request cancelled successfully'
                    ]);
                }

                // Resolve flexible actor identity matching (username, id, first/last/full display names)
                $currentUsername = trim((string)($user->username ?? ''));
                $currentUserId = (string)($user->id ?? '');
                $firstName = trim((string)($user->user_firstname ?? $user->first_name ?? ''));
                $lastName = trim((string)($user->user_lastname ?? $user->last_name ?? ''));
                $fullName = trim($firstName . ' ' . $lastName);
                $displayName = trim((string)($user->display_name ?? ''));
                $identityCandidates = array_values(array_filter([
                    $actorId, // as provided in process
                    $currentUsername,
                    $currentUserId,
                    $firstName,
                    $lastName,
                    $fullName,
                    $displayName,
                ], function ($v) { return $v !== null && $v !== ''; }));

                // Update workflow process - strict username match required
                $processQuery = DB::table('work_flow_process')
                    ->where('doc_type', $docType)
                    ->where('doc_number', $docNumber)
                    ->where('sequence', $sequence)
                    ->where('action', $action)
                    ->where(function ($q) use ($identityCandidates) {
                        foreach ($identityCandidates as $ident) {
                            $q->orWhere('actor_id', $ident)
                              ->orWhere(DB::raw("REPLACE(UPPER(actor_id),' ','')"), '=', str_replace(' ', '', strtoupper($ident)));
                        }
                    })
                    ->where('status', 'LIKE', 'Waiting%');

                // For MIS_Department, store bp_code in remarks field (for backward compatibility)
                // The actual bp_code is stored separately in tbl_general_info
                $remarksToStore = $remarks;
                $actionLowerForRemarks = strtolower(trim($action));
                $isMisDeptForRemarks = strpos($actionLowerForRemarks, 'mis') !== false && strpos($actionLowerForRemarks, 'department') !== false;
                if ($isMisDeptForRemarks && $decision === 'APPROVE' && !empty($bpCode)) {
                    // Store bp_code in remarks for logging purposes
                    $remarksToStore = $bpCode;
                    Log::info('Storing bp_code in remarks', [
                        'bp_code' => $bpCode,
                        'action' => $action,
                    ]);
                }

                $affected = $processQuery->update([
                    'status' => $newStatus,
                    'decided_by' => $decider,
                    'decided_at' => now(),
                    'remarks' => $remarksToStore,
                ]);

                if ($affected === 0) {
                    return response()->json([
                        'success' => false,
                        'message' => 'No workflow process record found to update or you are not authorized'
                    ], 403);
                }

                // Get previous status for logging
                $prevStatus = 'Waiting for Approval';
                if ($decision === 'RETURN_REQUESTOR' || $decision === 'RETURN_APPROVER') {
                    $prevStatus = 'Submitted';
                } elseif ($decision === 'SUBMIT') {
                    // For SUBMIT, the previous status is "Waiting for Approval" (sequence 1 requestor)
                    $prevStatus = 'Waiting for Approval';
                }

                // Do not manually insert into work_flow_action_log.
                // Database triggers on work_flow_process handle logging to avoid duplicates.

                // Handle parallel approvals
                $this->handleParallelApprovals($docType, $docNumber, $sequence, $actorId, $action, $decision);

                // Handle workflow progression
                $this->handleWorkflowProgression($docType, $docNumber, $sequence, $decision);

                // If MIS Department (action Mis_department) approves with a valid BP code,
                // persist the BP code into tbl_general_info.bp_code for this customer.
                $actionLowerForSave = strtolower(trim($action));
                $isMisDeptForSave = strpos($actionLowerForSave, 'mis') !== false && strpos($actionLowerForSave, 'department') !== false;
                
                Log::info('Checking if should save bp_code', [
                    'decision' => $decision,
                    'is_mis_dept' => $isMisDeptForSave,
                    'action' => $action,
                    'doc_type' => $docType,
                    'bp_code' => $bpCode,
                    'bp_code_empty' => empty($bpCode),
                ]);
                
                if ($decision === 'APPROVE'
                    && $isMisDeptForSave
                    && $docType === 'CSTMR'
                    && !empty($bpCode)) {
                    // bpCode is already validated above, so we can safely save it
                    try {
                        // Get generalInfo to retrieve sales_agent
                        $generalInfo = DB::table('tbl_general_info')
                            ->where('doc_id', $docNumber)
                            ->first();
                        
                        if ($generalInfo) {
                            // Update bp_code in generalInfo
                            $updated = DB::table('tbl_general_info')
                                ->where('doc_id', $docNumber)
                                ->update(['bp_code' => $bpCode]);
                            
                            if ($updated > 0) {
                                Log::info("Successfully updated bp_code in tbl_general_info", [
                                    'doc_number' => $docNumber,
                                    'bp_code' => $bpCode,
                                    'rows_updated' => $updated,
                                ]);
                            }
                            
                            // Save to tbl_agent_bp if sales_agent exists
                            if (!empty($generalInfo->sales_agent)) {
                                // Find user by username (sales_agent is stored as username/code)
                                $agentUser = DB::table('sys_usertb')
                                    ->where('username', $generalInfo->sales_agent)
                                    ->where('is_agent', 1)
                                    ->first();
                                
                                if ($agentUser) {
                                    // Check if record already exists
                                    $existingAgentBp = DB::table('tbl_agent_bp')
                                        ->where('user_id', $agentUser->id)
                                        ->where('bp_code', $bpCode)
                                        ->first();
                                    
                                    if (!$existingAgentBp) {
                                        DB::table('tbl_agent_bp')->insert([
                                            'user_id' => $agentUser->id,
                                            'username' => $agentUser->username,
                                            'bp_code' => $bpCode,
                                            'created_at' => now(),
                                            'updated_at' => now(),
                                        ]);
                                        
                                        Log::info("Successfully saved to tbl_agent_bp", [
                                            'user_id' => $agentUser->id,
                                            'username' => $agentUser->username,
                                            'bp_code' => $bpCode,
                                            'doc_number' => $docNumber,
                                        ]);
                                    } else {
                                        Log::info("Record already exists in tbl_agent_bp", [
                                            'user_id' => $agentUser->id,
                                            'bp_code' => $bpCode,
                                        ]);
                                    }
                                } else {
                                    Log::warning("Agent user not found in sys_usertb", [
                                        'sales_agent' => $generalInfo->sales_agent,
                                        'doc_number' => $docNumber,
                                    ]);
                                }
                            } else {
                                Log::warning("No sales_agent found in generalInfo", [
                                    'doc_number' => $docNumber,
                                ]);
                            }
                        } else {
                            Log::warning("Cannot update bp_code in tbl_general_info. Record with doc_id not found", [
                                'doc_number' => $docNumber,
                                'bp_code' => $bpCode,
                            ]);
                        }
                    } catch (\Throwable $e) {
                        Log::error("Error updating bp_code and saving to tbl_agent_bp: " . $e->getMessage(), [
                            'doc_number' => $docNumber,
                            'bp_code' => $bpCode,
                            'error' => $e->getMessage(),
                            'trace' => $e->getTraceAsString(),
                        ]);
                    }
                    
                    // Ensure the bp_code is recorded in work_flow_action_log.remarks field
                    // Note: work_flow_action_log does NOT have a bp_code column - we store it in remarks
                    // The database trigger should have created the log entry when we updated work_flow_process
                    // We update the log entry directly to ensure bp_code is saved in the remarks field
                    try {
                        $workflowType = DB::table('work_flow_type')
                            ->where('type_code', $docType)
                            ->where('is_active', 1)
                            ->first();
                        
                        // Find the most recent log entry for this workflow action
                        // The trigger should have run synchronously since we're in a transaction
                        $logQuery = DB::table('work_flow_action_log')
                            ->where('doc_type', $docType)
                            ->where('doc_number', $docNumber)
                            ->where('sequence', $sequence)
                            ->where('new_status', 'Approved')
                            ->orderBy('created_at', 'desc')
                            ->orderBy('id', 'desc');
                        
                        if ($workflowType) {
                            $logQuery->where('work_flow_type_id', $workflowType->id);
                        }
                        
                        // Get all matching entries and filter by action (case-insensitive) in PHP
                        $logEntries = $logQuery->get();
                        $latestLog = null;
                        $actionLowerForLog = strtolower(trim($action));
                        
                        foreach ($logEntries as $entry) {
                            $entryAction = strtolower(trim($entry->action ?? ''));
                            if ($entryAction === $actionLowerForLog) {
                                $latestLog = $entry;
                                break;
                            }
                        }
                        
                        if ($latestLog && isset($latestLog->id)) {
                            // Update the remarks field to ensure bp_code is recorded
                            $updated = DB::table('work_flow_action_log')
                                ->where('id', $latestLog->id)
                                ->update(['remarks' => $bpCode]);
                            
                            if ($updated > 0) {
                                Log::info("Updated work_flow_action_log with bp_code in remarks", [
                                    'log_id' => $latestLog->id,
                                    'doc_number' => $docNumber,
                                    'sequence' => $sequence,
                                    'action' => $action,
                                    'bp_code' => $bpCode,
                                ]);
                            } else {
                                Log::warning("Failed to update work_flow_action_log with bp_code", [
                                    'log_id' => $latestLog->id,
                                    'doc_number' => $docNumber,
                                    'sequence' => $sequence,
                                    'action' => $action,
                                ]);
                            }
                        } else {
                            // If no log entry found, wait a moment and try again (trigger might be async)
                            // Or the trigger might use different criteria
                            usleep(100000); // Wait 100ms for trigger to complete
                            
                            $retryLog = $logQuery->first();
                            if ($retryLog && isset($retryLog->id)) {
                                $entryAction = strtolower(trim($retryLog->action ?? ''));
                                if ($entryAction === $actionLowerForLog) {
                                    $updated = DB::table('work_flow_action_log')
                                        ->where('id', $retryLog->id)
                                        ->update(['remarks' => $bpCode]);
                                    
                                    if ($updated > 0) {
                                        Log::info("Updated work_flow_action_log with bp_code in remarks (retry)", [
                                            'log_id' => $retryLog->id,
                                            'doc_number' => $docNumber,
                                            'sequence' => $sequence,
                                            'action' => $action,
                                            'bp_code' => $bpCode,
                                        ]);
                                    }
                                } else {
                                    Log::warning("Could not find matching work_flow_action_log entry to update with bp_code", [
                                        'doc_number' => $docNumber,
                                        'sequence' => $sequence,
                                        'action' => $action,
                                        'action_lower' => $actionLowerForLog,
                                        'found_action' => $retryLog->action ?? 'null',
                                        'bp_code' => $bpCode,
                                    ]);
                                }
                            } else {
                                Log::warning("Could not find work_flow_action_log entry to update with bp_code", [
                                    'doc_number' => $docNumber,
                                    'sequence' => $sequence,
                                    'action' => $action,
                                    'bp_code' => $bpCode,
                                    'note' => 'Trigger may have created entry with different criteria or not run yet',
                                ]);
                            }
                        }
                    } catch (\Throwable $e) {
                        Log::error("Error updating work_flow_action_log with bp_code: " . $e->getMessage(), [
                            'doc_number' => $docNumber,
                            'bp_code' => $bpCode,
                            'error' => $e->getMessage(),
                            'trace' => $e->getTraceAsString(),
                        ]);
                    }
                }

                // Decision-specific cleanup for returns/decline (delete higher sequences, reset seq 1)
                if ($decision === 'RETURN_REQUESTOR' || $decision === 'DECLINE') {
                    // Reset sequence 1 to Waiting for Approval
                    DB::table('work_flow_process')
                        ->where('doc_type', $docType)
                        ->where('doc_number', $docNumber)
                        ->where('sequence', 1)
                        ->update([
                            'status' => 'Waiting for Approval',
                            'decided_by' => null,
                            'decided_at' => null,
                            'remarks' => null,
                        ]);

                    // Delete higher sequences
                    $deleted = DB::table('work_flow_process')
                        ->where('doc_type', $docType)
                        ->where('doc_number', $docNumber)
                        ->where('sequence', '>', 1)
                        ->delete();

                    if ($deleted > 0) {
                        // Log sequence deletion event once (system event)
                        $this->logWorkflowAction($docType, $docNumber, 0, 'system', 'sequence_deletion', 'sequence_deletion', 'Active', 'Deleted', '', 'system');
                    }
                }

                return response()->json([
                    'success' => true,
                    'message' => 'Workflow action completed successfully'
                ]);
            });
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Throwable $e) {
            $errorDetails = [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->except(['password', 'token']),
            ];
            
            Log::error('Failed to process workflow action', $errorDetails);
            
            return response()->json([
                'success' => false,
                'message' => config('app.debug') 
                    ? 'Failed to process workflow action: ' . $e->getMessage() . ' (Line: ' . $e->getLine() . ' in ' . basename($e->getFile()) . ')'
                    : 'Failed to process workflow action. Please try again.',
                'debug' => config('app.debug') ? [
                    'file' => basename($e->getFile()),
                    'line' => $e->getLine(),
                    'message' => $e->getMessage(),
                ] : null,
            ], 500);
        }
    }

    private function logWorkflowAction($docType, $docNumber, $sequence, $actorId, $action, $event, $prevStatus, $newStatus, $remarks, $createdBy)
    {
        $workflowType = DB::table('work_flow_type')
            ->where('type_code', $docType)
            ->where('is_active', 1)
            ->first();

        $data = [
            'doc_type' => $docType,
            'doc_number' => $docNumber,
            'sequence' => $sequence,
            'actor_id' => $actorId,
            'action' => $action,
            'event' => $event,
            'prev_status' => $prevStatus,
            'new_status' => $newStatus,
            'remarks' => $remarks,
            'created_by' => $createdBy,
            'created_at' => now(),
        ];

        if ($workflowType) {
            $data['work_flow_type_id'] = $workflowType->id;
        }

        DB::table('work_flow_action_log')->insert($data);
    }

    private function handleParallelApprovals($docType, $docNumber, $sequence, $actorId, $action, $decision)
    {
        $template = DB::table('work_flow_template')
            ->where('work_flow_id', $docType)
            ->where('sequence', $sequence)
            ->first();

        if (!$template) return;

        $isParallel = (bool)($template->is_parallel ?? $template->is_parellel ?? false);
        $note = (string)($template->Note ?? '');
        $oneApprovalOnly = stripos($note, 'one approval only') !== false || stripos($note, 'one approval') !== false;

        if (!$isParallel || !$oneApprovalOnly) return;

        $skipStatus = ($decision === 'APPROVE') 
            ? 'Skipped (Peer Approved)' 
            : 'Skipped (Peer Decided)';

        DB::table('work_flow_process')
            ->where('doc_type', $docType)
            ->where('doc_number', $docNumber)
            ->where('sequence', $sequence)
            ->where(function ($q) use ($actorId, $action) {
                $q->where('actor_id', '!=', $actorId)
                  ->orWhere('action', '!=', $action);
            })
            ->where('status', 'LIKE', 'Waiting%')
            ->update(['status' => $skipStatus]);
    }

    private function handleWorkflowProgression($docType, $docNumber, $sequence, $decision)
    {
        if ($decision === 'SUBMIT' && $sequence === 1) {
            // Delay the approver activation so the "Submitted" log appears first in history
            // This introduces a small 2-second delay before setting approvers to Waiting for Approval
            // so that the ordering in logs is clear and deterministic.
            sleep(2);
            // When requestor submits (sequence 1), ensure sequence 2 exists, then activate approvers
            $existingSeq2 = DB::table('work_flow_process')
                ->where('doc_type', $docType)
                ->where('doc_number', $docNumber)
                ->where('sequence', 2)
                ->count();

            if ($existingSeq2 === 0) {
                try {
                    /** @var \App\Services\WorkflowService $workflow */
                    $workflow = app()->make(\App\Services\WorkflowService::class);
                    $workflow->createNextSequenceFromTemplate($docType, $docNumber, 1);
                } catch (\Throwable $e) {
                    \Log::error('Failed to create sequence 2 on submit: '.$e->getMessage());
                }
            }

            // Update ALL approvers in sequence 2 to "Waiting for Approval"
            // This resets any previous decisions (declined, returned, etc.) and ensures
            // approvers are ready to review the resubmitted request
            DB::table('work_flow_process')
                ->where('doc_type', $docType)
                ->where('doc_number', $docNumber)
                ->where('sequence', 2)
                ->update([
                    'status' => 'Waiting for Approval',
                    'decided_by' => null,
                    'decided_at' => null,
                    'remarks' => null,
                ]);
        } elseif ($decision === 'RETURN_APPROVER') {
            $prevSeq = max(1, $sequence - 1);
            DB::table('work_flow_process')
                ->where('doc_type', $docType)
                ->where('doc_number', $docNumber)
                ->where('sequence', $prevSeq)
                ->update([
                    'status' => 'Waiting for Approval',
                    'decided_by' => null,
                    'decided_at' => null,
                    'remarks' => null,
                ]);
        } elseif ($decision === 'RETURN_REQUESTOR') {
            DB::table('work_flow_process')
                ->where('doc_type', $docType)
                ->where('doc_number', $docNumber)
                ->where('sequence', 1)
                ->update([
                    'status' => 'Waiting for Submission',
                    'decided_by' => null,
                    'decided_at' => null,
                    'remarks' => null,
                ]);
        } elseif ($decision === 'APPROVE') {
            // Check if all approvers at current sequence are approved
            $currentSeq = DB::table('work_flow_process')
                ->where('doc_type', $docType)
                ->where('doc_number', $docNumber)
                ->where('sequence', $sequence)
                ->get();

            $total = $currentSeq->count();
            $approved = $currentSeq->whereIn('status', ['Approved', 'Skipped (Peer Approved)'])->count();

            // If all approved, create next sequence (this would be handled by a service)
            if ($total > 0 && $total === $approved) {
                try {
                    /** @var \App\Services\WorkflowService $workflow */
                    $workflow = app()->make(\App\Services\WorkflowService::class);
                    $workflow->createNextSequenceFromTemplate($docType, $docNumber, $sequence);
                } catch (\Throwable $e) {
                    \Log::error('Failed to create next workflow sequence: '.$e->getMessage());
                }
            }
        }
    }
}


