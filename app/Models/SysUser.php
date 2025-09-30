<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class SysUser extends Authenticatable
{
    use HasFactory, Notifiable;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'sys_usertb';

    /**
     * The primary key associated with the table.
     *
     * @var string
     */
    protected $primaryKey = 'id';

    /**
     * Indicates if the model should be timestamped.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_firstname',
        'user_lastname',
        'username',
        'password',
        'user_statusid',
        'user_levelid',
        'sessiontokencode',
        'user_groupid',
        'datecreated',
        'createdbyid',
        'companyid',
        'emailadd',
        'status',
        'photo',
        'reset_token',
        'reset_token_expiry',
        'verification_token',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'reset_token',
        'verification_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'datecreated' => 'datetime',
        'reset_token_expiry' => 'datetime',
        'user_statusid' => 'integer',
        'user_levelid' => 'integer',
        'user_groupid' => 'integer',
        'createdbyid' => 'integer',
        'companyid' => 'integer',
    ];

    /**
     * Get the user's full name.
     *
     * @return string
     */
    public function getFullNameAttribute()
    {
        return trim($this->user_firstname . ' ' . $this->user_lastname);
    }

    /**
     * Get the user's display name (username or full name).
     *
     * @return string
     */
    public function getDisplayNameAttribute()
    {
        return $this->username ?: $this->full_name;
    }

    /**
     * Get the email address for authentication.
     *
     * @return string
     */
    public function getEmailAttribute()
    {
        return $this->emailadd;
    }

    /**
     * Set the email address for authentication.
     *
     * @param string $value
     * @return void
     */
    public function setEmailAttribute($value)
    {
        $this->emailadd = $value;
    }

    /**
     * Get the name for authentication.
     *
     * @return string
     */
    public function getNameAttribute()
    {
        return $this->display_name;
    }

    /**
     * Get the identifier for authentication.
     *
     * @return string
     */
    public function getAuthIdentifierName()
    {
        return 'id';
    }

    /**
     * Get the unique identifier for authentication.
     *
     * @return mixed
     */
    public function getAuthIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Get the password for authentication.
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
        return $this->sessiontokencode;
    }

    /**
     * Set the token value for the "remember me" session.
     *
     * @param string|null $value
     * @return void
     */
    public function setRememberToken($value)
    {
        $this->sessiontokencode = $value;
    }

    /**
     * Get the column name for the "remember me" token.
     *
     * @return string
     */
    public function getRememberTokenName()
    {
        return 'sessiontokencode';
    }
}
