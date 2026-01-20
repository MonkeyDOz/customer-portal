<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkflowType extends Model
{
    use HasFactory;

    protected $table = 'work_flow_type';

    protected $fillable = [
        'type_code',
        'type_name',
        'description',
        'is_active',
        'doc_number_prefix'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', 1);
    }

    public function scopeByTypeCode($query, $typeCode)
    {
        return $query->where('type_code', $typeCode);
    }

    // Get workflow type by code
    public static function getByCode($typeCode)
    {
        return static::active()->where('type_code', $typeCode)->first();
    }

    // Get all active workflow types
    public static function getAllActive()
    {
        return static::active()->orderBy('type_name')->get();
    }

    /**
     * Get doc_number_prefix by type_code
     * 
     * @param string $typeCode Workflow type code (e.g., 'CSTMR', 'OS', 'SO', 'RTV')
     * @return string|null The doc_number_prefix or null if not found
     */
    public static function getDocNumberPrefix(string $typeCode): ?string
    {
        $workflowType = static::where('type_code', $typeCode)
            ->where('is_active', 1)
            ->first();
        
        return $workflowType->doc_number_prefix ?? null;
    }

    // Relationship to WorkflowTemplate
    public function workflowTemplates()
    {
        return $this->hasMany(WorkflowTemplate::class, 'work_flow_type_id', 'id');
    }
}
