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
        'is_active'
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

    // Relationship to WorkflowTemplate
    public function workflowTemplates()
    {
        return $this->hasMany(WorkflowTemplate::class, 'work_flow_type_id', 'id');
    }
}
