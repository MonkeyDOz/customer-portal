<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RTVAttachment extends Model
{
    use HasFactory;

    protected $table = 'tbl_rtv_attachments';

    public $timestamps = false;

    protected $fillable = [
        'rtv_id',
        'attachment_path',
        'attachment_name',
        'file_type',
        'file_size',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    public function rtv()
    {
        return $this->belongsTo(RTV::class, 'rtv_id', 'doc_num');
    }
}

