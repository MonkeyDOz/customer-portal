<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class CustomerAccount extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'tbl_customer_accounts';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'customer_id',
        'reference_number',
        'customer_name',
        'username',
        'password',
        'temporary_password',
        'status_id',
        'session_token_code',
        'user_group_id',
        'date_created',
        'company_id',
        'email',
        'bp_code',
        'tin',
        'address',
        'business_style',
        'reset_token',
        'reset_token_expiry',
        'verification_token',
        'otp_code',
    ];

    protected $hidden = [
        'password',
        'reset_token',
        'verification_token',
    ];

    protected $casts = [
        'date_created' => 'datetime',
        'reset_token_expiry' => 'datetime',
    ];

    /**
     * Get the name of the unique identifier for the user.
     *
     * @return string
     */
    public function getAuthIdentifierName()
    {
        return 'id';
    }

    /**
     * Get the unique identifier for the user.
     *
     * @return mixed
     */
    public function getAuthIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Get the password for the user.
     *
     * @return string
     */
    public function getAuthPassword()
    {
        return $this->password;
    }

    /**
     * Get the token value for the "remember me" session.
     *
     * @return string|null
     */
    public function getRememberToken()
    {
        return $this->session_token_code;
    }

    /**
     * Set the token value for the "remember me" session.
     *
     * @param string|null $value
     * @return void
     */
    public function setRememberToken($value)
    {
        $this->session_token_code = $value;
    }

    /**
     * Get the column name for the "remember me" token.
     *
     * @return string
     */
    public function getRememberTokenName()
    {
        return 'session_token_code';
    }

    /**
     * Get the BP Code from tbl_general_info based on reference_number matching doc_id
     *
     * @return string|null
     */
    public function getBpCodeAttribute()
    {
        // Fetch BP Code from tbl_general_info where doc_id matches this customer's reference_number
        $generalInfo = \App\Models\GeneralInfo::where('doc_id', $this->reference_number)->first();

        return $generalInfo ? $generalInfo->bp_code : $this->attributes['bp_code'] ?? null;
    }

    /**
     * Relationship to GeneralInfo
     */
    public function generalInfo()
    {
        return $this->hasOne(\App\Models\GeneralInfo::class, 'doc_id', 'reference_number');
    }

    /**
     * Relationship to Company
     */
    public function company()
    {
        return $this->belongsTo(\App\Models\Company::class, 'company_id', 'id');
    }

    /**
     * Relationship to CustomerPasswordHistory
     */
    public function passwordHistories()
    {
        return $this->hasMany(\App\Models\CustomerPasswordHistory::class, 'customer_account_id');
    }

    /**
     * Generate unique customer_id
     * Format: YY + MM + DD + count (2 digits)
     * Example: 26011200 (26 + 01 + 12 + 00)
     * If duplicate, increment count by 1
     */
    public static function generateCustomerId(): string
    {
        $now = now();
        $datePart = $now->format('ymd'); // YYMMDD
        
        // Find the highest count for today
        $todayRecords = self::where('customer_id', 'like', $datePart . '%')
            ->orderBy('customer_id', 'desc')
            ->first();
        
        $count = 0;
        if ($todayRecords && $todayRecords->customer_id) {
            // Extract the count part (last 2 digits)
            $existingDatePart = substr($todayRecords->customer_id, 0, 6);
            if ($existingDatePart === $datePart) {
                $existingCount = (int) substr($todayRecords->customer_id, -2);
                $count = $existingCount + 1;
            }
        }
        
        // Ensure count doesn't exceed 99
        if ($count > 99) {
            // If we exceed 99, wait 1 minute and try again with count 0
            $now = $now->addMinute();
            $datePart = $now->format('ymd');
            $count = 0;
        }
        
        $customerId = $datePart . str_pad($count, 2, '0', STR_PAD_LEFT);
        
        // Double-check for duplicates and increment if needed
        while (self::where('customer_id', $customerId)->exists()) {
            $count++;
            if ($count > 99) {
                $now = $now->addMinute();
                $datePart = $now->format('ymd');
                $count = 0;
            }
            $customerId = $datePart . str_pad($count, 2, '0', STR_PAD_LEFT);
        }
        
        return $customerId;
    }
}

