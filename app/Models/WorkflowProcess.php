<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkflowProcess extends Model
{
    use HasFactory;

    protected $table = 'work_flow_process';

    protected $fillable = [
        'doc_type',
        'work_flow_type_id',
        'doc_number',
        'sequence',
        'actor_id',
        'action',
        'status',
        'decided_by',
        'decided_at',
        'remarks',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'decided_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function actionLogs(): HasMany
    {
        return $this->hasMany(WorkflowActionLog::class, 'process_id', 'id');
    }

    // Accessor for actor display name
    public function getActorDisplayNameAttribute(): string
    {
        // You can customize this based on your user system
        // For now, we'll use the actor_id as display name
        return $this->actor_id;
    }

    // Scope to filter by document number
    public function scopeByDocNumber($query, $docNumber)
    {
        return $query->where('doc_number', $docNumber);
    }

    // Scope to order by sequence
    public function scopeOrdered($query)
    {
        return $query->orderBy('sequence');
    }

    // Scope to get pending approvals
    public function scopePending($query)
    {
        return $query->where('status', 'Waiting for Approval');
    }

    // Scope to get completed approvals
    public function scopeCompleted($query)
    {
        return $query->where('status', '!=', 'Waiting for Approval');
    }
}
