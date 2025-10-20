<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CustomerStatus extends Model
{
    use HasFactory;

    protected $table = 'tbl_customer_status';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'status_name',
    ];

    public static function getForDropdown()
    {
        return self::select('id', 'status_name')
            ->orderBy('id')
            ->get()
            ->map(function ($status) {
                return [
                    'id' => $status->id,
                    'name' => $status->status_name,
                ];
            });
    }
}