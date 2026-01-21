<?php

namespace App\Http\Controllers;

use App\Models\PaymentProofUpload;
use App\Models\PaymentProof;
use App\Models\BillingInfoRawData;
use App\Services\PaymentProofMappingService;
use App\Services\PaymentStatusCalculationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Carbon\Carbon;

class PaymentProofController extends Controller
{
    protected $mappingService;
    protected $calculationService;

    public function __construct(
        PaymentProofMappingService $mappingService,
        PaymentStatusCalculationService $calculationService
    ) {
        $this->mappingService = $mappingService;
        $this->calculationService = $calculationService;
    }

    /**
     * Display a listing of payment proof uploads
     */
    public function index()
    {
        $uploads = PaymentProofUpload::with(['uploader', 'paymentProofs'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('PaymentProof/Index', [
            'uploads' => $uploads,
            'auth' => [
                'user' => auth()->user(),
            ],
        ]);
    }

    /**
     * Show details of a specific payment proof upload batch
     */
    public function show($id)
    {
        $upload = PaymentProofUpload::with([
            'uploader',
            'paymentProofs.billingInfo'
        ])->findOrFail($id);

        return Inertia::render('PaymentProof/Show', [
            'upload' => $upload,
            'auth' => [
                'user' => auth()->user(),
            ],
        ]);
    }

    /**
     * Upload batch of payment proof files
     * Supports multiple files in a single request
     */
    public function uploadBatch(Request $request)
    {
        $validated = $request->validate([
            'files' => 'required|array|min:1',
            'files.*' => 'required|file|mimes:pdf,jpg,jpeg,png,xlsx,xls,csv|max:10240', // 10MB max per file
            'batch_name' => 'nullable|string|max:255',
            'upload_method' => 'nullable|in:bulk_upload,file_server_dump,manual',
        ]);

        try {
            $files = $request->file('files');
            $totalFiles = count($files);
            
            // Create upload batch record
            $uploadBatch = DB::transaction(function () use ($request, $totalFiles) {
                return PaymentProofUpload::create([
                    'batch_name' => $request->input('batch_name') ?? 'Batch Upload ' . now()->format('Y-m-d H:i:s'),
                    'upload_method' => $request->input('upload_method', 'bulk_upload'),
                    'total_files' => $totalFiles,
                    'upload_status' => 'processing',
                    'uploaded_by' => auth()->id(),
                    'started_at' => now(),
                ]);
            });

            // Process files (this will be done synchronously for now, can be queued later)
            $this->processBatchFiles($uploadBatch, $files);

            // Reload with relationships
            $uploadBatch->refresh()->load(['paymentProofs', 'uploader']);

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Payment proof files uploaded and processed successfully',
                    'data' => $uploadBatch,
                ], 200);
            }

            return redirect()
                ->route('payment-proof.show', $uploadBatch->id)
                ->with('success', 'Payment proof files uploaded and processed successfully');
        } catch (\Throwable $e) {
            \Log::error('Payment proof batch upload failed: ' . $e->getMessage(), [
                'exception' => $e,
                'trace' => $e->getTraceAsString(),
            ]);

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to upload payment proof files: ' . $e->getMessage(),
                ], 500);
            }

            return back()->withErrors([
                'files' => 'Failed to upload payment proof files: ' . $e->getMessage()
            ])->withInput();
        }
    }

    /**
     * Process batch of uploaded files
     */
    private function processBatchFiles(PaymentProofUpload $uploadBatch, array $files)
    {
        $processedCount = 0;
        $successCount = 0;
        $failedCount = 0;
        $matchedCount = 0;
        $unmatchedCount = 0;
        $processingLog = [];

        foreach ($files as $file) {
            $processedCount++;
            
            try {
                $result = $this->processSingleFile($uploadBatch, $file);
                
                if ($result['success']) {
                    $successCount++;
                    if ($result['duplicate']) {
                        // Don't count duplicates as matched or unmatched
                    } elseif ($result['matched']) {
                        $matchedCount++;
                    } else {
                        $unmatchedCount++;
                    }
                } else {
                    $failedCount++;
                }

                $processingLog[] = [
                    'filename' => $file->getClientOriginalName(),
                    'status' => $result['success'] ? 'success' : 'failed',
                    'matched' => $result['matched'] ?? false,
                    'message' => $result['message'] ?? '',
                    'si_number' => $result['si_number'] ?? null,
                ];

                // Update progress
                $uploadBatch->update([
                    'processed_files' => $processedCount,
                    'successful_files' => $successCount,
                    'failed_files' => $failedCount,
                    'matched_files' => $matchedCount,
                    'unmatched_files' => $unmatchedCount,
                    'processing_log' => $processingLog,
                ]);
            } catch (\Throwable $e) {
                $failedCount++;
                $processingLog[] = [
                    'filename' => $file->getClientOriginalName(),
                    'status' => 'failed',
                    'matched' => false,
                    'message' => 'Error: ' . $e->getMessage(),
                ];

                \Log::error('Error processing payment proof file: ' . $e->getMessage(), [
                    'filename' => $file->getClientOriginalName(),
                    'upload_batch_id' => $uploadBatch->id,
                ]);
            }
        }

        // Finalize upload batch
        $warnings = [];
        if ($unmatchedCount > 0) {
            $warnings[] = "{$unmatchedCount} file(s) could not be matched to SI numbers";
        }
        if ($failedCount > 0) {
            $warnings[] = "{$failedCount} file(s) failed to process";
        }

        $uploadBatch->update([
            'upload_status' => ($failedCount === 0 && $unmatchedCount === 0) ? 'completed' : 'completed',
            'completed_at' => now(),
            'warning_message' => !empty($warnings) ? implode('. ', $warnings) : null,
            'processing_log' => $processingLog,
        ]);

        // Trigger payment status recalculation for matched SIs
        if ($matchedCount > 0) {
            try {
                $this->calculationService->recalculatePaymentStatusesForBatch($uploadBatch->id);
            } catch (\Throwable $e) {
                \Log::error('Error recalculating payment statuses after batch upload: ' . $e->getMessage(), [
                    'upload_batch_id' => $uploadBatch->id,
                ]);
            }
        }
    }

    /**
     * Process a single payment proof file
     */
    private function processSingleFile(PaymentProofUpload $uploadBatch, $file)
    {
        $originalFilename = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $mimeType = $file->getMimeType();
        $fileSize = $file->getSize();

        // Extract SI number from filename using mapping service
        $extraction = $this->mappingService->extractSINumberFromFilename($originalFilename);
        $extractedSINumber = $extraction['si_number'];

        // Extract payment amount and currency from filename (if available)
        $amountExtraction = $this->mappingService->extractPaymentAmountFromFilename($originalFilename);
        $extractedPaymentAmount = $amountExtraction['amount'];
        $extractedPaymentCurrency = $amountExtraction['currency'] ?? 'PHP'; // Default to PHP if not specified

        // Extract payment date from filename (if available)
        $dateExtraction = $this->mappingService->extractPaymentDateFromFilename($originalFilename);
        $extractedPaymentDate = $dateExtraction['date'];

        // Store the file
        $storedFilename = time() . '_' . Str::uuid() . '.' . $extension;
        $directory = 'payment_proofs/' . $uploadBatch->id;
        $filePath = $file->storeAs($directory, $storedFilename, 'public');

        // Try to match SI number to billing info using mapping service
        $matching = $this->mappingService->matchSINumberToBillingInfo($extractedSINumber);
        $billingInfo = $matching['billing_info'];
        $salesInvoiceNumber = $matching['sales_invoice_number'];
        $matched = $billingInfo !== null;

        // Check for duplicates
        $duplicate = null;
        if ($salesInvoiceNumber) {
            $duplicate = $this->mappingService->findDuplicatePaymentProof(
                $salesInvoiceNumber,
                $originalFilename
            );
        }

        // Determine mapping status
        $mappingStatus = 'pending';
        $mappingErrorMessage = null;

        if ($duplicate) {
            $mappingStatus = 'duplicate';
            $mappingErrorMessage = "Duplicate file: Already exists for SI {$salesInvoiceNumber}";
        } elseif ($matched) {
            $mappingStatus = 'matched';
        } elseif ($extractedSINumber) {
            $mappingStatus = 'unmatched';
            $matchingConfidence = $matching['confidence'] ?? 'unknown';
            $mappingErrorMessage = "SI number '{$extractedSINumber}' not found in billing info. Match confidence: {$matchingConfidence}";
        } else {
            $mappingStatus = 'error';
            $mappingErrorMessage = 'Could not extract SI number from filename';
        }

        // Build extraction notes
        $extractionNotes = sprintf(
            "SI Extraction: %s (confidence: %s), Match: %s (confidence: %s)",
            $extraction['method'],
            $extraction['confidence'],
            $matching['match_type'],
            $matching['confidence']
        );

        if ($extractedPaymentAmount) {
            $currencyDisplay = $extractedPaymentCurrency ? " ({$extractedPaymentCurrency})" : '';
            $extractionNotes .= sprintf(
                " | Amount Extraction: %s (confidence: %s, amount: %s%s)",
                $amountExtraction['method'],
                $amountExtraction['confidence'],
                number_format($extractedPaymentAmount, 2),
                $currencyDisplay
            );
        }

        if ($extractedPaymentDate) {
            $extractionNotes .= sprintf(
                " | Date Extraction: %s (confidence: %s, date: %s)",
                $dateExtraction['method'],
                $dateExtraction['confidence'],
                $extractedPaymentDate
            );
        }

        // Create payment proof record
        $paymentProof = PaymentProof::create([
            'payment_proof_upload_id' => $uploadBatch->id,
            'sales_invoice_number' => $salesInvoiceNumber,
            'billing_info_raw_data_id' => $billingInfo?->id,
            'original_filename' => $originalFilename,
            'stored_filename' => $storedFilename,
            'file_path' => $filePath,
            'file_size' => $fileSize,
            'file_type' => $mimeType,
            'file_extension' => $extension,
            'extracted_si_number' => $extractedSINumber,
            'payment_amount' => $extractedPaymentAmount, // Set payment amount if extracted from filename
            'payment_currency' => $extractedPaymentAmount ? $extractedPaymentCurrency : null, // Set payment currency if amount is extracted
            'payment_date' => $extractedPaymentDate ? Carbon::parse($extractedPaymentDate) : null, // Set payment date if extracted from filename
            'mapping_status' => $mappingStatus,
            'mapping_error_message' => $mappingErrorMessage,
            'extraction_notes' => $extractionNotes,
            'uploaded_by' => auth()->id(),
            'processed_at' => now(),
        ]);

        return [
            'success' => true,
            'matched' => $matched && !$duplicate,
            'duplicate' => $duplicate !== null,
            'si_number' => $salesInvoiceNumber ?? $extractedSINumber,
            'extraction_confidence' => $extraction['confidence'],
            'match_confidence' => $matching['confidence'],
            'message' => $duplicate 
                ? 'Duplicate file detected' 
                : ($matched 
                    ? "File matched to SI number ({$matching['match_type']})" 
                    : ($extractedSINumber 
                        ? "SI number extracted but not found (confidence: {$matching['confidence']})" 
                        : 'Could not extract SI number from filename')),
        ];
    }

    /**
     * Manually map a payment proof to a billing info record
     */
    public function manualMap(Request $request, $id)
    {
        $validated = $request->validate([
            'billing_info_raw_data_id' => 'required|exists:tbl_billing_info_raw_data,id',
        ]);

        $paymentProof = PaymentProof::findOrFail($id);
        
        $success = $this->mappingService->manuallyMapPaymentProof(
            $paymentProof,
            $validated['billing_info_raw_data_id']
        );

        if ($success) {
            // Recalculate payment status for this SI
            $paymentProof->refresh();
            if ($paymentProof->sales_invoice_number) {
                try {
                    $this->calculationService->calculatePaymentStatus($paymentProof->sales_invoice_number);
                } catch (\Throwable $e) {
                    \Log::error('Error recalculating payment status after manual mapping: ' . $e->getMessage(), [
                        'payment_proof_id' => $paymentProof->id,
                        'si_number' => $paymentProof->sales_invoice_number,
                    ]);
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Payment proof mapped successfully',
                'data' => $paymentProof->fresh()->load('billingInfo'),
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Failed to map payment proof',
        ], 400);
    }

    /**
     * Get potential matches for an unmatched payment proof
     */
    public function getPotentialMatches($id)
    {
        $paymentProof = PaymentProof::findOrFail($id);
        $matches = $this->mappingService->getPotentialMatches($paymentProof, 20);

        return response()->json([
            'success' => true,
            'data' => $matches,
        ]);
    }

    /**
     * Batch rematch unmatched payment proofs
     */
    public function batchRematch($id)
    {
        $uploadBatch = PaymentProofUpload::findOrFail($id);
        
        $result = $this->mappingService->batchRematch($uploadBatch->id);

        // Recalculate payment statuses for rematched SIs
        if ($result['matched'] > 0) {
            try {
                $this->calculationService->recalculatePaymentStatusesForBatch($uploadBatch->id);
            } catch (\Throwable $e) {
                \Log::error('Error recalculating payment statuses after batch rematch: ' . $e->getMessage(), [
                    'upload_batch_id' => $uploadBatch->id,
                ]);
            }
        }

        // Update batch statistics
        $uploadBatch->refresh();
        $uploadBatch->update([
            'matched_files' => PaymentProof::where('payment_proof_upload_id', $uploadBatch->id)
                ->where('mapping_status', 'matched')
                ->count(),
            'unmatched_files' => PaymentProof::where('payment_proof_upload_id', $uploadBatch->id)
                ->whereIn('mapping_status', ['unmatched', 'error'])
                ->count(),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Rematched {$result['matched']} payment proofs",
            'data' => $result,
        ]);
    }

    /**
     * Recalculate payment status for all SIs
     */
    public function recalculateAllPaymentStatuses()
    {
        $result = $this->calculationService->recalculateAllPaymentStatuses();

        return response()->json([
            'success' => true,
            'message' => "Recalculated payment statuses for {$result['updated']} SIs",
            'data' => $result,
        ]);
    }

    /**
     * Recalculate payment status for a specific SI
     */
    public function recalculatePaymentStatus($siNumber)
    {
        try {
            $status = $this->calculationService->calculatePaymentStatus($siNumber);

            return response()->json([
                'success' => true,
                'message' => 'Payment status recalculated successfully',
                'data' => $status,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to recalculate payment status: ' . $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Get customer payment summary
     */
    public function getCustomerPaymentSummary($customerCode)
    {
        $summary = $this->calculationService->getCustomerPaymentSummary($customerCode);

        return response()->json([
            'success' => true,
            'data' => $summary,
        ]);
    }

    /**
     * Get overdue invoices
     */
    public function getOverdueInvoices(Request $request)
    {
        $daysOverdue = $request->input('days_overdue');

        $invoices = $this->calculationService->getOverdueInvoices($daysOverdue);

        return response()->json([
            'success' => true,
            'data' => $invoices,
        ]);
    }

    /**
     * Get delinquent invoices
     */
    public function getDelinquentInvoices()
    {
        $invoices = $this->calculationService->getDelinquentInvoices();

        return response()->json([
            'success' => true,
            'data' => $invoices,
        ]);
    }

    /**
     * Get payment frequency statistics
     */
    public function getPaymentFrequencyStats(Request $request)
    {
        $customerCode = $request->input('customer_code');
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');

        $stats = $this->calculationService->getPaymentFrequencyStats($customerCode, $dateFrom, $dateTo);

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Get all payment statuses (Payment vs SI report)
     */
    public function getAllPaymentStatuses(Request $request)
    {
        $query = \App\Models\SIPaymentStatus::query();

        // Apply filters
        if ($request->has('customer_code')) {
            $query->where('customer_code', $request->input('customer_code'));
        }

        if ($request->has('payment_status')) {
            $query->where('payment_status', $request->input('payment_status'));
        }

        if ($request->has('is_late')) {
            $query->where('is_late', $request->boolean('is_late'));
        }

        if ($request->has('is_delinquent')) {
            $query->where('is_delinquent', $request->boolean('is_delinquent'));
        }

        // Search
        if ($request->has('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('sales_invoice_number', 'LIKE', "%{$search}%")
                  ->orWhere('customer_code', 'LIKE', "%{$search}%")
                  ->orWhere('customer_name', 'LIKE', "%{$search}%");
            });
        }

        $statuses = $query->orderBy('due_date', 'desc')
            ->orderBy('days_overdue', 'desc')
            ->paginate($request->input('per_page', 50));

        return response()->json([
            'success' => true,
            'data' => $statuses->items(),
            'pagination' => [
                'current_page' => $statuses->currentPage(),
                'last_page' => $statuses->lastPage(),
                'per_page' => $statuses->perPage(),
                'total' => $statuses->total(),
            ],
        ]);
    }

    /**
     * Get upload status (for polling/checking progress)
     */
    public function getStatus($id)
    {
        $upload = PaymentProofUpload::findOrFail($id);

        return response()->json([
            'id' => $upload->id,
            'status' => $upload->upload_status,
            'total_files' => $upload->total_files,
            'processed_files' => $upload->processed_files,
            'successful_files' => $upload->successful_files,
            'failed_files' => $upload->failed_files,
            'matched_files' => $upload->matched_files,
            'unmatched_files' => $upload->unmatched_files,
            'progress_percentage' => $upload->total_files > 0 
                ? round(($upload->processed_files / $upload->total_files) * 100, 2) 
                : 0,
        ]);
    }

    /**
     * Download a payment proof file
     */
    public function download($id)
    {
        $paymentProof = PaymentProof::findOrFail($id);

        if (!Storage::disk('public')->exists($paymentProof->file_path)) {
            abort(404, 'File not found');
        }

        return Storage::disk('public')->download(
            $paymentProof->file_path,
            $paymentProof->original_filename
        );
    }

    /**
     * View a payment proof file (inline)
     */
    public function view($id)
    {
        $paymentProof = PaymentProof::findOrFail($id);

        if (!Storage::disk('public')->exists($paymentProof->file_path)) {
            abort(404, 'File not found');
        }

        $file = Storage::disk('public')->get($paymentProof->file_path);
        $mimeType = $paymentProof->file_type ?? Storage::disk('public')->mimeType($paymentProof->file_path);

        return response($file, 200)
            ->header('Content-Type', $mimeType)
            ->header('Content-Disposition', 'inline; filename="' . $paymentProof->original_filename . '"');
    }
}
