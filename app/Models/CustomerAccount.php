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
}

