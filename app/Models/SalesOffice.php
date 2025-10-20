<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SalesOffice extends Model
{
    use HasFactory;

    protected $table = 'tbl_sales_office';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'sales_office_name',
        'sales_office_code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get sales offices for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'sales_office_name', 'sales_office_code')
            ->orderBy('sales_office_name')
            ->get()
            ->map(function ($salesOffice) {
                return [
                    'id' => $salesOffice->id,
                    'name' => $salesOffice->sales_office_name,
                    'code' => $salesOffice->sales_office_code,
                ];
            });
    }

    // Get sales office by code
    public static function getByCode($code)
    {
        return self::where('sales_office_code', $code)->first();
    }
}
