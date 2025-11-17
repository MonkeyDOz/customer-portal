<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderSlipItem extends Model
{
    use HasFactory;

    protected $table = 'tbl_order_slip_items';
    public $timestamps = false;

    protected $fillable = [
        'order_slip_id',
        'article_num',
        'article_description',
        'ending_inv_qty',
        'ending_inv_uom',
        'sales_order_qty',
        'sales_order_uom',
    ];

    protected $casts = [
        'ending_inv_qty' => 'decimal:2',
        'sales_order_qty' => 'decimal:2',
    ];

    public function orderSlip()
    {
        return $this->belongsTo(OrderSlip::class, 'order_slip_id', 'doc_num');
    }
}

