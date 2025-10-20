<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CustomerType extends Model
{
    use HasFactory;

    protected $table = 'tbl_customer_type';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'customer_type_code',
        'customer_type_name',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public static function getForDropdown()
    {
        return self::select('id', 'customer_type_code', 'customer_type_name')
            ->orderBy('customer_type_name')
            ->get()
            ->map(function ($ct) {
                return [
                    'id' => $ct->id,
                    'name' => $ct->customer_type_name,
                    'code' => $ct->customer_type_code,
                ];
            });
    }
}


