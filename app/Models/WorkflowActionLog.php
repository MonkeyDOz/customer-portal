<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkflowActionLog extends Model
{
    use HasFactory;

    protected $table = 'work_flow_action_log';

    protected $fillable = [
        'process_id',
        'doc_type',
        'work_flow_type_id',
        'doc_number',
        'sequence',
        'actor_id',
        'action',
        'prev_status',
        'new_status',
        'event',
        'remarks',
        'created_by',
        'ip_address',
        'created_at'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function workflowProcess(): BelongsTo
    {
        return $this->belongsTo(WorkflowProcess::class, 'process_id', 'id');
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

    // Scope to order by sequence and created_at
    public function scopeOrdered($query)
    {
        return $query->orderBy('sequence')->orderBy('created_at');
    }
}
