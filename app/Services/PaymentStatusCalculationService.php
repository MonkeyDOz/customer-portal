<?php

namespace App\Services;

use App\Models\BillingInfoRawData;
use App\Models\PaymentProof;
use App\Models\SIPaymentStatus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class PaymentStatusCalculationService
{
    /**
     * Delinquency threshold in days (configurable)
     */
    protected $delinquencyThresholdDays = 30;

    /**
     * Calculate and update payment status for a single SI
     * 
     * @param string $salesInvoiceNumber
     * @return SIPaymentStatus
     */
    public function calculatePaymentStatus(string $salesInvoiceNumber): SIPaymentStatus
    {
        // Get billing info for this SI
        $billingInfo = BillingInfoRawData::where('sales_invoice_number', $salesInvoiceNumber)
            ->orWhere('document_number', $salesInvoiceNumber)
            ->first();

        if (!$billingInfo) {
            throw new \Exception("Billing info not found for SI: {$salesInvoiceNumber}");
        }

        // Get all matched payment proofs for this SI
        $paymentProofs = PaymentProof::where('sales_invoice_number', $salesInvoiceNumber)
            ->where('mapping_status', 'matched')
            ->whereNotNull('payment_amount')
            ->orderBy('payment_date', 'asc')
            ->get();

        // Calculate payment totals
        $totalPaidAmount = $paymentProofs->sum('payment_amount');
        $invoiceAmount = (float) $billingInfo->amount;
        $remainingBalance = $invoiceAmount - $totalPaidAmount;
        $paymentCount = $paymentProofs->count();

        // Determine payment status
        $paymentStatus = $this->determinePaymentStatus($invoiceAmount, $totalPaidAmount);

        // Get payment dates
        $firstPaymentDate = $paymentProofs->first()?->payment_date;
        $lastPaymentDate = $paymentProofs->last()?->payment_date;

        // Calculate late payment and delinquency
        $dueDate = $billingInfo->due_date;
        $isLate = false;
        $isDelinquent = false;
        $daysOverdue = 0;

        if ($dueDate && $remainingBalance > 0) {
            $today = Carbon::today();
            $dueDateCarbon = Carbon::parse($dueDate);

            if ($today->greaterThan($dueDateCarbon)) {
                $isLate = true;
                $daysOverdue = $today->diffInDays($dueDateCarbon);
                $isDelinquent = $daysOverdue >= $this->delinquencyThresholdDays;
            }
        }

        // Update or create payment status record
        $siPaymentStatus = SIPaymentStatus::updateOrCreate(
            ['sales_invoice_number' => $salesInvoiceNumber],
            [
                'billing_info_raw_data_id' => $billingInfo->id,
                'customer_code' => $billingInfo->customer_code,
                'customer_name' => $billingInfo->customer_name,
                'invoice_amount' => $invoiceAmount,
                'total_paid_amount' => $totalPaidAmount,
                'remaining_balance' => $remainingBalance,
                'payment_status' => $paymentStatus,
                'payment_count' => $paymentCount,
                'invoice_date' => $billingInfo->document_date,
                'due_date' => $dueDate,
                'first_payment_date' => $firstPaymentDate,
                'last_payment_date' => $lastPaymentDate,
                'is_late' => $isLate,
                'is_delinquent' => $isDelinquent,
                'days_overdue' => $daysOverdue,
                'status_calculated_at' => now(),
            ]
        );

        return $siPaymentStatus;
    }

    /**
     * Determine payment status based on amounts
     * 
     * @param float $invoiceAmount
     * @param float $paidAmount
     * @return string
     */
    private function determinePaymentStatus(float $invoiceAmount, float $paidAmount): string
    {
        $tolerance = 0.01; // Small tolerance for floating point comparison

        if ($paidAmount <= $tolerance) {
            return 'unpaid';
        }

        if ($paidAmount >= ($invoiceAmount - $tolerance) && $paidAmount <= ($invoiceAmount + $tolerance)) {
            return 'paid';
        }

        if ($paidAmount > ($invoiceAmount + $tolerance)) {
            return 'overpaid';
        }

        return 'partial';
    }

    /**
     * Recalculate payment status for all SIs that have payment proofs
     * 
     * @return array{processed: int, updated: int, errors: int}
     */
    public function recalculateAllPaymentStatuses(): array
    {
        // Get all unique SI numbers that have payment proofs
        $siNumbers = PaymentProof::where('mapping_status', 'matched')
            ->whereNotNull('sales_invoice_number')
            ->distinct()
            ->pluck('sales_invoice_number')
            ->filter();

        $processed = 0;
        $updated = 0;
        $errors = 0;

        foreach ($siNumbers as $siNumber) {
            try {
                $this->calculatePaymentStatus($siNumber);
                $updated++;
            } catch (\Throwable $e) {
                Log::error("Error calculating payment status for SI {$siNumber}: " . $e->getMessage());
                $errors++;
            }
            $processed++;
        }

        return [
            'processed' => $processed,
            'updated' => $updated,
            'errors' => $errors,
        ];
    }

    /**
     * Recalculate payment status for SIs in a specific upload batch
     * 
     * @param int $uploadBatchId
     * @return array{processed: int, updated: int, errors: int}
     */
    public function recalculatePaymentStatusesForBatch(int $uploadBatchId): array
    {
        // Get all unique SI numbers from this batch
        $siNumbers = PaymentProof::where('payment_proof_upload_id', $uploadBatchId)
            ->where('mapping_status', 'matched')
            ->whereNotNull('sales_invoice_number')
            ->distinct()
            ->pluck('sales_invoice_number')
            ->filter();

        $processed = 0;
        $updated = 0;
        $errors = 0;

        foreach ($siNumbers as $siNumber) {
            try {
                $this->calculatePaymentStatus($siNumber);
                $updated++;
            } catch (\Throwable $e) {
                Log::error("Error calculating payment status for SI {$siNumber} in batch {$uploadBatchId}: " . $e->getMessage());
                $errors++;
            }
            $processed++;
        }

        return [
            'processed' => $processed,
            'updated' => $updated,
            'errors' => $errors,
        ];
    }

    /**
     * Recalculate payment status for a specific billing info record
     * 
     * @param int $billingInfoRawDataId
     * @return SIPaymentStatus|null
     */
    public function recalculatePaymentStatusForBillingInfo(int $billingInfoRawDataId): ?SIPaymentStatus
    {
        $billingInfo = BillingInfoRawData::find($billingInfoRawDataId);
        
        if (!$billingInfo) {
            return null;
        }

        $siNumber = $billingInfo->sales_invoice_number ?? $billingInfo->document_number;
        
        if (!$siNumber) {
            return null;
        }

        return $this->calculatePaymentStatus($siNumber);
    }

    /**
     * Get payment summary for a customer
     * 
     * @param string $customerCode
     * @return array
     */
    public function getCustomerPaymentSummary(string $customerCode): array
    {
        $paymentStatuses = SIPaymentStatus::where('customer_code', $customerCode)->get();

        $totalInvoices = $paymentStatuses->count();
        $totalInvoiceAmount = $paymentStatuses->sum('invoice_amount');
        $totalPaidAmount = $paymentStatuses->sum('total_paid_amount');
        $totalRemainingBalance = $paymentStatuses->sum('remaining_balance');

        $statusCounts = [
            'unpaid' => $paymentStatuses->where('payment_status', 'unpaid')->count(),
            'partial' => $paymentStatuses->where('payment_status', 'partial')->count(),
            'paid' => $paymentStatuses->where('payment_status', 'paid')->count(),
            'overpaid' => $paymentStatuses->where('payment_status', 'overpaid')->count(),
        ];

        $lateCount = $paymentStatuses->where('is_late', true)->count();
        $delinquentCount = $paymentStatuses->where('is_delinquent', true)->count();

        return [
            'customer_code' => $customerCode,
            'total_invoices' => $totalInvoices,
            'total_invoice_amount' => $totalInvoiceAmount,
            'total_paid_amount' => $totalPaidAmount,
            'total_remaining_balance' => $totalRemainingBalance,
            'payment_percentage' => $totalInvoiceAmount > 0 
                ? round(($totalPaidAmount / $totalInvoiceAmount) * 100, 2) 
                : 0,
            'status_counts' => $statusCounts,
            'late_count' => $lateCount,
            'delinquent_count' => $delinquentCount,
        ];
    }

    /**
     * Get overdue invoices
     * 
     * @param int|null $daysOverdue Minimum days overdue (null = all overdue)
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getOverdueInvoices(?int $daysOverdue = null)
    {
        $query = SIPaymentStatus::where('is_late', true)
            ->where('payment_status', '!=', 'paid')
            ->where('remaining_balance', '>', 0)
            ->orderBy('days_overdue', 'desc');

        if ($daysOverdue !== null) {
            $query->where('days_overdue', '>=', $daysOverdue);
        }

        return $query->get();
    }

    /**
     * Get delinquent invoices
     * 
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getDelinquentInvoices()
    {
        return SIPaymentStatus::where('is_delinquent', true)
            ->where('payment_status', '!=', 'paid')
            ->where('remaining_balance', '>', 0)
            ->orderBy('days_overdue', 'desc')
            ->get();
    }

    /**
     * Get payment frequency statistics
     * 
     * @param string|null $customerCode Filter by customer (optional)
     * @param string|null $dateFrom Start date (optional)
     * @param string|null $dateTo End date (optional)
     * @return array
     */
    public function getPaymentFrequencyStats(?string $customerCode = null, ?string $dateFrom = null, ?string $dateTo = null): array
    {
        $query = SIPaymentStatus::query();

        if ($customerCode) {
            $query->where('customer_code', $customerCode);
        }

        if ($dateFrom) {
            $query->where('invoice_date', '>=', $dateFrom);
        }

        if ($dateTo) {
            $query->where('invoice_date', '<=', $dateTo);
        }

        $statuses = $query->get();

        // Calculate average days to payment
        $paidInvoices = $statuses->filter(function ($status) {
            return $status->payment_status === 'paid' && $status->first_payment_date && $status->invoice_date;
        });

        $daysToPayment = [];
        foreach ($paidInvoices as $status) {
            $days = Carbon::parse($status->invoice_date)->diffInDays(Carbon::parse($status->first_payment_date));
            $daysToPayment[] = $days;
        }

        $avgDaysToPayment = !empty($daysToPayment) 
            ? round(array_sum($daysToPayment) / count($daysToPayment), 2) 
            : null;

        // Payment frequency by status
        $frequencyByStatus = [
            'unpaid' => $statuses->where('payment_status', 'unpaid')->count(),
            'partial' => $statuses->where('payment_status', 'partial')->count(),
            'paid' => $statuses->where('payment_status', 'paid')->count(),
            'overpaid' => $statuses->where('payment_status', 'overpaid')->count(),
        ];

        return [
            'total_invoices' => $statuses->count(),
            'paid_invoices' => $paidInvoices->count(),
            'average_days_to_payment' => $avgDaysToPayment,
            'frequency_by_status' => $frequencyByStatus,
            'payment_rate' => $statuses->count() > 0 
                ? round(($paidInvoices->count() / $statuses->count()) * 100, 2) 
                : 0,
        ];
    }

    /**
     * Set delinquency threshold
     * 
     * @param int $days
     * @return void
     */
    public function setDelinquencyThreshold(int $days): void
    {
        $this->delinquencyThresholdDays = $days;
    }

    /**
     * Get delinquency threshold
     * 
     * @return int
     */
    public function getDelinquencyThreshold(): int
    {
        return $this->delinquencyThresholdDays;
    }
}
