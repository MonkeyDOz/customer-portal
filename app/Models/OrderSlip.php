<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderSlip extends Model
{
    use HasFactory;

    protected $table = 'tbl_order_slip';
    protected $primaryKey = 'id';
    public $timestamps = false; // We use date_created instead

    protected $fillable = [
        'doc_num',
        'branch',
        'vendor_code',
        'vendor_name',
        'status_id',
        'date_created',
        'created_by',
        'signature',
        'approved_date',
    ];

    protected $casts = [
        'ending_inv_qty' => 'decimal:2',
        'sales_order_qty' => 'decimal:2',
        'status_id' => 'integer',
        'created_by' => 'integer',
        'date_created' => 'datetime',
        'approved_date' => 'datetime',
    ];

    public function items()
    {
        return $this->hasMany(OrderSlipItem::class, 'order_slip_id', 'doc_num');
    }

    /**
     * Get the user who created the order slip.
     */
    public function creator()
    {
        return $this->belongsTo(SysUser::class, 'created_by', 'id');
    }

    /**
     * Get the status of the order slip.
     */
    public function status()
    {
        return $this->belongsTo(CustomerStatus::class, 'status_id', 'id');
    }
}
