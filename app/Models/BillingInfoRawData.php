<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BillingInfoRawData extends Model
{
    protected $table = 'tbl_billing_info_raw_data';

    protected $fillable = [
        'billing_info_upload_id',
        'document_number',
        'company_code',
        'reference',
        'customer_code',
        'customer_name',
        'document_type',
        'special_gl_ind',
        'document_date',
        'posting_date',
        'document_header_text',
        'text',
        'business_place',
        'fiscal_year',
        'posting_period',
        'currency',
        'amount',
        'profit_center',
        'sales_invoice_number',
        'due_date',
        'po_number',
        'remarks',
        'raw_data',
    ];

    protected $casts = [
        'document_date' => 'date',
        'posting_date' => 'date',
        'due_date' => 'date',
        'amount' => 'decimal:2',
        'raw_data' => 'array',
    ];

    /**
     * Get the Billing Information upload that owns this raw data
     */
    public function BillingInfoUpload(): BelongsTo
    {
        return $this->belongsTo(BillingInfoUpload::class, 'billing_info_upload_id');
    }
}
