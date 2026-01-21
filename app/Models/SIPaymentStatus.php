<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SIPaymentStatus extends Model
{
    protected $table = 'tbl_si_payment_status';

    protected $fillable = [
        'sales_invoice_number',
        'billing_info_raw_data_id',
        'customer_code',
        'customer_name',
        'invoice_amount',
        'total_paid_amount',
        'remaining_balance',
        'payment_status',
        'payment_count',
        'invoice_date',
        'due_date',
        'first_payment_date',
        'last_payment_date',
        'is_late',
        'is_delinquent',
        'days_overdue',
        'notes',
        'status_calculated_at',
    ];

    protected $casts = [
        'invoice_amount' => 'decimal:2',
        'total_paid_amount' => 'decimal:2',
        'remaining_balance' => 'decimal:2',
        'payment_count' => 'integer',
        'invoice_date' => 'date',
        'due_date' => 'date',
        'first_payment_date' => 'date',
        'last_payment_date' => 'date',
        'is_late' => 'boolean',
        'is_delinquent' => 'boolean',
        'days_overdue' => 'integer',
        'status_calculated_at' => 'datetime',
    ];

    /**
     * Get the billing info record this payment status is linked to
     */
    public function billingInfo(): BelongsTo
    {
        return $this->belongsTo(BillingInfoRawData::class, 'billing_info_raw_data_id');
    }

    /**
     * Get all payment proofs for this SI
     */
    public function paymentProofs(): HasMany
    {
        return $this->hasMany(PaymentProof::class, 'sales_invoice_number', 'sales_invoice_number');
    }
}
