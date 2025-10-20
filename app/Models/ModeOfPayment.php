<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ModeOfPayment extends Model
{
    use HasFactory;

    protected $table = 'tbl_mode_of_payment';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'mode_of_payment_code',
        'mode_of_payment_name',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public static function getForDropdown()
    {
        return self::select('id', 'mode_of_payment_code', 'mode_of_payment_name')
            ->orderBy('mode_of_payment_name')
            ->get()
            ->map(function ($mop) {
                return [
                    'id' => $mop->id,
                    'name' => $mop->mode_of_payment_name,
                    'code' => $mop->mode_of_payment_code,
                ];
            });
    }
}


