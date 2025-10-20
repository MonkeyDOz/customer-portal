<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SalesAgent extends Model
{
    use HasFactory;

    protected $table = 'tbl_sales_agent';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'agent_id',
        'sales_agent_f_name',
        'sales_agent_l_name',
        'username',
        'user_status_id',
        'user_group_id',
        'user_level_id',
        'company_id',
        'registration_date',
    ];

    protected $casts = [
        'registration_date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public static function getForDropdown()
    {
        return self::select('id', 'agent_id', 'sales_agent_f_name', 'sales_agent_l_name')
            ->orderBy('sales_agent_l_name')
            ->orderBy('sales_agent_f_name')
            ->get()
            ->map(function ($agent) {
                return [
                    'id' => $agent->id,
                    'name' => $agent->sales_agent_f_name . ' ' . $agent->sales_agent_l_name,
                    'code' => $agent->agent_id,
                ];
            });
    }
}


