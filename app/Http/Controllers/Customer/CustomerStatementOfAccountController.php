<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\StatementOfAccount;
use App\Models\CustomerAccount;
use App\Services\CustomerOTPService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CustomerStatementOfAccountController extends Controller
{
    /**
     * Display a listing of SOAs for the authenticated customer
     */
    public function index(Request $request)
    {
        $customer = Auth::guard('customer')->user();
        
        if (!$customer) {
            abort(403, 'Unauthorized');
        }

        // Get customer codes that match this customer account
        $customerCodes = [];
        
        // Try matching by bp_code
        if ($customer->bp_code) {
            $customerCodes[] = $customer->bp_code;
        }
        
        // Try matching by reference_number
        if ($customer->reference_number) {
            $customerCodes[] = $customer->reference_number;
        }

        if (empty($customerCodes)) {
            return Inertia::render('Customer/StatementOfAccount/Index', [
                'soas' => [],
                'customer' => [
                    'id' => $customer->id,
                    'customer_name' => $customer->customer_name,
                    'bp_code' => $customer->bp_code,
                    'reference_number' => $customer->reference_number,
                ],
            ]);
        }

        // Get SOAs for this customer
        $soasQuery = StatementOfAccount::with('items')
            ->whereNull('archived_at')
            ->whereIn('customer_code', $customerCodes)
            ->orderBy('date_to', 'desc')
            ->orderBy('created_at', 'desc');

        // Apply date filters if provided
        if ($request->has('date_from') && $request->date_from) {
            $soasQuery->whereDate('date_from', '>=', $request->date_from);
        }

        if ($request->has('date_to') && $request->date_to) {
            $soasQuery->whereDate('date_to', '<=', $request->date_to);
        }

        $soas = $soasQuery->get()->map(function ($soa) {
            return [
                'id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'customer_name' => $soa->customer_name,
                'date_from' => $soa->date_from->format('Y-m-d'),
                'date_to' => $soa->date_to->format('Y-m-d'),
                'date_from_formatted' => $soa->date_from->format('F d, Y'),
                'date_to_formatted' => $soa->date_to->format('F d, Y'),
                'records_count' => $soa->records_count,
                'total_amount' => (float) $soa->total_amount,
                'currency' => $soa->currency ?? 'PHP',
                'payment_terms' => $soa->payment_terms ?? 'NET 30',
                'status' => $soa->status,
                'created_at' => $soa->created_at->format('Y-m-d H:i:s'),
                'created_at_formatted' => $soa->created_at->format('F d, Y'),
            ];
        });

        return Inertia::render('Customer/StatementOfAccount/Index', [
            'soas' => $soas,
            'customer' => [
                'id' => $customer->id,
                'customer_name' => $customer->customer_name,
                'bp_code' => $customer->bp_code,
                'reference_number' => $customer->reference_number,
            ],
            'filters' => [
                'date_from' => $request->input('date_from'),
                'date_to' => $request->input('date_to'),
            ],
        ]);
    }

    /**
     * Display the print view for a specific SOA
     */
    public function print(Request $request, $id)
    {
        $customer = Auth::guard('customer')->user();
        
        if (!$customer) {
            abort(403, 'Unauthorized');
        }

        // Get customer codes that match this customer account
        $customerCodes = [];
        
        if ($customer->bp_code) {
            $customerCodes[] = $customer->bp_code;
        }
        
        if ($customer->reference_number) {
            $customerCodes[] = $customer->reference_number;
        }

        // Get the SOA and verify it belongs to this customer
        $soa = StatementOfAccount::with('items')->findOrFail($id);
        
        if (!in_array($soa->customer_code, $customerCodes)) {
            abort(403, 'You do not have permission to view this Statement of Account.');
        }

        // Use the existing print logic from StatementOfAccountController
        $soa->load('items.billingInfoRawData');
        
        $companyCode = null;
        if ($soa->items->isNotEmpty()) {
            $firstItem = $soa->items->first();
            if ($firstItem->billingInfoRawData) {
                $companyCode = $firstItem->billingInfoRawData->company_code ?? null;
            } elseif ($firstItem->billing_info_raw_data_id) {
                $billingInfoRawData = \App\Models\BillingInfoRawData::find($firstItem->billing_info_raw_data_id);
                $companyCode = $billingInfoRawData->company_code ?? null;
            }
        }
        
        // Get customer account info
        $customerAccount = null;
        
        if ($companyCode) {
            $customerAccount = \App\Models\CustomerAccount::where('bp_code', $companyCode)->first();
        }
        
        if (!$customerAccount && $soa->customer_code) {
            $customerAccount = \App\Models\CustomerAccount::where('bp_code', $soa->customer_code)->first();
        }
        
        if (!$customerAccount && $soa->customer_code) {
            $customerAccount = \App\Models\CustomerAccount::where('reference_number', $soa->customer_code)->first();
        }
        
        $soaObject = (object) [
            'customer_code' => $soa->customer_code,
            'customer_name' => $soa->customer_name,
            'records_count' => $soa->records_count,
            'payment_terms' => $soa->payment_terms ?? 'NET 30',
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

        $autoPrint = filter_var($request->input('auto_print', '0'), FILTER_VALIDATE_BOOLEAN);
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

    /**
     * Generate and send OTP for Statement of Account access
     */
    public function generateOTP(Request $request)
    {
        $request->validate([
            'bp_code' => 'required|string|max:255',
        ]);

        try {
            // Find customer by BP Code
            $customer = CustomerAccount::where('bp_code', $request->bp_code)
                ->whereNotNull('email')
                ->where('email', '!=', '')
                ->first();

            if (!$customer) {
                return response()->json([
                    'success' => false,
                    'message' => 'No customer account found with the provided BP Code.',
                ], 404);
            }

            // Generate OTP
            $otpService = new CustomerOTPService();
            $otp = $otpService->generateOTP();

            // Save OTP to customer account
            $customer->otp_code = $otp;
            $customer->save();

            // Send OTP email
            $emailResult = $otpService->sendOTPEmail($customer, $otp);

            if (!$emailResult['success']) {
                // Clear OTP if email failed
                $customer->otp_code = null;
                $customer->save();

                return response()->json([
                    'success' => false,
                    'message' => $emailResult['message'],
                ], 500);
            }

            Log::info("OTP generated and sent", [
                'customer_id' => $customer->id,
                'bp_code' => $customer->bp_code,
                'email' => $customer->email,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'OTP has been sent to your email address.',
            ]);

        } catch (\Throwable $e) {
            Log::error("Failed to generate OTP", [
                'bp_code' => $request->bp_code,
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
            ]);

            $errorMessage = 'An error occurred while generating OTP. Please try again.';
            
            // In development, include more details
            if (config('app.debug')) {
                $errorMessage .= ' Error: ' . $e->getMessage();
            }

            return response()->json([
                'success' => false,
                'message' => $errorMessage,
            ], 500);
        }
    }

    /**
     * Verify OTP and grant access to Statement of Account
     */
    public function verifyOTP(Request $request)
    {
        $request->validate([
            'bp_code' => 'required|string|max:255',
            'otp' => 'required|string|size:6',
        ]);

        try {
            // Find customer by BP Code
            $customer = CustomerAccount::where('bp_code', $request->bp_code)->first();

            if (!$customer) {
                return response()->json([
                    'success' => false,
                    'message' => 'No customer account found with the provided BP Code.',
                ], 404);
            }

            // Verify OTP
            if (!$customer->otp_code || $customer->otp_code !== $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP. Please check and try again.',
                ], 400);
            }

            // Clear OTP after successful verification
            $customer->otp_code = null;
            $customer->save();

            Log::info("OTP verified successfully", [
                'customer_id' => $customer->id,
                'bp_code' => $customer->bp_code,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully. Redirecting to Statement of Account...',
            ]);

        } catch (\Exception $e) {
            Log::error("Failed to verify OTP", [
                'bp_code' => $request->bp_code,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while verifying OTP. Please try again.',
            ], 500);
        }
    }

    /**
     * Get logo data URL for PDF generation
     */
    private function getLogoDataUrl(): ?string
    {
        $logoPath = 'logo/TLCI.jpg';

        if (!\Illuminate\Support\Facades\Storage::disk('public')->exists($logoPath)) {
            return null;
        }

        try {
            $contents = \Illuminate\Support\Facades\Storage::disk('public')->get($logoPath);
            $mimeType = \Illuminate\Support\Facades\Storage::disk('public')->mimeType($logoPath) ?? 'image/jpeg';
            return 'data:' . $mimeType . ';base64,' . base64_encode($contents);
        } catch (\Throwable $e) {
            return null;
        }
    }
}

