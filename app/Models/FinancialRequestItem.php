<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FinancialRequestItem extends Model
{
    use HasFactory;

    protected $table = 'financial_request_items';

    protected $fillable = [
        'doc_number',
        'category',
        'description',
        'reference_number',
        'po_number',
        'due_date',
        'cash_advance',
        'form_of_payment',
        'gross_amount',
        'vatable',
        'vat_amount',
        'withholding_tax',
        'amount_withhold',
        'net_payable_amount',
        'carf_no',
        'pcv_no',
        'invoice_date',
        'invoice_number',
        'supplier_name',
        'tin',
        'address',
    ];

    protected $casts = [
        'due_date' => 'date',
        'cash_advance' => 'boolean',
        'gross_amount' => 'decimal:2',
        'vat_amount' => 'decimal:2',
        'amount_withhold' => 'decimal:2',
        'net_payable_amount' => 'decimal:2',
    ];

    /**
     * Get the disbursement this item belongs to
     */
    public function financialRequest(): BelongsTo
    {
        return $this->belongsTo(FinancialRequest::class, 'doc_number', 'doc_number');
    }

    /**
     * Get the attachments for this item
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(FinancialRequestAttachment::class, 'item_id', 'id');
    }
}