<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    use HasFactory;

    protected $table = 'department';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'company_code',
        'department_code',
        'department_id',
        'department_name',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get departments for dropdown
    public static function getForDropdown($companyCode = null)
    {
        $query = self::select('id', 'department_name', 'department_code', 'company_code')
            ->orderBy('department_name');
            
        if ($companyCode) {
            $query->where('company_code', $companyCode);
        }
        
        return $query->get()->map(function ($department) {
            return [
                'id' => $department->id,
                'name' => $department->department_name,
                'code' => $department->department_code,
                'company_code' => $department->company_code,
            ];
        });
    }
}