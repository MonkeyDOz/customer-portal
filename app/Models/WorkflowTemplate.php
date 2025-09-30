<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkflowTemplate extends Model
{
    use HasFactory;

    protected $table = 'work_flow_template';

    protected $fillable = [
        'work_flow_id',
        'work_flow_type_id',
        'department',
        'company',
        'sequence',
        'actor_id',
        'action',
        'is_parellel',
        'global',
        'amount_from',
        'amount_to',
        'Note'
    ];

    protected $casts = [
        'is_parellel' => 'boolean',
        'global' => 'boolean',
        'amount_from' => 'decimal:2',
        'amount_to' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Scopes
    public function scopeByWorkflowId($query, $workflowId)
    {
        return $query->where('work_flow_id', $workflowId);
    }

    public function scopeByWorkflowTypeId($query, $workflowTypeId)
    {
        return $query->where('work_flow_type_id', $workflowTypeId);
    }

    public function scopeByCompany($query, $company)
    {
        return $query->where('company', $company);
    }

    public function scopeOrderedBySequence($query)
    {
        return $query->orderBy('sequence');
    }

    // Get unique sequences for a workflow
    public static function getUniqueSequences($workflowId, $workflowTypeId = null, $company = null)
    {
        $query = static::where('work_flow_id', $workflowId);
        
        if ($workflowTypeId) {
            $query->where('work_flow_type_id', $workflowTypeId);
        }
        
        if ($company) {
            $query->where('company', $company);
        }
        
        return $query->select('sequence')
                    ->distinct()
                    ->orderBy('sequence')
                    ->pluck('sequence')
                    ->toArray();
    }

    // Get total steps for a workflow
    public static function getTotalSteps($workflowId, $workflowTypeId = null, $company = null)
    {
        return count(static::getUniqueSequences($workflowId, $workflowTypeId, $company));
    }

    // Get workflow template by workflow ID
    public static function getByWorkflowId($workflowId)
    {
        return static::where('work_flow_id', $workflowId)->first();
    }

    // Get all templates for a workflow type and company
    public static function getByTypeAndCompany($workflowTypeId, $company)
    {
        return static::where('work_flow_type_id', $workflowTypeId)
                    ->where('company', $company)
                    ->orderBy('sequence')
                    ->get();
    }

    // Get actors for a specific sequence
    public static function getActorsForSequence($workflowId, $sequence, $workflowTypeId = null, $company = null)
    {
        $query = static::where('work_flow_id', $workflowId)
                      ->where('sequence', $sequence);
        
        if ($workflowTypeId) {
            $query->where('work_flow_type_id', $workflowTypeId);
        }
        
        if ($company) {
            $query->where('company', $company);
        }
        
        return $query->select('actor_id', 'action', 'is_parellel')
                    ->get()
                    ->toArray();
    }

    // Get complete workflow structure with all steps and actors
    public static function getCompleteWorkflow($workflowTypeCode, $company)
    {
        $workflowType = WorkflowType::getByCode($workflowTypeCode);
        if (!$workflowType) {
            return null;
        }

        $templates = static::getByTypeAndCompany($workflowType->id, $company);
        
        $workflow = [
            'workflow_type' => $workflowType,
            'workflow_id' => $templates->first()->work_flow_id ?? null,
            'total_steps' => $templates->count(),
            'sequences' => []
        ];

        foreach ($templates->groupBy('sequence') as $sequence => $sequenceTemplates) {
            $workflow['sequences'][$sequence] = [
                'sequence' => $sequence,
                'actors' => $sequenceTemplates->map(function($template) {
                    return [
                        'actor_id' => $template->actor_id,
                        'action' => $template->action,
                        'is_parallel' => $template->is_parellel,
                        'amount_from' => $template->amount_from,
                        'amount_to' => $template->amount_to,
                        'note' => $template->Note
                    ];
                })->toArray()
            ];
        }

        return $workflow;
    }

    // Relationship to WorkflowType
    public function workflowType(): BelongsTo
    {
        return $this->belongsTo(WorkflowType::class, 'work_flow_type_id', 'id');
    }
}
