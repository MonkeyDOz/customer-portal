<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    protected $table = 'company';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'company_name',
        'company_code',
        'company_id',
        'company_address',
        'company_tin',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get companies for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'company_name', 'company_code')
            ->orderBy('company_name')
            ->get()
            ->map(function ($company) {
                return [
                    'id' => $company->id,
                    'name' => $company->company_name,
                    'code' => $company->company_code,
                ];
            });
    }

    // Get company code by company name
    public static function getCompanyCodeByName($companyName)
    {
        $company = self::where('company_name', $companyName)->first();
        return $company ? $company->company_code : null;
    }
}