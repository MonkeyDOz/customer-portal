<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Models\SysUser;
use App\Models\CustomerStatus;

class SalesOrder extends Model
{
    protected $table = 'tbl_sales_orders';

    protected $fillable = [
        'order_slip_id',
        'order_slip_doc_num',
        'service_order',
        'sold_to_party',
        'sold_to_party_name',
        'ship_to_party',
        'ship_to_party_name',
        'po_number',
        'net_value',
        'po_date',
        'req_deliv_date',
        'complete_dlv',
        'delivery_block',
        'billing_block',
        'payment_card',
        'card_verif_code',
        'payment_terms',
        'incoterms',
        'deliver_plant',
        'total_weight',
        'volume',
        'pricing_date',
        'exp_date',
        'status_id',
        'converted_at',
        'converted_by',
        'created_by',
    ];

    protected $casts = [
        'net_value' => 'decimal:2',
        'total_weight' => 'decimal:3',
        'volume' => 'decimal:3',
        'order_quantity' => 'decimal:2',
        'complete_dlv' => 'boolean',
        'po_date' => 'date',
        'req_deliv_date' => 'date',
        'pricing_date' => 'date',
        'exp_date' => 'date',
        'converted_at' => 'datetime',
    ];

    // Relationships
    public function orderSlip(): BelongsTo
    {
        return $this->belongsTo(OrderSlip::class, 'order_slip_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(SalesOrderItem::class, 'sales_order_id');
    }

    public function status(): BelongsTo
    {
        return $this->belongsTo(CustomerStatus::class, 'status_id');
    }

    public function converter(): BelongsTo
    {
        return $this->belongsTo(SysUser::class, 'converted_by');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(SysUser::class, 'created_by');
    }

    // Helper methods
    public function getTotalItemsAttribute()
    {
        return $this->items()->count();
    }

    public function getTotalQuantityAttribute()
    {
        return $this->items()->sum('order_quantity');
    }

    /**
     * Calculate net value from order slip items (PHP courtesy calculation)
     */
    public static function calculateNetValueFromOrderSlip($orderSlip)
    {
        return $orderSlip->items->sum(function ($item) {
            // Enhanced pricing logic - can be customized based on your business rules
            $basePrice = 15.00; // Base unit price

            // Adjust price based on material type or other factors if needed
            $materialMultiplier = match (strtolower($item->article_num ?? '')) {
                'premium' => 2.0,
                'standard' => 1.0,
                default => 1.5
            };

            $unitPrice = $basePrice * $materialMultiplier;
            $quantity = $item->sales_order_qty ?? 0;

            return $quantity * $unitPrice;
        });
    }
}
