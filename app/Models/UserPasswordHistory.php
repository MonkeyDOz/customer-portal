<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserPasswordHistory extends Model
{
    protected $table = 'user_password_history';
    
    protected $fillable = [
        'user_id',
        'password',
        'is_used',
    ];

    protected $casts = [
        'is_used' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the user that owns this password history.
     */
    public function user()
    {
        return $this->belongsTo(SysUser::class, 'user_id');
    }

    /**
     * Mark this password as used.
     */
    public function markAsUsed()
    {
        $this->update(['is_used' => 1]);
    }
}
