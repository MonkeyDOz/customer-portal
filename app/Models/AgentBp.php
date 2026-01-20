<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AgentBp extends Model
{
    use HasFactory;

    protected $table = 'tbl_agent_bp';
    
    protected $fillable = [
        'user_id',
        'username',
        'bp_code',
    ];

    /**
     * Get the user that owns this agent BP record.
     */
    public function user()
    {
        return $this->belongsTo(SysUser::class, 'user_id');
    }
}
