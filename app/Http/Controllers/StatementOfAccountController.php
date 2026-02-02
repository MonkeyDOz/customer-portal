<?php

namespace App\Http\Controllers;

use App\Models\BillingInfoRawData;
use App\Models\CustomerAccount;
use App\Models\StatementOfAccount;
use App\Models\StatementOfAccountItem;
use App\Services\SOANotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class StatementOfAccountController extends Controller
{
    public function index(Request $request)
    {
        $filters = [
            'customer_code' => $request->input('customer_code'),
            'document_number' => $request->input('document_number'),
            'date_from' => $request->input('date_from'),
            'date_to' => $request->input('date_to'),
        ];

        $customers = BillingInfoRawData::query()
            ->select('customer_code', DB::raw('MAX(customer_name) as customer_name'))
            ->whereNotNull('customer_code')
            ->groupBy('customer_code')
            ->orderBy('customer_name')
            ->limit(500)
            ->get();

        // Get saved SOAs (exclude archived by default)
        $soasQuery = StatementOfAccount::with('items')
            ->whereNull('archived_at')
            ->orderBy('created_at', 'desc');

        if ($request->input('customer_code')) {
            $soasQuery->where('customer_code', $request->input('customer_code'));
        }

        if ($request->input('document_number')) {
            $documentNumber = $request->input('document_number');
            $soasQuery->whereHas('items', function ($query) use ($documentNumber) {
                $query->where('document_number', 'like', "%{$documentNumber}%");
            });
        }

        if ($request->input('date_from')) {
            $soasQuery->whereDate('date_from', '>=', $request->input('date_from'));
        }

        if ($request->input('date_to')) {
            $soasQuery->whereDate('date_to', '<=', $request->input('date_to'));
        }

        $savedSOAs = $soasQuery->get()->map(function ($soa) {
            return [
                'id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'customer_name' => $soa->customer_name,
                'date_from' => $soa->date_from->format('Y-m-d'),
                'date_to' => $soa->date_to->format('Y-m-d'),
                'records_count' => $soa->records_count,
                'total_amount' => (float) $soa->total_amount,
                'currency' => $soa->currency,
                'payment_terms' => $soa->payment_terms,
                'status' => $soa->status,
                'created_at' => $soa->created_at->format('Y-m-d H:i:s'),
                'billing_info_upload_id' => $soa->billing_info_upload_id,
            ];
        });

        $statement = $this->buildStatementData($filters);
        $invoices = $statement['invoices']->map(function ($invoice) {
            return [
                'id' => $invoice->id,
                'document_number' => $invoice->document_number,
                'sales_invoice_number' => $invoice->sales_invoice_number,
                'document_date' => optional($invoice->document_date)->format('Y-m-d'),
                'due_date' => optional($invoice->due_date)->format('Y-m-d'),
                'po_number' => $invoice->po_number,
                'amount' => (float) $invoice->amount,
                'remarks' => $invoice->remarks,
                'customer_code' => $invoice->customer_code,
                'customer_name' => $invoice->customer_name,
            ];
        })->values();

        return Inertia::render('StatementOfAccount/Index', [
            'customers' => $customers,
            'filters' => $filters,
            'invoices' => $invoices,
            'summary' => $statement['summary'],
            'savedSOAs' => $savedSOAs,
        ]);
    }

    public function show($id)
    {
        $soa = StatementOfAccount::with('items')->findOrFail($id);
        
        $invoices = $soa->items->map(function ($item) {
            return [
                'id' => $item->id,
                'document_number' => $item->document_number,
                'sales_invoice_number' => $item->sales_invoice_number,
                'document_date' => optional($item->document_date)->format('Y-m-d'),
                'due_date' => optional($item->due_date)->format('Y-m-d'),
                'po_number' => $item->po_number,
                'amount' => (float) $item->amount,
                'remarks' => $item->remarks,
            ];
        });

        $summary = [
            'customer_code' => $soa->customer_code,
            'customer_name' => $soa->customer_name,
            'records_count' => $soa->records_count,
            'total_amount' => (float) $soa->total_amount,
            'date_from' => $soa->date_from->format('Y-m-d'),
            'date_to' => $soa->date_to->format('Y-m-d'),
            'payment_terms' => $soa->payment_terms,
        ];

        return Inertia::render('StatementOfAccount/Show', [
            'soa' => $soa,
            'invoices' => $invoices,
            'summary' => $summary,
        ]);
    }

    public function print(Request $request, $id = null)
    {
        // If ID is provided, use saved SOA
        if ($id) {
            $soa = StatementOfAccount::with('items')->findOrFail($id);
            
            // Get company_code from billing_info_raw_data via items
            // Load the relationship to avoid N+1 queries
            $soa->load('items.billingInfoRawData');
            
            $companyCode = null;
            if ($soa->items->isNotEmpty()) {
                $firstItem = $soa->items->first();
                if ($firstItem->billingInfoRawData) {
                    $companyCode = $firstItem->billingInfoRawData->company_code ?? null;
                } elseif ($firstItem->billing_info_raw_data_id) {
                    // Fallback: direct query if relationship not loaded
                    $billingInfoRawData = BillingInfoRawData::find($firstItem->billing_info_raw_data_id);
                    $companyCode = $billingInfoRawData->company_code ?? null;
                }
            }
            
            // Get customer account info by trying multiple matching strategies
            $customerAccount = null;
            
            // Strategy 1: Match company_code with bp_code
            if ($companyCode) {
                $customerAccount = CustomerAccount::where('bp_code', $companyCode)->first();
            }
            
            // Strategy 2: If not found, try matching customer_code with bp_code
            if (!$customerAccount && $soa->customer_code) {
                $customerAccount = CustomerAccount::where('bp_code', $soa->customer_code)->first();
            }
            
            // Strategy 3: If still not found, try matching customer_code with reference_number
            if (!$customerAccount && $soa->customer_code) {
                $customerAccount = CustomerAccount::where('reference_number', $soa->customer_code)->first();
            }
            
            // Debug logging
            Log::info('SOA Print - Customer Account Lookup', [
                'soa_id' => $id,
                'soa_customer_code' => $soa->customer_code,
                'company_code' => $companyCode,
                'customer_account_found' => $customerAccount ? true : false,
                'customer_account_id' => $customerAccount?->id,
                'customer_account_bp_code' => $customerAccount?->bp_code,
                'tin' => $customerAccount?->tin,
                'address' => $customerAccount?->address,
                'business_style' => $customerAccount?->business_style,
            ]);
            
            $soaObject = (object) [
                'customer_code' => $soa->customer_code,
                'customer_name' => $soa->customer_name,
                'records_count' => $soa->records_count,
                'payment_terms' => $soa->payment_terms,
                'upload_status' => $soa->status,
                'customer_tin' => $customerAccount?->tin ?? null,
                'customer_address' => $customerAccount?->address ?? null,
                'business_style' => $customerAccount?->business_style ?? null,
                'total_amount' => (float) $soa->total_amount,
            ];

            $invoices = $soa->items->map(function ($item) {
                return (object) [
                    'document_number' => $item->document_number,
                    'sales_invoice_number' => $item->sales_invoice_number,
                    'document_date' => $item->document_date,
                    'due_date' => $item->due_date,
                    'po_number' => $item->po_number,
                    'amount' => (float) $item->amount,
                    'remarks' => $item->remarks,
                ];
            });

            $autoPrint = filter_var($request->input('auto_print', '1'), FILTER_VALIDATE_BOOLEAN);
            $logoDataUrl = $this->getLogoDataUrl();

            return view('billingInfo.print', [
                'soa' => $soaObject,
                'invoices' => $invoices,
                'period' => [
                    'from' => $soa->date_from->format('Y-m-d'),
                    'to' => $soa->date_to->format('Y-m-d'),
                ],
                'autoPrint' => $autoPrint,
                'logoDataUrl' => $logoDataUrl,
            ]);
        }

        // Otherwise, use filters (existing behavior)
        $filters = $request->validate([
            'customer_code' => 'required|string',
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
        ]);

        $statement = $this->buildStatementData($filters);

        if (!$statement['summary']) {
            abort(404, 'No Statement of Account data found for the provided filters.');
        }

        $summary = $statement['summary'];

        // Get company_code from billing_info_raw_data
        $companyCode = null;
        if ($statement['invoices']->isNotEmpty()) {
            $firstInvoice = $statement['invoices']->first();
            $companyCode = $firstInvoice->company_code ?? null;
        }
        
        // Get customer account info by trying multiple matching strategies
        $customerAccount = null;
        
        // Strategy 1: Match company_code with bp_code
        if ($companyCode) {
            $customerAccount = CustomerAccount::where('bp_code', $companyCode)->first();
        }
        
        // Strategy 2: If not found, try matching customer_code with bp_code
        if (!$customerAccount && $summary['customer_code']) {
            $customerAccount = CustomerAccount::where('bp_code', $summary['customer_code'])->first();
        }
        
        // Strategy 3: If still not found, try matching customer_code with reference_number
        if (!$customerAccount && $summary['customer_code']) {
            $customerAccount = CustomerAccount::where('reference_number', $summary['customer_code'])->first();
        }
        
        // Debug logging
        Log::info('SOA Print - Customer Account Lookup (Filters)', [
            'customer_code' => $summary['customer_code'],
            'company_code' => $companyCode,
            'customer_account_found' => $customerAccount ? true : false,
            'customer_account_id' => $customerAccount?->id,
            'customer_account_bp_code' => $customerAccount?->bp_code,
            'tin' => $customerAccount?->tin,
            'address' => $customerAccount?->address,
            'business_style' => $customerAccount?->business_style,
        ]);

        $soa = (object) [
            'customer_code' => $summary['customer_code'],
            'customer_name' => $summary['customer_name'],
            'records_count' => $summary['records_count'],
            'payment_terms' => $summary['payment_terms'],
            'upload_status' => 'generated',
            'customer_tin' => $customerAccount?->tin ?? null,
            'customer_address' => $customerAccount?->address ?? null,
            'business_style' => $customerAccount?->business_style ?? null,
            'total_amount' => $summary['total_amount'],
        ];

        $autoPrint = filter_var($request->input('auto_print', '1'), FILTER_VALIDATE_BOOLEAN);
        $logoDataUrl = $this->getLogoDataUrl();

        return view('billingInfo.print', [
            'soa' => $soa,
            'invoices' => $statement['invoices'],
            'period' => [
                'from' => $summary['date_from'],
                'to' => $summary['date_to'],
            ],
            'autoPrint' => $autoPrint,
            'logoDataUrl' => $logoDataUrl,
        ]);
    }

    /**
     * @param  array{customer_code:?string,date_from:?string,date_to:?string}  $filters
     * @return array{invoices:\Illuminate\Support\Collection,summary:?array}
     */
    private function buildStatementData(array $filters): array
    {
        $invoices = collect();
        $summary = null;

        $hasRequiredFilters = filled($filters['customer_code'])
            && filled($filters['date_from'])
            && filled($filters['date_to']);

        if ($hasRequiredFilters) {
            $invoices = BillingInfoRawData::query()
                ->select([
                    'id',
                    'document_number',
                    'sales_invoice_number',
                    'company_code',
                    'customer_code',
                    'customer_name',
                    'document_date',
                    'due_date',
                    'po_number',
                    'amount',
                    'remarks',
                ])
                ->where('customer_code', $filters['customer_code'])
                ->whereDate('document_date', '>=', $filters['date_from'])
                ->whereDate('document_date', '<=', $filters['date_to'])
                ->orderBy('document_date')
                ->orderBy('document_number')
                ->get();

            if ($invoices->isNotEmpty()) {
                $summary = [
                    'customer_code' => $invoices->first()->customer_code,
                    'customer_name' => $invoices->first()->customer_name,
                    'records_count' => $invoices->count(),
                    'total_amount' => (float) $invoices->sum('amount'),
                    'date_from' => $filters['date_from'],
                    'date_to' => $filters['date_to'],
                    'payment_terms' => 'NET 30',
                ];
            }
        }

        return [
            'invoices' => $invoices,
            'summary' => $summary,
        ];
    }

    private function getLogoDataUrl(): ?string
    {
        $logoPath = 'logo/TLCI.jpg';

        if (!Storage::disk('public')->exists($logoPath)) {
            return null;
        }

        try {
            $contents = Storage::disk('public')->get($logoPath);
            $mimeType = Storage::disk('public')->mimeType($logoPath) ?? 'image/jpeg';
            return 'data:' . $mimeType . ';base64,' . base64_encode($contents);
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * Archive a Statement of Account (only if status is 'paid')
     */
    public function archive($id)
    {
        $soa = StatementOfAccount::findOrFail($id);

        // Only allow archiving if status is 'paid'
        if ($soa->status !== 'paid') {
            return back()->withErrors(['status' => 'Only paid Statements of Account can be archived.']);
        }

        // Check if already archived
        if ($soa->archived_at) {
            return back()->withErrors(['status' => 'This Statement of Account is already archived.']);
        }

        $soa->update([
            'archived_at' => now(),
        ]);

        return back()->with('success', 'Statement of Account has been archived successfully.');
    }

    /**
     * Mark a Statement of Account as paid
     */
    public function markAsPaid($id)
    {
        $soa = StatementOfAccount::findOrFail($id);

        // Check if already paid
        if ($soa->status === 'paid') {
            return back()->withErrors(['status' => 'This Statement of Account is already marked as paid.']);
        }

        $soa->update([
            'status' => 'paid',
        ]);

        return back()->with('success', 'Statement of Account has been marked as paid.');
    }

    /**
     * Send selected Statements of Account (mark as sent and send email notifications)
     */
    public function send(Request $request)
    {
        $validated = $request->validate([
            'soa_ids' => 'required|array',
            'soa_ids.*' => 'required|integer|exists:tbl_statement_of_account,id',
            'send_email' => 'nullable|boolean',
            'recipient_emails' => 'nullable|array',
            'recipient_emails.*' => 'nullable|email',
        ]);

        $soaIds = $validated['soa_ids'];
        $sendEmail = $validated['send_email'] ?? true;
        $recipientEmails = $validated['recipient_emails'] ?? [];
        
        $count = 0;
        $emailResults = [];
        $notificationService = new SOANotificationService();

        foreach ($soaIds as $index => $soaId) {
            $soa = StatementOfAccount::find($soaId);
            
            if (!$soa) {
                continue;
            }
            
            // Only update if status is not already 'paid'
            if (in_array($soa->status, ['generated', 'pending', 'sent'])) {
                $soa->update([
                    'status' => 'sent',
                ]);
                $count++;

                // Send email notification if requested
                if ($sendEmail) {
                    $recipientEmail = $recipientEmails[$soaId] ?? $recipientEmails[$index] ?? null;
                    
                    Log::info("Attempting to send SOA notification", [
                        'soa_id' => $soaId,
                        'customer_code' => $soa->customer_code,
                        'customer_name' => $soa->customer_name,
                        'recipient_email_provided' => !is_null($recipientEmail),
                        'sent_by' => auth()->id(),
                    ]);
                    
                    $result = $notificationService->sendSOANotification($soa, $recipientEmail, auth()->id());
                    
                    Log::info("SOA notification result", [
                        'soa_id' => $soaId,
                        'success' => $result['success'],
                        'message' => $result['message'],
                    ]);
                    
                    $emailResults[] = [
                        'customer_name' => $soa->customer_name,
                        'customer_code' => $soa->customer_code,
                        'success' => $result['success'],
                        'message' => $result['message'],
                    ];
                } else {
                    Log::info("Email sending skipped for SOA", [
                        'soa_id' => $soaId,
                        'customer_code' => $soa->customer_code,
                        'send_email' => $sendEmail,
                    ]);
                }
            }
        }

        if ($count === 0) {
            return back()->withErrors(['status' => 'No Statements of Account were updated. They may already be paid.']);
        }

        // Build success message
        $message = $count === 1 
            ? 'Statement of Account has been marked as sent.'
            : "{$count} Statements of Account have been marked as sent.";

        // Add email results to message
        if ($sendEmail && !empty($emailResults)) {
            $emailSuccessCount = count(array_filter($emailResults, fn($r) => $r['success']));
            $emailFailedCount = count($emailResults) - $emailSuccessCount;
            
            if ($emailSuccessCount > 0) {
                $message .= " {$emailSuccessCount} email notification(s) sent successfully.";
            }
            if ($emailFailedCount > 0) {
                $message .= " {$emailFailedCount} email notification(s) failed. Please check the logs for details.";
            }
        }

        return back()->with('success', $message)->with('email_results', $emailResults);
    }

    /**
     * Display archived Statements of Account
     */
    public function archived(Request $request)
    {
        $filters = [
            'customer_code' => $request->input('customer_code'),
            'date_from' => $request->input('date_from'),
            'date_to' => $request->input('date_to'),
        ];

        $customers = BillingInfoRawData::query()
            ->select('customer_code', DB::raw('MAX(customer_name) as customer_name'))
            ->whereNotNull('customer_code')
            ->groupBy('customer_code')
            ->orderBy('customer_name')
            ->limit(500)
            ->get();

        // Get archived SOAs
        $soasQuery = StatementOfAccount::with('items')
            ->whereNotNull('archived_at')
            ->orderBy('archived_at', 'desc');

        if ($request->input('customer_code')) {
            $soasQuery->where('customer_code', $request->input('customer_code'));
        }

        if ($request->input('date_from')) {
            $soasQuery->whereDate('date_from', '>=', $request->input('date_from'));
        }

        if ($request->input('date_to')) {
            $soasQuery->whereDate('date_to', '<=', $request->input('date_to'));
        }

        $archivedSOAs = $soasQuery->get()->map(function ($soa) {
            return [
                'id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'customer_name' => $soa->customer_name,
                'date_from' => $soa->date_from->format('Y-m-d'),
                'date_to' => $soa->date_to->format('Y-m-d'),
                'records_count' => $soa->records_count,
                'total_amount' => (float) $soa->total_amount,
                'currency' => $soa->currency,
                'payment_terms' => $soa->payment_terms,
                'status' => $soa->status,
                'created_at' => $soa->created_at->format('Y-m-d H:i:s'),
                'archived_at' => $soa->archived_at->format('Y-m-d H:i:s'),
                'billing_info_upload_id' => $soa->billing_info_upload_id,
            ];
        });

        return Inertia::render('StatementOfAccount/Archived', [
            'customers' => $customers,
            'filters' => $filters,
            'archivedSOAs' => $archivedSOAs,
        ]);
    }
}

