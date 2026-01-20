<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerPasswordHistory extends Model
{
    protected $table = 'customer_password_history';
    
    protected $fillable = [
        'customer_account_id',
        'customer_id',
        'password',
        'is_used',
    ];

    protected $casts = [
        'is_used' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the customer that owns this password history.
     */
    public function customer()
    {
        return $this->belongsTo(CustomerAccount::class, 'customer_account_id');
    }

    /**
     * Mark this password as used.
     */
    public function markAsUsed()
    {
        $this->update(['is_used' => 1]);
    }
}
