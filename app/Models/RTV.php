<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;


class RTV extends Model
{
    use HasFactory;

    protected $table = 'tbl_rtv';

    public $timestamps = false;

    protected $fillable = [
        'doc_num',
        'branch',
        'vendor_code',
        'vendor_name',
        'rtv_reference_num',
        'attachment_path',
        'status_id',
        'date_created',
        'created_by',
    ];

    protected $casts = [
        'date_created' => 'datetime',
        'status_id' => 'integer',
        'created_by' => 'integer',
    ];

    public function items()
    {
        return $this->hasMany(RTVItem::class, 'rtv_id', 'doc_num');
    }

    public function attachments()
    {
        return $this->hasMany(RTVAttachment::class, 'rtv_id', 'doc_num');
    }

    public function creator()
    {
        return $this->belongsTo(SysUser::class, 'created_by', 'id');
    }

    public function status()
    {
        return $this->belongsTo(CustomerStatus::class, 'status_id', 'id');
    }
}


