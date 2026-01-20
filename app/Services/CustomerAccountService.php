<?php

namespace App\Services;

use App\Models\CustomerAccount;
use App\Models\Company;
use App\Models\GeneralInfo;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Str;

class CustomerAccountService
{
    /**
     * Create a customer account using the provided GeneralInfo record.
     *
     * @return array{account: CustomerAccount|null, temporary_password: string|null, skipped_reason?: string}
     */
    public function createFromGeneralInfo(GeneralInfo $generalInfo): array
    {
        try {
            $email = $generalInfo->email_address_pd
                ?? $generalInfo->email_address_ad
                ?? null;

            if (!$email) {
                return [
                    'account' => null,
                    'temporary_password' => null,
                    'skipped_reason' => 'No email provided on customer record',
                ];
            }

            $referenceNumber = $generalInfo->doc_id;
            
            // Ensure reference_number doesn't exceed 120 characters
            if (strlen($referenceNumber) > 120) {
                $referenceNumber = substr($referenceNumber, 0, 120);
            }

            $existing = CustomerAccount::where('reference_number', $referenceNumber)
                ->orWhere('email', $email)
                ->first();

            if ($existing) {
                return [
                    'account' => $existing,
                    'temporary_password' => null,
                    'skipped_reason' => 'Customer account already exists',
                ];
            }

            $temporaryPassword = Str::random(12);

            // Get company ID - handle null company gracefully
            $companyId = null;
            if ($generalInfo->company) {
                try {
                    $companyId = Company::getCompanyCodeByName($generalInfo->company);
                } catch (\Exception $e) {
                    \Log::warning('Failed to get company ID for customer account: ' . $e->getMessage());
                    // Continue without company_id if lookup fails
                }
            }

            // Ensure username doesn't exceed 150 characters
            $username = $email;
            if (strlen($username) > 150) {
                $username = substr($username, 0, 150);
            }

            // Generate unique customer_id
            $customerId = CustomerAccount::generateCustomerId();

            $account = CustomerAccount::create([
                'customer_id' => $customerId,
                'reference_number' => $referenceNumber,
                'customer_name' => $generalInfo->invoice_name ?? $generalInfo->business_style ?? null,
                'username' => $username,
                'email' => $email,
                'password' => Hash::make($temporaryPassword),
                'temporary_password' => Crypt::encryptString($temporaryPassword), // Store encrypted temporary password
                'status_id' => 1,
                'session_token_code' => null,
                'user_group_id' => null,
                'date_created' => now(),
                'company_id' => $companyId,
                'bp_code' => $generalInfo->bp_code ?? null,
                'tin' => $generalInfo->tin ?? null,
                'address' => $generalInfo->street_shipping_address ?? $generalInfo->street_billing_address ?? null,
                'business_style' => $generalInfo->business_style ?? null,
                'reset_token' => Str::uuid()->toString(),
                'reset_token_expiry' => now()->addDays(3),
                'verification_token' => Str::uuid()->toString(),
            ]);

            return [
                'account' => $account,
                'temporary_password' => $temporaryPassword,
            ];
        } catch (\Exception $e) {
            \Log::error('Failed to create customer account: ' . $e->getMessage(), [
                'general_info_id' => $generalInfo->id,
                'doc_id' => $generalInfo->doc_id,
                'email' => $generalInfo->email_address_pd ?? $generalInfo->email_address_ad ?? null,
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'account' => null,
                'temporary_password' => null,
                'skipped_reason' => 'Failed to create customer account: ' . $e->getMessage(),
            ];
        }
    }
}

