<?php

namespace App\Http\Controllers;

use App\Models\BillingInfoRawData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class StatementOfAccountController extends Controller
{
    public function index(Request $request)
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
        ]);
    }

    public function print(Request $request)
    {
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

        $soa = (object) [
            'customer_code' => $summary['customer_code'],
            'customer_name' => $summary['customer_name'],
            'records_count' => $summary['records_count'],
            'payment_terms' => $summary['payment_terms'],
            'upload_status' => 'generated',
            'customer_tin' => null,
            'customer_address' => null,
            'business_style' => null,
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
}

