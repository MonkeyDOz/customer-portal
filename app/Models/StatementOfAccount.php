<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StatementOfAccount extends Model
{
    use HasFactory;

    protected $table = 'tbl_statement_of_account';

    protected $fillable = [
        'billing_info_upload_id',
        'customer_code',
        'customer_name',
        'date_from',
        'date_to',
        'records_count',
        'total_amount',
        'currency',
        'payment_terms',
        'status',
        'generated_by',
        'notes',
        'archived_at',
    ];

    protected $casts = [
        'date_from' => 'date',
        'date_to' => 'date',
        'total_amount' => 'decimal:2',
        'archived_at' => 'datetime',
    ];

    /**
     * Get the billing info upload that generated this SOA
     */
    public function billingInfoUpload(): BelongsTo
    {
        return $this->belongsTo(BillingInfoUpload::class, 'billing_info_upload_id');
    }

    /**
     * Get the items for this SOA
     */
    public function items(): HasMany
    {
        return $this->hasMany(StatementOfAccountItem::class, 'statement_of_account_id');
    }

    /**
     * Get the send logs for this SOA
     */
    public function sendLogs(): HasMany
    {
        return $this->hasMany(SOASendLog::class, 'statement_of_account_id');
    }

    /**
     * Get successful send logs for this SOA
     */
    public function successfulSendLogs(): HasMany
    {
        return $this->hasMany(SOASendLog::class, 'statement_of_account_id')->where('status', 'success');
    }

    /**
     * Get the total number of times this SOA has been sent successfully
     */
    public function getSendCountAttribute(): int
    {
        return $this->successfulSendLogs()->count();
    }
}
