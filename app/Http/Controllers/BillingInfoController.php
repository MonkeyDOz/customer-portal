<?php

namespace App\Http\Controllers;

use App\Models\BillingInfoUpload;
use App\Models\BillingInfoRawData;
use App\Models\StatementOfAccount;
use App\Models\StatementOfAccountItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BillingInfoController extends Controller
{
    /**
     * Display a listing of the Billing Information
     */
    public function index()
    {
        $billingInfoUploads = BillingInfoUpload::with('rawData')
            ->orderBy('created_at', 'desc')
            ->get();
        return Inertia::render('BillingInfo/Index', [
            'billingInfoUploads' => $billingInfoUploads,
        ]);
    }

    /**
     * Upload Billing Information file and process it
     */
    public function upload(Request $request)
    {
        $validated = $request->validate([
            'file' => 'required|file|mimes:csv,xlsx,xls|max:10240',
            'company_id' => 'nullable|integer',
        ]);

        try {
            $file = $request->file('file');
            $originalFileName = $file->getClientOriginalName();
            
            // Check if file with same name already exists
            $existingUpload = BillingInfoUpload::where('file_name', $originalFileName)->first();
            if ($existingUpload) {
                if ($request->expectsJson()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'A file with the same name has already been uploaded.',
                        'duplicate_file' => [
                            'id' => $existingUpload->id,
                            'file_name' => $existingUpload->file_name,
                            'uploaded_at' => $existingUpload->created_at,
                            'records_count' => $existingUpload->records_count,
                        ],
                    ], 409);
                }
                
                return back()->withErrors([
                    'file' => "A file with the name '{$originalFileName}' has already been uploaded on " . $existingUpload->created_at->format('Y-m-d H:i:s')
                ])->withInput();
            }
            
            $billingInfoUpload = DB::transaction(function () use ($validated, $request, $file, $originalFileName) {
                $filename = time() . '_' . $originalFileName;
                $path = $file->storeAs('billing_info_uploads', $filename, 'public');

                // Create upload record
                $billingInfoUpload = BillingInfoUpload::create([
                    'file_name' => $originalFileName,
                    'file_path' => $path,
                    'customer_code' => null,
                    'company_id' => $validated['company_id'] ?? null,
                    'uploaded_by' => auth()->id(),
                    'upload_status' => 'pending',
                ]);

                // Process the file and extract data
                $this->processBillingInfoFile($billingInfoUpload, storage_path('app/public/' . $path));

                return $billingInfoUpload->load('rawData');
            });

            // Prepare response messages
            $successMessage = 'Billing Information uploaded and processed successfully';
            $flashData = ['success' => $successMessage];
            
            if ($billingInfoUpload->warning_message) {
                $flashData['warning'] = $billingInfoUpload->warning_message;
            }
            
            // If the request explicitly expects JSON (non-Inertia), return JSON
            if ($request->expectsJson()) {
                $response = [
                    'success' => true,
                    'message' => $successMessage,
                    'data' => $billingInfoUpload,
                ];
                
                if ($billingInfoUpload->warning_message) {
                    $response['warning'] = $billingInfoUpload->warning_message;
                }
                
                return response()->json($response, 200);
            }

            // Inertia form submissions should redirect
            return redirect()
                ->route('billing-info.show', $billingInfoUpload->id)
                ->with($flashData);
        } catch (\Throwable $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to upload Billing Information: ' . $e->getMessage(),
                ], 500);
            }

            return back()->withErrors(['file' => 'Failed to upload Billing Information: ' . $e->getMessage()])->withInput();
        }
    }

    /**
     * Process the Billing Information file and extract sales invoice data
     */
    private function processBillingInfoFile($billingInfoUpload, $filePath)
    {
        $extension = pathinfo($filePath, PATHINFO_EXTENSION);

        if ($extension === 'csv') {
            $data = $this->parseCsvFile($filePath);
        } else {
            $data = $this->parseExcelFile($filePath);
        }

        // Debug: Log first few rows to understand data structure
        if (!empty($data)) {
            \Log::info('FBL5H Upload Debug - First row data:', [
                'billing_info_upload_id' => $billingInfoUpload->id,
                'first_row' => $data[0] ?? null,
                'total_rows' => count($data)
            ]);
        }

        // Insert raw data with all FBL5H fields
        // Required fields: Document Number, Reference, Customer, Document Type, Posting Date
        $insertedCount = 0;
        $skippedCount = 0;
        $duplicateCount = 0;
        $validationErrors = [];

        foreach ($data as $index => $row) {
            // Validate required fields
            $documentNumber = trim($row['document_number'] ?? '');
            $reference = trim($row['reference'] ?? '');
            $customerCode = trim($row['customer_code'] ?? '');
            $documentType = trim($row['document_type'] ?? '');
            $postingDate = $row['posting_date'] ?? null;

            // Debug: Log validation failures for first few rows
            if ($index < 5) {
                \Log::info('FBL5H Row Validation Debug:', [
                    'row_index' => $index,
                    'document_number' => $documentNumber,
                    'reference' => $reference,
                    'customer_code' => $customerCode,
                    'document_type' => $documentType,
                    'posting_date' => $postingDate,
                    'raw_row' => $row
                ]);
            }

            // Skip record if any required field is missing or empty
            if (empty($documentNumber) || empty($reference) || empty($customerCode) || empty($documentType) || empty($postingDate)) {
                $skippedCount++;

                // Collect validation errors for debugging
                $missingFields = [];
                if (empty($documentNumber)) $missingFields[] = 'document_number';
                if (empty($reference)) $missingFields[] = 'reference';
                if (empty($customerCode)) $missingFields[] = 'customer_code';
                if (empty($documentType)) $missingFields[] = 'document_type';
                if (empty($postingDate)) $missingFields[] = 'posting_date';

                $validationErrors[] = "Row " . ($index + 1) . ": Missing " . implode(', ', $missingFields);
                continue;
            }
            
            // Check if record already exists based ONLY on document_number
            // This enforces that document_number cannot be duplicated in the raw data table
            $existingRecord = BillingInfoRawData::where('document_number', $documentNumber)->first();
            
            // Skip if record already exists
            if ($existingRecord) {
                $duplicateCount++;
                continue;
            }
            
            BillingInfoRawData::create([
                'billing_info_upload_id' => $billingInfoUpload->id,
                'document_number' => $documentNumber,
                'company_code' => $row['company_code'] ?? null,
                'reference' => $reference,
                'customer_code' => $customerCode,
                'customer_name' => $row['customer_name'] ?? null,
                'document_type' => $documentType,
                'special_gl_ind' => $row['special_gl_ind'] ?? null,
                'document_date' => $row['document_date'] ?? null,
                'posting_date' => $postingDate,
                'document_header_text' => $row['document_header_text'] ?? null,
                'text' => $row['text'] ?? null,
                'business_place' => $row['business_place'] ?? null,
                'fiscal_year' => $row['fiscal_year'] ?? null,
                'posting_period' => $row['posting_period'] ?? null,
                'currency' => $row['currency'] ?? 'PHP',
                'amount' => $row['amount'] ?? 0,
                'profit_center' => $row['profit_center'] ?? null,
                // Legacy fields (for backward compatibility)
                'sales_invoice_number' => $row['sales_invoice_number'] ?? $documentNumber,
                'due_date' => $row['due_date'] ?? null,
                'po_number' => $row['po_number'] ?? null,
                'remarks' => $row['remarks'] ?? null,
                'raw_data' => json_encode($row['raw'] ?? $row),
            ]);
            
            $insertedCount++;
        }

        // Update upload status
        $updateData = [
            'upload_status' => 'completed',
            'records_count' => $insertedCount,
        ];

        $messages = [];
        $warnings = [];

        // Log detailed validation errors
        if (!empty($validationErrors)) {
            \Log::warning('FBL5H Upload Validation Errors:', [
                'billing_info_upload_id' => $billingInfoUpload->id,
                'total_rows' => count($data),
                'skipped_count' => $skippedCount,
                'validation_errors' => array_slice($validationErrors, 0, 10) // Log first 10 errors
            ]);
        }

        if ($insertedCount > 0) {
            $messages[] = "Inserted {$insertedCount} records";
        }
        if ($skippedCount > 0) {
            $messages[] = "Skipped {$skippedCount} records due to missing required fields (Document Number, Reference, Customer, Document Type, or Posting Date)";
        }
        if ($duplicateCount > 0) {
            $warnings[] = "⚠️ WARNING: Skipped {$duplicateCount} duplicate record(s) that already exist in the database";
            $messages[] = "Skipped {$duplicateCount} duplicate records (already exist in database)";
        }
        
        if (!empty($messages)) {
            $updateData['error_message'] = implode('. ', $messages) . '.';
        }
        
        if (!empty($warnings)) {
            $updateData['warning_message'] = implode('. ', $warnings) . '.';
        }
        
        $billingInfoUpload->update($updateData);

        // Auto-generate SOAs for each customer after successful file processing
        if ($insertedCount > 0) {
            $this->generateSOAsForUpload($billingInfoUpload);
        }
    }

    /**
     * Generate Statement of Accounts for each customer in the uploaded billing info
     */
    private function generateSOAsForUpload($billingInfoUpload)
    {
        try {
            // Get all unique customers from the uploaded data
            $customers = BillingInfoRawData::where('billing_info_upload_id', $billingInfoUpload->id)
                ->whereNotNull('customer_code')
                ->select('customer_code', DB::raw('MAX(customer_name) as customer_name'))
                ->groupBy('customer_code')
                ->get();

            $generatedCount = 0;

            foreach ($customers as $customer) {
                // Get all invoices for this customer from this upload
                $invoices = BillingInfoRawData::where('billing_info_upload_id', $billingInfoUpload->id)
                    ->where('customer_code', $customer->customer_code)
                    ->whereNotNull('document_date')
                    ->orderBy('document_date')
                    ->get();

                if ($invoices->isEmpty()) {
                    continue;
                }

                // Determine date range from invoices
                $dateFrom = $invoices->min('document_date');
                $dateTo = $invoices->max('document_date');

                // Check if SOA already exists for this customer and date range from this upload
                $existingSOA = StatementOfAccount::where('billing_info_upload_id', $billingInfoUpload->id)
                    ->where('customer_code', $customer->customer_code)
                    ->where('date_from', $dateFrom)
                    ->where('date_to', $dateTo)
                    ->first();

                if ($existingSOA) {
                    continue; // Skip if already generated
                }

                // Create SOA
                $soa = StatementOfAccount::create([
                    'billing_info_upload_id' => $billingInfoUpload->id,
                    'customer_code' => $customer->customer_code,
                    'customer_name' => $customer->customer_name,
                    'date_from' => $dateFrom,
                    'date_to' => $dateTo,
                    'records_count' => $invoices->count(),
                    'total_amount' => (float) $invoices->sum('amount'),
                    'currency' => $invoices->first()->currency ?? 'PHP',
                    'payment_terms' => 'NET 30',
                    'status' => 'generated',
                    'generated_by' => auth()->id(),
                ]);

                // Create SOA items
                $sequence = 1;
                foreach ($invoices as $invoice) {
                    StatementOfAccountItem::create([
                        'statement_of_account_id' => $soa->id,
                        'billing_info_raw_data_id' => $invoice->id,
                        'document_number' => $invoice->document_number,
                        'sales_invoice_number' => $invoice->sales_invoice_number ?? $invoice->document_number,
                        'document_date' => $invoice->document_date,
                        'due_date' => $invoice->due_date,
                        'po_number' => $invoice->po_number,
                        'amount' => (float) $invoice->amount,
                        'remarks' => $invoice->remarks,
                        'sequence' => $sequence++,
                    ]);
                }

                $generatedCount++;
            }

            // Update upload record with SOA generation info
            if ($generatedCount > 0) {
                $currentMessage = $billingInfoUpload->error_message ?? '';
                $soaMessage = "Generated {$generatedCount} Statement(s) of Account.";
                $billingInfoUpload->update([
                    'error_message' => $currentMessage ? "{$currentMessage} {$soaMessage}" : $soaMessage,
                ]);
            }
        } catch (\Throwable $e) {
            // Log error but don't fail the upload
            \Log::error('Failed to generate SOAs after upload: ' . $e->getMessage(), [
                'billing_info_upload_id' => $billingInfoUpload->id,
                'exception' => $e,
            ]);
        }
    }

    /**
     * Parse CSV file
     */
    private function parseCsvFile($filePath)
    {
        $data = [];
        $handle = fopen($filePath, 'r');
        if ($handle === false) {
            return $data;
        }

        $headers = fgetcsv($handle);
        if (!$headers) {
            fclose($handle);
            return $data;
        }

        while (($row = fgetcsv($handle)) !== false) {
            $rawAssoc = array_combine($headers, $row);
            if ($rawAssoc !== false) {
                $data[] = $this->mapRawRowToTarget($rawAssoc);
            }
        }

        fclose($handle);
        return $data;
    }

    /**
     * Parse Excel file
     */
    private function parseExcelFile($filePath)
    {
        $rows = [];
        try {
            // If PhpSpreadsheet is available, use it. Otherwise, return empty set.
            if (!class_exists(\PhpOffice\PhpSpreadsheet\IOFactory::class)) {
                return $rows;
            }

            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($filePath);
            $sheet = $spreadsheet->getActiveSheet();
            $highestRow = $sheet->getHighestRow();
            $highestColumn = $sheet->getHighestColumn();

            // Try to find the header row by looking for common header names
            // Check rows 1-3 for headers (common patterns: row 1 = merged headers, row 2 = actual headers)
            $headerRow = 1;
            $headers = [];
            
            // Common header keywords to identify the header row
            $headerKeywords = ['document', 'reference', 'customer', 'posting', 'company', 'fiscal'];
            
            for ($testRow = 1; $testRow <= min(3, $highestRow); $testRow++) {
                $testHeaders = [];
                $headerCells = $sheet->rangeToArray('A' . $testRow . ':' . $highestColumn . $testRow, null, true, true, true);
                if (isset($headerCells[$testRow])) {
                    $hasKeywords = false;
                    foreach ($headerCells[$testRow] as $col => $value) {
                        $headerValue = trim((string) $value);
                        $testHeaders[] = $headerValue;
                        // Check if this row contains header keywords
                        $normalized = strtolower(preg_replace('/[^a-z0-9]+/i', '', $headerValue));
                        foreach ($headerKeywords as $keyword) {
                            if (strpos($normalized, $keyword) !== false) {
                                $hasKeywords = true;
                                break 2;
                            }
                        }
                    }
                    if ($hasKeywords && count(array_filter($testHeaders)) > 3) {
                        $headerRow = $testRow;
                        $headers = $testHeaders;
                        break;
                    }
                }
            }
            
            // If we didn't find headers with keywords, use row 1 or 2 (whichever has more non-empty cells)
            if (empty($headers)) {
                $bestRow = 1;
                $maxNonEmpty = 0;
                for ($testRow = 1; $testRow <= min(3, $highestRow); $testRow++) {
                    $headerCells = $sheet->rangeToArray('A' . $testRow . ':' . $highestColumn . $testRow, null, true, true, true);
                    if (isset($headerCells[$testRow])) {
                        $nonEmptyCount = 0;
                        foreach ($headerCells[$testRow] as $col => $value) {
                            if (trim((string) $value) !== '') {
                                $nonEmptyCount++;
                            }
                        }
                        if ($nonEmptyCount > $maxNonEmpty) {
                            $maxNonEmpty = $nonEmptyCount;
                            $bestRow = $testRow;
                        }
                    }
                }
                $headerRow = $bestRow;
                $headerCells = $sheet->rangeToArray('A' . $headerRow . ':' . $highestColumn . $headerRow, null, true, true, true);
                if (isset($headerCells[$headerRow])) {
                    foreach ($headerCells[$headerRow] as $col => $value) {
                        $headers[] = (string) $value;
                    }
                }
            }

            // Data rows start after header row
            for ($row = $headerRow + 1; $row <= $highestRow; $row++) {
                $rowArray = $sheet->rangeToArray('A' . $row . ':' . $highestColumn . $row, null, true, true, true)[$row] ?? [];
                if (!$rowArray) continue;
                
                // Skip if all cells are empty
                $hasData = false;
                foreach ($rowArray as $cellValue) {
                    if (trim((string) $cellValue) !== '') {
                        $hasData = true;
                        break;
                    }
                }
                if (!$hasData) continue;

                $rawAssoc = [];
                $idx = 0;
                foreach ($rowArray as $col => $cellValue) {
                    $header = $headers[$idx] ?? null;
                    if ($header !== null && trim($header) !== '') {
                        $rawAssoc[$header] = $cellValue;
                    }
                    $idx++;
                }

                if (!empty($rawAssoc)) {
                    $rows[] = $this->mapRawRowToTarget($rawAssoc);
                }
            }

            return $rows;
        } catch (\Throwable $e) {
            // Fail soft; return whatever we have
            return $rows;
        }
    }

    /**
     * Map a raw header=>value row into target schema keys using aliases
     */
    private function mapRawRowToTarget(array $raw): array
    {
        // Normalize header keys (lowercase, alnum only)
        $normalized = [];
        foreach ($raw as $key => $value) {
            $norm = strtolower(preg_replace('/[^a-z0-9]+/i', '', (string) $key));
            $normalized[$norm] = $value;
        }

        // Header alias -> target field (FBL5H mapping)
        $aliases = [
            // Document Number
            'documentnumber' => 'document_number',
            'docnumber' => 'document_number',
            'accountdocument' => 'document_number',
            'salesinvoicenumber' => 'document_number', // Sometimes "Sales Invoice Number" is used as document number
            'salesinvoice' => 'document_number',
            // Company Code
            'companycode' => 'company_code',
            'company' => 'company_code',
            // Reference
            'reference' => 'reference',
            'ref' => 'reference',
            // Customer
            'customer' => 'customer_code',
            'customercode' => 'customer_code',
            'customeraccount' => 'customer_code',
            // Customer Account: Name 1
            'customeraccountname1' => 'customer_name',
            'customeraccountname' => 'customer_name',
            'customername' => 'customer_name',
            'customername1' => 'customer_name',
            // Document Type
            'documenttype' => 'document_type',
            'doctype' => 'document_type',
            // Special G/L Ind.
            'specialglind' => 'special_gl_ind',
            'specialglindicator' => 'special_gl_ind',
            'specialgl' => 'special_gl_ind',
            'glindicator' => 'special_gl_ind',
            // Document Date
            'documentdate' => 'document_date',
            'docdate' => 'document_date',
            // Posting Date
            'postingdate' => 'posting_date',
            'postdate' => 'posting_date',
            // Document Header Text
            'documentheadertext' => 'document_header_text',
            'headertext' => 'document_header_text',
            'doctext' => 'document_header_text',
            // Text
            'text' => 'text',
            // Business place
            'businessplace' => 'business_place',
            'businessplacecode' => 'business_place',
            'place' => 'business_place',
            // Fiscal Year
            'fiscalyear' => 'fiscal_year',
            'fyear' => 'fiscal_year',
            'year' => 'fiscal_year',
            // Posting period
            'postingperiod' => 'posting_period',
            'period' => 'posting_period',
            // Currency Key (Company Code Currency Key)
            'currency' => 'currency',
            'companycodecurrencykey' => 'currency',
            'currencykey' => 'currency',
            // Currency Value (Company Code Currency Value)
            'amount' => 'amount',
            'companycodecurrencyvalue' => 'amount',
            'currencyvalue' => 'amount',
            // Profit Center
            'profitcenter' => 'profit_center',
            'profitcentre' => 'profit_center',
            'pcenter' => 'profit_center',
            // Legacy fields (for backward compatibility)
            'salesinvoicenumber' => 'sales_invoice_number',
            'salesinvoice' => 'sales_invoice_number',
            'invoicenumber' => 'sales_invoice_number',
            'duedate' => 'due_date',
            'netduedate' => 'due_date',
            'ponumber' => 'po_number',
            'remarks' => 'remarks',
        ];

        // Initialize with all FBL5H fields
        $mapped = [
            'document_number' => null,
            'company_code' => null,
            'reference' => null,
            'customer_code' => null,
            'customer_name' => null,
            'document_type' => null,
            'special_gl_ind' => null,
            'document_date' => null,
            'posting_date' => null,
            'document_header_text' => null,
            'text' => null,
            'business_place' => null,
            'fiscal_year' => null,
            'posting_period' => null,
            'currency' => $normalized['currency'] ?? ($normalized['companycodecurrencykey'] ?? ($normalized['currencykey'] ?? 'PHP')),
            'amount' => 0,
            'profit_center' => null,
            // Legacy fields
            'sales_invoice_number' => null,
            'due_date' => null,
            'po_number' => null,
            'remarks' => null,
            'raw' => $raw,
        ];

        foreach ($normalized as $key => $value) {
            if (isset($aliases[$key])) {
                $target = $aliases[$key];
                $mapped[$target] = $value;
            }
        }

        // Coercions
        // Sanitize and parse amount (handles values like "2,500.00" or with currency symbols)
        if (is_string($mapped['amount'])) {
            $clean = preg_replace('/[^0-9\.\-]/', '', $mapped['amount']);
            $mapped['amount'] = is_numeric($clean) ? (float) $clean : 0;
        } else {
            $mapped['amount'] = is_numeric($mapped['amount']) ? (float) $mapped['amount'] : 0;
        }
        
        // Coerce dates
        $mapped['document_date'] = $this->coerceDate($mapped['document_date']);
        $mapped['posting_date'] = $this->coerceDate($mapped['posting_date']);
        $mapped['due_date'] = $this->coerceDate($mapped['due_date']);

        return $mapped;
    }

    private function coerceDate($value): ?string
    {
        if ($value === null || $value === '') return null;
        // Excel numeric date
        if (is_numeric($value)) {
            $unix = ((int) $value - 25569) * 86400; // Excel epoch to Unix
            return gmdate('Y-m-d', $unix);
        }
        // String date
        $ts = strtotime((string) $value);
        return $ts ? date('Y-m-d', $ts) : null;
    }

    /**
     * Print Billing Information
     */
    public function print(Request $request, $id)
    {
        $billingInfoUpload = BillingInfoUpload::with('rawData')->findOrFail($id);
        
        return view('billing-info.print', [
            'billingInfo' => $billingInfoUpload,
            'billingInfoData' => $billingInfoUpload->rawData,
        ]);
    }

    /**
     * Download Billing Information as PDF
     */
    public function download(Request $request, $id)
    {
        $billingInfoUpload = BillingInfoUpload::with('rawData')->findOrFail($id);
        
        // Return the print view for browser print-to-PDF
        // Users can use browser's print function to save as PDF
        return view('billing-info.print', [
            'billingInfo' => $billingInfoUpload,
            'billingInfoData' => $billingInfoUpload->rawData,
        ]);
    }

    /**
     * Show individual Billing Information details
     */
    public function show($id)
    {
        $billingInfoUpload = BillingInfoUpload::with('rawData')->findOrFail($id);
        $billingInfoData = \App\Models\BillingInfoRawData::where('billing_info_upload_id', $billingInfoUpload->id)
            ->orderBy('document_date')
            ->get();
        
        return Inertia::render('BillingInfo/Show', [
            'billingInfo' => $billingInfoUpload,
            'billingInfoData' => $billingInfoData,
        ]);
    }
}

