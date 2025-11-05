<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BillingInfoUpload extends Model
{
    protected $table = 'tbl_billing_info_upload';

    protected $fillable = [
        'file_name',
        'file_path',
        'customer_code',
        'company_id',
        'uploaded_by',
        'upload_status',
        'records_count',
        'error_message',
        'warning_message',
    ];

    protected $casts = [
        'uploaded_at' => 'datetime',
    ];

    /**
     * Get the raw data records for this Billing Information upload
     */
    public function rawData(): HasMany
    {
        return $this->hasMany(BillingInfoRawData::class, 'billing_info_upload_id');
    }
}
