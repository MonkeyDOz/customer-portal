<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PriceGroup extends Model
{
    use HasFactory;

    protected $table = 'tbl_price_group';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'price_group_name',
        'price_group_code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public static function getForDropdown()
    {
        return self::select('id', 'price_group_name', 'price_group_code')
            ->orderBy('price_group_name')
            ->get()
            ->map(function ($pg) {
                return [
                    'id' => $pg->id,
                    'name' => $pg->price_group_name,
                    'code' => $pg->price_group_code,
                ];
            });
    }
}


