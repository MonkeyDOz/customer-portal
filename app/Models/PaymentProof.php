<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentProof extends Model
{
    protected $table = 'tbl_payment_proofs';

    protected $fillable = [
        'payment_proof_upload_id',
        'sales_invoice_number',
        'billing_info_raw_data_id',
        'original_filename',
        'stored_filename',
        'file_path',
        'file_size',
        'file_type',
        'file_extension',
        'payment_amount',
        'payment_currency',
        'payment_date',
        'extracted_si_number',
        'mapping_status',
        'mapping_error_message',
        'extraction_notes',
        'uploaded_by',
        'processed_at',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'payment_amount' => 'decimal:2',
        'payment_date' => 'date',
        'processed_at' => 'datetime',
    ];

    /**
     * Get the upload batch this payment proof belongs to
     */
    public function uploadBatch(): BelongsTo
    {
        return $this->belongsTo(PaymentProofUpload::class, 'payment_proof_upload_id');
    }

    /**
     * Get the billing info record this payment proof is linked to
     */
    public function billingInfo(): BelongsTo
    {
        return $this->belongsTo(BillingInfoRawData::class, 'billing_info_raw_data_id');
    }

    /**
     * Get the user who uploaded this file
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(\App\Models\SysUser::class, 'uploaded_by');
    }
}
