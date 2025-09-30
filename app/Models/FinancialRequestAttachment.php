<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FinancialRequestAttachment extends Model
{
    use HasFactory;

    protected $table = 'financial_request_attachments';

    protected $fillable = [
        'doc_number',
        'item_id',
        'attachment_type',
        'original_filename',
        'stored_filename',
        'file_path',
        'file_size',
        'mime_type',
        'file_extension',
        'uploaded_by',
        'uploaded_at',
        'is_active',
    ];

    protected $casts = [
        'item_id' => 'integer',
        'file_size' => 'integer',
        'is_active' => 'boolean',
        'uploaded_at' => 'datetime',
    ];

    /**
     * Get the disbursement this attachment belongs to
     */
    public function financialRequest(): BelongsTo
    {
        return $this->belongsTo(FinancialRequest::class, 'doc_number', 'doc_number');
    }

    /**
     * Get the item this attachment belongs to (if it's an item attachment)
     */
    public function item(): BelongsTo
    {
        return $this->belongsTo(FinancialRequestItem::class, 'item_id', 'id');
    }

    /**
     * Get the file size in human readable format
     */
    public function getFileSizeHumanAttribute(): string
    {
        $bytes = $this->file_size;
        $units = ['B', 'KB', 'MB', 'GB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, 2) . ' ' . $units[$i];
    }
}