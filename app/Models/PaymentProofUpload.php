<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentProofUpload extends Model
{
    protected $table = 'tbl_payment_proof_upload';

    protected $fillable = [
        'batch_name',
        'upload_method',
        'total_files',
        'processed_files',
        'successful_files',
        'failed_files',
        'matched_files',
        'unmatched_files',
        'upload_status',
        'uploaded_by',
        'error_message',
        'warning_message',
        'processing_log',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'total_files' => 'integer',
        'processed_files' => 'integer',
        'successful_files' => 'integer',
        'failed_files' => 'integer',
        'matched_files' => 'integer',
        'unmatched_files' => 'integer',
        'processing_log' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /**
     * Get all payment proofs for this upload batch
     */
    public function paymentProofs(): HasMany
    {
        return $this->hasMany(PaymentProof::class, 'payment_proof_upload_id');
    }

    /**
     * Get the user who uploaded this batch
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(\App\Models\SysUser::class, 'uploaded_by');
    }
}
