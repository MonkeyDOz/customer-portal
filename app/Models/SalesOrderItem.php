<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesOrderItem extends Model
{
    protected $table = 'tbl_sales_order_items';

    public $timestamps = false; // We only have created_at

    protected $fillable = [
        'sales_order_id',
        'item',
        'material',
        'order_quantity',
        'unit',
        's',
        'description',
        'customer_material_numb',
        'itca',
        'dgip',
        'hl',
        'itm',
        'd',
    ];

    protected $casts = [
        'order_quantity' => 'decimal:2',
        's' => 'boolean',
    ];

    // Relationships
    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class, 'sales_order_id');
    }
}
