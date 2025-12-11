<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StatementOfAccountItem extends Model
{
    use HasFactory;

    protected $table = 'tbl_statement_of_account_item';

    protected $fillable = [
        'statement_of_account_id',
        'billing_info_raw_data_id',
        'document_number',
        'sales_invoice_number',
        'document_date',
        'due_date',
        'po_number',
        'amount',
        'remarks',
        'sequence',
    ];

    protected $casts = [
        'document_date' => 'date',
        'due_date' => 'date',
        'amount' => 'decimal:2',
    ];

    /**
     * Get the statement of account that owns this item
     */
    public function statementOfAccount(): BelongsTo
    {
        return $this->belongsTo(StatementOfAccount::class, 'statement_of_account_id');
    }

    /**
     * Get the billing info raw data that this item references
     */
    public function billingInfoRawData(): BelongsTo
    {
        return $this->belongsTo(BillingInfoRawData::class, 'billing_info_raw_data_id');
    }
}
