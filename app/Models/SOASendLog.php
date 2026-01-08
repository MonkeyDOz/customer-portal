<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SOASendLog extends Model
{
    protected $table = 'tbl_soa_send_logs';

    protected $fillable = [
        'statement_of_account_id',
        'recipient_email',
        'recipient_name',
        'status',
        'error_message',
        'smtp_error',
        'message_id',
        'sent_at',
        'delivered_at',
        'opened_at',
        'metadata',
        'sent_by',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
        'delivered_at' => 'datetime',
        'opened_at' => 'datetime',
        'metadata' => 'array',
    ];

    /**
     * Get the statement of account that this log belongs to
     */
    public function statementOfAccount(): BelongsTo
    {
        return $this->belongsTo(StatementOfAccount::class, 'statement_of_account_id');
    }

    /**
     * Get the user who sent this SOA
     */
    public function sentByUser(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'sent_by');
    }
}
