<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RTVItem extends Model
{
    use HasFactory;

    protected $table = 'tbl_rtv_items';

    public $timestamps = false;

    protected $fillable = [
        'rtv_id',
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

    public function rtv()
    {
        return $this->belongsTo(RTV::class, 'rtv_id', 'doc_num');
    }
}


