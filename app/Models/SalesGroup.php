<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SalesGroup extends Model
{
    use HasFactory;

    protected $table = 'tbl_sales_group';

    protected $fillable = [
        'sales_office_parent_code',
        'sales_group_name',
        'sales_group_code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get sales groups for dropdown, optionally filtered by parent sales office code
    public static function getForDropdown(?string $salesOfficeCode = null)
    {
        $query = self::select('id', 'sales_office_parent_code', 'sales_group_name', 'sales_group_code')
            ->orderBy('sales_group_name');

        if (!empty($salesOfficeCode)) {
            $query->where('sales_office_parent_code', $salesOfficeCode);
        }

        return $query->get()->map(function ($salesGroup) {
            return [
                'id' => $salesGroup->id,
                'name' => $salesGroup->sales_group_name,
                'code' => $salesGroup->sales_group_code,
                'parent_code' => $salesGroup->sales_office_parent_code,
            ];
        });
    }
}


