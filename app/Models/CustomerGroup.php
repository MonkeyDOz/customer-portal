<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CustomerGroup extends Model
{
    use HasFactory;

    protected $table = 'tbl_customer_group';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'customer_group_name',
        'customer_group_code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get customer groups for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'customer_group_name', 'customer_group_code')
            ->orderBy('customer_group_name')
            ->get()
            ->map(function ($customerGroup) {
                return [
                    'id' => $customerGroup->id,
                    'name' => $customerGroup->customer_group_name,
                    'code' => $customerGroup->customer_group_code,
                ];
            });
    }

    // Get customer group by code
    public static function getByCode($code)
    {
        return self::where('customer_group_code', $code)->first();
    }
}
