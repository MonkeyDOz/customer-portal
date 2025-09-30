<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FinancialRequest extends Model
{
    use HasFactory;

    protected $table = 'financial_requests';

    protected $fillable = [
        'request_type',
        'company',
        'doc_type',
        'doc_number',
        'doc_date',
        'cost_center',
        'expenditure_type',
        'balance',
        'budget',
        'currency',
        'amount_figures',
        'payee',
        'amount_in_words',
        'payment_for',
        'special_instructions',
        'is_budgeted',
        'from_company',
        'to_company',
        'credit_to_payroll',
        'issue_check',
        'status',
        'created_by_user_id',
    ];

    protected $casts = [
        'doc_date' => 'date',
        'balance' => 'decimal:2',
        'budget' => 'decimal:2',
        'amount_figures' => 'decimal:2',
        'is_budgeted' => 'boolean',
        'credit_to_payroll' => 'boolean',
        'issue_check' => 'boolean',
        'created_by_user_id' => 'integer',
    ];

    /**
     * Get the items for this disbursement
     */
    public function items(): HasMany
    {
        return $this->hasMany(FinancialRequestItem::class, 'doc_number', 'doc_number');
    }

    /**
     * Get the attachments for this disbursement
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(FinancialRequestAttachment::class, 'doc_number', 'doc_number');
    }

    /**
     * Get the user who created this request
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(SysUser::class, 'created_by_user_id', 'id');
    }

    /**
     * Get the total amount from items
     */
    public function getTotalAmountAttribute(): float
    {
        return $this->items()->sum('net_payable_amount') ?? 0;
    }

    /**
     * Get the status to show based on workflow
     */
    public function getStatusToShowAttribute(): string
    {
        // This would need to be implemented based on your workflow logic
        // For now, return the basic status
        return $this->status;
    }

    /**
     * Check if the request can be edited
     */
    public function getCanEditAttribute(): bool
    {
        // This would need to be implemented based on your workflow logic
        // For now, allow editing if status is pending
        return $this->status === 'pending';
    }

    /**
     * Get current approvers
     */
    public function getCurrentApproversAttribute(): string
    {
        // This would need to be implemented based on your workflow logic
        // For now, return empty string
        return '';
    }

    /**
     * Get approved sequences count
     */
    public function getApprovedSequencesAttribute(): int
    {
        // This would need to be implemented based on your workflow logic
        // For now, return 0
        return 0;
    }

    /**
     * Get total sequences count
     */
    public function getTotalSequencesAttribute(): int
    {
        // This would need to be implemented based on your workflow logic
        // For now, return 6 (standard workflow steps)
        return 6;
    }

    /**
     * Check if cost center has approved
     */
    public function getCostCenterApprovedAttribute(): int
    {
        // This would need to be implemented based on your workflow logic
        // For now, return 0
        return 0;
    }
}