<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use App\Models\GeneralInfo;

class WorkflowService
{
    public function initializeWorkflow(string $typeCode, string $docNumber, ?string $company = null, ?string $department = null, ?string $createdBy = null): void
    {
        $createdBy = $createdBy ?: 'System';

        $workflowType = DB::table('work_flow_type')
            ->where('type_code', $typeCode)
            ->where('is_active', 1)
            ->first();

        $workflowTypeId = $workflowType->id ?? null;

		// Use only work_flow_id (ignore company/department filters)
		$templateQuery = DB::table('work_flow_template')
			->where('work_flow_id', $typeCode);

        $templateRows = $templateQuery
            ->orderBy('sequence')
            ->orderBy('id')
            ->get();

        $hasSeq1 = $templateRows->firstWhere('sequence', 1) !== null;
        $hasSeq2 = $templateRows->firstWhere('sequence', 2) !== null;

        // Insert sequence 1 (Requestor / Submit)
        // Set decided_by for sequence 1 so the trigger can record who created/submitted it
        if ($hasSeq1) {
            foreach ($templateRows->where('sequence', 1) as $row) {
				$this->insertWorkflowProcess($workflowTypeId, $typeCode, $docNumber, 1, $createdBy, (string)$row->action, 'Submit', $createdBy);
            }
        } else {
			$this->insertWorkflowProcess($workflowTypeId, $typeCode, $docNumber, 1, $createdBy, 'Requestor', 'Submit', $createdBy);
        }

        // Insert sequence 2 (Waiting for Approval)
        $insertedSeq2 = false;
        if ($hasSeq2) {
            foreach ($templateRows->where('sequence', 2) as $row) {
                $actor = trim((string)($row->actor_id ?? ''));
                $action = trim((string)($row->action ?? 'Approver'));

                if ($actor === '') {
                    // Fallback to using the action label so the workflow entry still gets created.
                    \Log::warning("Missing actor_id in workflow template for {$typeCode} sequence 2. Using action '{$action}' as actor identifier.");
                    $actor = $action;
                }

                $this->insertWorkflowProcess($workflowTypeId, $typeCode, $docNumber, 2, $actor, $action, 'Waiting for Approval');
                $insertedSeq2 = true;
            }
        } else {
            \Log::warning("No workflow template found for {$typeCode} sequence 2.");
        }

        // Guarantee sequence 2 exists for CSTMR: insert Cost_Center_Head after Requestor if none created
        if ($typeCode === 'CSTMR' && !$insertedSeq2) {
            // Fetch the actual actor_id from work_flow_template for Cost_Center_Head
            $costCenterTemplate = DB::table('work_flow_template')
                ->where('work_flow_id', $typeCode)
                ->where('action', 'Cost_Center_Head')
                ->first();

            $actorId = $costCenterTemplate->actor_id ?? 'Cost_Center_Head';
            $action = $costCenterTemplate->action ?? 'Cost_Center_Head';

            $this->insertWorkflowProcess($workflowTypeId, $typeCode, $docNumber, 2, $actorId, $action, 'Waiting for Approval');
            \Log::info("Inserted default sequence 2 approver for {$typeCode} with actor_id '{$actorId}'.");
        }

        // Note: We do NOT manually insert into work_flow_action_log here.
        // Database triggers automatically create log entries when records are inserted/updated in work_flow_process.
        // Manual inserts would cause duplicates.
    }

    /**
     * Create next sequence approvers from template once current sequence is fully approved.
     * 
     * @return bool Returns true if next sequence was created, false if no template found
     */
    public function createNextSequenceFromTemplate(string $typeCode, string $docNumber, int $currentSequence): bool
    {
        $nextSequence = $currentSequence + 1;
        
        \Log::info("Creating next sequence {$nextSequence} for {$typeCode} doc {$docNumber}");

        // Resolve workflow type id
        $workflowType = DB::table('work_flow_type')
            ->where('type_code', $typeCode)
            ->where('is_active', 1)
            ->first();
        $workflowTypeId = $workflowType->id ?? null;

        // Build template query
		$templateQuery = DB::table('work_flow_template')
			->where('work_flow_id', $typeCode)
			->where('sequence', $nextSequence);

        // Log the query for debugging
        \Log::info("Template query SQL: " . $templateQuery->toSql());
        \Log::info("Template query bindings: " . json_encode($templateQuery->getBindings()));

        $rows = $templateQuery->orderBy('id')->get();

        if ($rows->isEmpty()) {
            \Log::info("No template rows found for {$typeCode} sequence {$nextSequence}. Workflow may be complete or no matching template exists.");
            return false;
        }

        \Log::info("Found " . $rows->count() . " template row(s) for sequence {$nextSequence}");

        foreach ($rows as $row) {
            $actor = trim((string)($row->actor_id ?? ''));
            $action = trim((string)($row->action ?? 'Approver'));
            
            if ($actor === '') {
                \Log::warning("Empty actor_id in template for sequence {$nextSequence}, using action '{$action}' as fallback");
                $actor = $action;
            }
            
            \Log::info("Inserting workflow process: seq={$nextSequence}, actor={$actor}, action={$action}");
            
            $this->insertWorkflowProcess($workflowTypeId, $typeCode, $docNumber, $nextSequence, $actor, $action, 'Waiting for Approval');
        }

        \Log::info("Successfully created sequence {$nextSequence} with " . $rows->count() . " approver(s)");
        return true;
    }

    private function insertWorkflowProcess(?int $workflowTypeId, string $docType, string $docNumber, int $sequence, string $actorId, string $action, string $status, ?string $decidedBy = null): void
    {
        $data = [
            'doc_type' => $docType,
            'doc_number' => $docNumber,
            'sequence' => $sequence,
            'actor_id' => $actorId,
            'action' => $action,
			'status' => $status,
            'created_at' => now(),
        ];

        if ($workflowTypeId) {
            $data['work_flow_type_id'] = $workflowTypeId;
        }

        // Set decided_by if provided (for sequence 1, this is the submitter)
        // The trigger will use this as created_by in the action log
        if ($decidedBy !== null) {
            $data['decided_by'] = $decidedBy;
        }

        DB::table('work_flow_process')->insert($data);
    }

    private function insertWorkflowActionLog(?int $workflowTypeId, string $docType, string $docNumber, int $sequence, string $actorId, string $action, string $event, ?string $prevStatus, ?string $newStatus, ?string $remarks, ?string $createdBy): void
    {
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

        if ($workflowTypeId) {
            $data['work_flow_type_id'] = $workflowTypeId;
        }

        DB::table('work_flow_action_log')->insert($data);
    }
}