<?php

namespace App\Services;

use App\Models\BillingInfoRawData;
use App\Models\PaymentProof;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class PaymentProofMappingService
{
    /**
     * Extract SI number from filename using multiple patterns
     * 
     * @param string $filename
     * @return array{si_number: string|null, confidence: string, method: string}
     */
    public function extractSINumberFromFilename(string $filename): array
    {
        // Remove file extension
        $nameWithoutExt = pathinfo($filename, PATHINFO_FILENAME);
        
        // Normalize: remove special characters but keep structure
        $normalized = $this->normalizeFilename($nameWithoutExt);

        // Pattern 1: SI-{number} or SI_{number} (highest confidence)
        if (preg_match('/SI[-_\s]?(\d{4,10})/i', $normalized, $matches)) {
            return [
                'si_number' => $this->normalizeSINumber($matches[1]),
                'confidence' => 'high',
                'method' => 'SI-prefix-pattern'
            ];
        }

        // Pattern 2: Invoice-{number} or INV-{number}
        if (preg_match('/(?:INVOICE|INV)[-_\s]?(\d{4,10})/i', $normalized, $matches)) {
            return [
                'si_number' => $this->normalizeSINumber($matches[1]),
                'confidence' => 'high',
                'method' => 'invoice-prefix-pattern'
            ];
        }

        // Pattern 3: Payment proof with SI number
        if (preg_match('/(?:PAYMENT|PAY|PROOF)[-_\s]*(?:SI|INVOICE|INV)[-_\s]?(\d{4,10})/i', $normalized, $matches)) {
            return [
                'si_number' => $this->normalizeSINumber($matches[1]),
                'confidence' => 'high',
                'method' => 'payment-prefix-pattern'
            ];
        }

        // Pattern 4: Standalone number (4-10 digits) - medium confidence
        if (preg_match('/\b(\d{4,10})\b/', $normalized, $matches)) {
            // Prefer longer numbers (more likely to be SI)
            $numbers = [];
            preg_match_all('/\b(\d{4,10})\b/', $normalized, $allMatches);
            if (!empty($allMatches[1])) {
                // Sort by length descending, take the longest
                usort($allMatches[1], function($a, $b) {
                    return strlen($b) - strlen($a);
                });
                return [
                    'si_number' => $this->normalizeSINumber($allMatches[1][0]),
                    'confidence' => strlen($allMatches[1][0]) >= 6 ? 'medium' : 'low',
                    'method' => 'standalone-number-pattern'
                ];
            }
        }

        // Pattern 5: Date-like patterns that might contain SI (YYYYMMDD format)
        // Skip dates, look for other numbers
        $withoutDates = preg_replace('/\d{4}[-_]\d{2}[-_]\d{2}/', '', $normalized);
        if (preg_match('/\b(\d{4,10})\b/', $withoutDates, $matches)) {
            return [
                'si_number' => $this->normalizeSINumber($matches[1]),
                'confidence' => 'low',
                'method' => 'number-after-date-removal'
            ];
        }

        return [
            'si_number' => null,
            'confidence' => 'none',
            'method' => 'no-pattern-matched'
        ];
    }

    /**
     * Normalize filename for better pattern matching
     */
    private function normalizeFilename(string $filename): string
    {
        // Replace multiple spaces/underscores/dashes with single space
        $normalized = preg_replace('/[-_\s]+/', ' ', $filename);
        // Remove special characters but keep alphanumeric and spaces
        $normalized = preg_replace('/[^a-zA-Z0-9\s]/', '', $normalized);
        return trim($normalized);
    }

    /**
     * Normalize SI number (remove leading zeros, trim)
     */
    private function normalizeSINumber(string $siNumber): string
    {
        // Remove leading zeros but keep at least one digit
        $normalized = ltrim($siNumber, '0');
        return $normalized ?: '0';
    }

    /**
     * Extract payment amount and currency from filename
     * Supports patterns like: SI-5984609812-2300.pdf, SI-5984609812-2300.00.pdf, 
     * SI-5984609812-PHP2300.pdf, SI-5984609812-YEN2300.pdf, etc.
     * 
     * @param string $filename
     * @return array{amount: float|null, currency: string|null, confidence: string, method: string}
     */
    public function extractPaymentAmountFromFilename(string $filename): array
    {
        // Remove file extension
        $nameWithoutExt = pathinfo($filename, PATHINFO_FILENAME);
        
        // Supported currency codes mapping (keywords only, symbols handled separately)
        $currencyMap = [
            // PHP (Philippine Peso)
            'PHP' => 'PHP', 'P' => 'PHP',
            // JPY (Japanese Yen)
            'YEN' => 'JPY', 'JPY' => 'JPY', 'JP' => 'JPY',
            // USD (US Dollar)
            'USD' => 'USD', 'US' => 'USD',
            // EUR (Euro)
            'EUR' => 'EUR', 'EU' => 'EUR',
            // GBP (British Pound)
            'GBP' => 'GBP', 'UK' => 'GBP',
            // CNY (Chinese Yuan)
            'CNY' => 'CNY', 'RMB' => 'CNY',
            // Other currencies
            'AUD' => 'AUD', 'AU' => 'AUD',
            'CAD' => 'CAD', 'CA' => 'CAD',
            'SGD' => 'SGD', 'SG' => 'SGD',
            'HKD' => 'HKD', 'HK' => 'HKD',
            'KRW' => 'KRW', 'KR' => 'KRW',
            'THB' => 'THB', 'TH' => 'THB',
            'MYR' => 'MYR', 'MY' => 'MYR',
            'IDR' => 'IDR', 'ID' => 'IDR',
            'VND' => 'VND', 'VN' => 'VND',
        ];

        // Pattern 1: Amount with currency code (highest priority)
        // Examples: SI-5984609812-PHP2300, SI-5984609812-YEN2300.00, SI-5984609812-USD1500
        // First try with explicit currency codes (YEN, JPY, PHP, etc.)
        $currencyPattern = implode('|', array_keys($currencyMap));
        // Escape special regex characters
        $currencyPattern = preg_quote($currencyPattern, '/');
        // But allow | to work (undo escaping for pipes)
        $currencyPattern = str_replace('\\|', '|', $currencyPattern);
        if (preg_match('/SI[-_\s]?\d+[-_\s]*(' . $currencyPattern . ')[-_\s]*([\d,]+\.?\d*)/i', $nameWithoutExt, $matches)) {
            $currencyCode = strtoupper($matches[1]);
            $currency = $currencyMap[$currencyCode] ?? $currencyCode;
            $amount = str_replace(',', '', $matches[2]);
            
            return [
                'amount' => (float) $amount,
                'currency' => $currency,
                'confidence' => 'high',
                'method' => 'SI-currency-amount-pattern'
            ];
        }
        
        // Pattern 1b: Try with currency symbols (¥, $, €, £, ₱)
        $symbolPattern = '¥|\$|€|£|₱';
        if (preg_match('/SI[-_\s]?\d+[-_\s]*(' . $symbolPattern . ')[-_\s]*([\d,]+\.?\d*)/i', $nameWithoutExt, $matches)) {
            $symbol = $matches[1];
            $amount = str_replace(',', '', $matches[2]);
            
            // Map symbols to currencies
            $symbolToCurrency = [
                '¥' => 'JPY', // Japanese Yen
                '$' => 'USD', // US Dollar
                '€' => 'EUR', // Euro
                '£' => 'GBP', // British Pound
                '₱' => 'PHP', // Philippine Peso
            ];
            
            $currency = $symbolToCurrency[$symbol] ?? 'PHP'; // Default to PHP if unknown
            
            return [
                'amount' => (float) $amount,
                'currency' => $currency,
                'confidence' => 'high',
                'method' => 'SI-currency-symbol-pattern'
            ];
        }

        // Pattern 2: Amount after SI number with dash/underscore separator (defaults to PHP)
        // Examples: SI-5984609812-2300, SI-5984609812-2300.00, SI_5984609812_2300
        if (preg_match('/SI[-_\s]?\d+[-_\s]+([\d,]+\.?\d*)/i', $nameWithoutExt, $matches)) {
            $amount = str_replace(',', '', $matches[1]);
            return [
                'amount' => (float) $amount,
                'currency' => 'PHP', // Default to PHP when no currency specified
                'confidence' => 'high',
                'method' => 'SI-amount-pattern'
            ];
        }

        // Pattern 3: Standalone amount at the end (after last dash/underscore, defaults to PHP)
        // Examples: 5984609812-2300, 5984609812_2300.00
        if (preg_match('/[-_\s]+([\d,]+\.?\d{2})$/', $nameWithoutExt, $matches)) {
            $amount = str_replace(',', '', $matches[1]);
            // Only accept if it looks like a reasonable amount (not a date or small number)
            if ((float) $amount >= 1 && (float) $amount <= 999999999) {
                return [
                    'amount' => (float) $amount,
                    'currency' => 'PHP', // Default to PHP when no currency specified
                    'confidence' => 'medium',
                    'method' => 'end-amount-pattern'
                ];
            }
        }

        return [
            'amount' => null,
            'currency' => null,
            'confidence' => 'none',
            'method' => 'no-amount-pattern-matched'
        ];
    }

    /**
     * Extract payment date from filename
     * Supports patterns like: SI-5984609812-2024-01-20.pdf, SI-5984609812-20240120.pdf
     * 
     * @param string $filename
     * @return array{date: string|null, confidence: string, method: string}
     */
    public function extractPaymentDateFromFilename(string $filename): array
    {
        // Remove file extension
        $nameWithoutExt = pathinfo($filename, PATHINFO_FILENAME);
        
        // Pattern 1: Date format YYYY-MM-DD or YYYY_MM_DD
        if (preg_match('/(\d{4}[-_]\d{2}[-_]\d{2})/', $nameWithoutExt, $matches)) {
            $dateStr = str_replace('_', '-', $matches[1]);
            try {
                $date = Carbon::parse($dateStr);
                return [
                    'date' => $date->format('Y-m-d'),
                    'confidence' => 'high',
                    'method' => 'YYYY-MM-DD-pattern'
                ];
            } catch (\Exception $e) {
                // Invalid date, continue
            }
        }

        // Pattern 2: Date format YYYYMMDD
        if (preg_match('/(\d{8})/', $nameWithoutExt, $matches)) {
            $dateStr = $matches[1];
            // Check if it looks like a date (not an SI number)
            if (strlen($dateStr) === 8 && substr($dateStr, 0, 4) >= 2000 && substr($dateStr, 0, 4) <= 2100) {
                try {
                    $date = Carbon::createFromFormat('Ymd', $dateStr);
                    return [
                        'date' => $date->format('Y-m-d'),
                        'confidence' => 'medium',
                        'method' => 'YYYYMMDD-pattern'
                    ];
                } catch (\Exception $e) {
                    // Invalid date, continue
                }
            }
        }

        return [
            'date' => null,
            'confidence' => 'none',
            'method' => 'no-date-pattern-matched'
        ];
    }

    /**
     * Match extracted SI number to billing info records
     * 
     * @param string|null $extractedSINumber
     * @return array{billing_info: BillingInfoRawData|null, sales_invoice_number: string|null, match_type: string, confidence: string}
     */
    public function matchSINumberToBillingInfo(?string $extractedSINumber): array
    {
        if (!$extractedSINumber) {
            return [
                'billing_info' => null,
                'sales_invoice_number' => null,
                'match_type' => 'no_si_extracted',
                'confidence' => 'none'
            ];
        }

        $normalizedSI = $this->normalizeSINumber($extractedSINumber);

        // Try exact match on sales_invoice_number first (highest priority)
        $billingInfo = BillingInfoRawData::where(function($query) use ($normalizedSI) {
                $query->where('sales_invoice_number', $normalizedSI)
                      ->orWhere('sales_invoice_number', 'LIKE', '%' . $normalizedSI . '%');
            })
            ->first();

        if ($billingInfo) {
            return [
                'billing_info' => $billingInfo,
                'sales_invoice_number' => $billingInfo->sales_invoice_number ?? $billingInfo->document_number,
                'match_type' => 'exact_sales_invoice',
                'confidence' => 'high'
            ];
        }

        // Try exact match on document_number
        $billingInfo = BillingInfoRawData::where(function($query) use ($normalizedSI) {
                $query->where('document_number', $normalizedSI)
                      ->orWhere('document_number', 'LIKE', '%' . $normalizedSI . '%');
            })
            ->first();

        if ($billingInfo) {
            return [
                'billing_info' => $billingInfo,
                'sales_invoice_number' => $billingInfo->sales_invoice_number ?? $billingInfo->document_number,
                'match_type' => 'exact_document_number',
                'confidence' => 'high'
            ];
        }

        // Try partial match (SI number contains or is contained in)
        $billingInfo = BillingInfoRawData::where(function($query) use ($normalizedSI) {
                $query->where('sales_invoice_number', 'LIKE', '%' . $normalizedSI . '%')
                      ->orWhere('document_number', 'LIKE', '%' . $normalizedSI . '%')
                      ->orWhereRaw('? LIKE CONCAT("%", sales_invoice_number, "%")', [$normalizedSI])
                      ->orWhereRaw('? LIKE CONCAT("%", document_number, "%")', [$normalizedSI]);
            })
            ->first();

        if ($billingInfo) {
            return [
                'billing_info' => $billingInfo,
                'sales_invoice_number' => $billingInfo->sales_invoice_number ?? $billingInfo->document_number,
                'match_type' => 'partial_match',
                'confidence' => 'medium'
            ];
        }

        // Try fuzzy match (numbers are similar)
        $billingInfo = $this->fuzzyMatchSINumber($normalizedSI);

        if ($billingInfo) {
            return [
                'billing_info' => $billingInfo,
                'sales_invoice_number' => $billingInfo->sales_invoice_number ?? $billingInfo->document_number,
                'match_type' => 'fuzzy_match',
                'confidence' => 'low'
            ];
        }

        return [
            'billing_info' => null,
            'sales_invoice_number' => $extractedSINumber,
            'match_type' => 'no_match',
            'confidence' => 'none'
        ];
    }

    /**
     * Fuzzy match SI number (for cases with typos or slight variations)
     */
    private function fuzzyMatchSINumber(string $siNumber): ?BillingInfoRawData
    {
        // Get all SI numbers from billing info
        $allSIs = BillingInfoRawData::select('id', 'sales_invoice_number', 'document_number')
            ->whereNotNull('sales_invoice_number')
            ->orWhereNotNull('document_number')
            ->get();

        $bestMatch = null;
        $bestSimilarity = 0;
        $threshold = 0.8; // 80% similarity required

        foreach ($allSIs as $billingInfo) {
            $siToCompare = $billingInfo->sales_invoice_number ?? $billingInfo->document_number;
            if (!$siToCompare) continue;

            $similarity = $this->calculateSimilarity($siNumber, $siToCompare);
            
            if ($similarity > $bestSimilarity && $similarity >= $threshold) {
                $bestSimilarity = $similarity;
                $bestMatch = $billingInfo;
            }
        }

        return $bestMatch ? BillingInfoRawData::find($bestMatch->id) : null;
    }

    /**
     * Calculate similarity between two strings (Levenshtein-based)
     */
    private function calculateSimilarity(string $str1, string $str2): float
    {
        $maxLen = max(strlen($str1), strlen($str2));
        if ($maxLen === 0) return 1.0;

        $distance = levenshtein($str1, $str2);
        return 1 - ($distance / $maxLen);
    }

    /**
     * Check for duplicate payment proofs
     * 
     * @param string $salesInvoiceNumber
     * @param string $originalFilename
     * @param int|null $excludePaymentProofId
     * @return PaymentProof|null
     */
    public function findDuplicatePaymentProof(
        string $salesInvoiceNumber,
        string $originalFilename,
        ?int $excludePaymentProofId = null
    ): ?PaymentProof {
        $query = PaymentProof::where('sales_invoice_number', $salesInvoiceNumber)
            ->where('original_filename', $originalFilename);

        if ($excludePaymentProofId) {
            $query->where('id', '!=', $excludePaymentProofId);
        }

        return $query->first();
    }

    /**
     * Get all unmatched payment proofs for a batch
     * 
     * @param int $uploadBatchId
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getUnmatchedPaymentProofs(int $uploadBatchId)
    {
        return PaymentProof::where('payment_proof_upload_id', $uploadBatchId)
            ->whereIn('mapping_status', ['unmatched', 'error'])
            ->with('uploadBatch')
            ->get();
    }

    /**
     * Get potential matches for an unmatched payment proof
     * 
     * @param PaymentProof $paymentProof
     * @param int $limit
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getPotentialMatches(PaymentProof $paymentProof, int $limit = 10)
    {
        if (!$paymentProof->extracted_si_number) {
            return collect([]);
        }

        $siNumber = $paymentProof->extracted_si_number;

        return BillingInfoRawData::where(function($query) use ($siNumber) {
                $query->where('sales_invoice_number', 'LIKE', '%' . $siNumber . '%')
                      ->orWhere('document_number', 'LIKE', '%' . $siNumber . '%')
                      ->orWhere('sales_invoice_number', 'LIKE', $siNumber . '%')
                      ->orWhere('document_number', 'LIKE', $siNumber . '%');
            })
            ->limit($limit)
            ->get();
    }

    /**
     * Manually map a payment proof to a billing info record
     * 
     * @param PaymentProof $paymentProof
     * @param int $billingInfoRawDataId
     * @return bool
     */
    public function manuallyMapPaymentProof(PaymentProof $paymentProof, int $billingInfoRawDataId): bool
    {
        $billingInfo = BillingInfoRawData::find($billingInfoRawDataId);
        
        if (!$billingInfo) {
            return false;
        }

        $salesInvoiceNumber = $billingInfo->sales_invoice_number ?? $billingInfo->document_number;

        $paymentProof->update([
            'billing_info_raw_data_id' => $billingInfo->id,
            'sales_invoice_number' => $salesInvoiceNumber,
            'mapping_status' => 'matched',
            'mapping_error_message' => null,
            'extraction_notes' => ($paymentProof->extraction_notes ?? '') . ' [Manually mapped]',
        ]);

        return true;
    }

    /**
     * Batch rematch unmatched payment proofs
     * 
     * @param int $uploadBatchId
     * @return array{matched: int, unmatched: int, errors: int}
     */
    public function batchRematch(int $uploadBatchId): array
    {
        $unmatched = PaymentProof::where('payment_proof_upload_id', $uploadBatchId)
            ->whereIn('mapping_status', ['unmatched', 'error'])
            ->get();

        $matched = 0;
        $unmatchedCount = 0;
        $errors = 0;

        foreach ($unmatched as $paymentProof) {
            try {
                $extraction = $this->extractSINumberFromFilename($paymentProof->original_filename);
                $matching = $this->matchSINumberToBillingInfo($extraction['si_number']);

                if ($matching['billing_info']) {
                    $paymentProof->update([
                        'billing_info_raw_data_id' => $matching['billing_info']->id,
                        'sales_invoice_number' => $matching['sales_invoice_number'],
                        'mapping_status' => 'matched',
                        'mapping_error_message' => null,
                        'extracted_si_number' => $extraction['si_number'],
                        'extraction_notes' => "Rematched using {$extraction['method']} with {$matching['match_type']}",
                    ]);
                    $matched++;
                } else {
                    $unmatchedCount++;
                }
            } catch (\Throwable $e) {
                Log::error('Error rematching payment proof: ' . $e->getMessage(), [
                    'payment_proof_id' => $paymentProof->id,
                ]);
                $errors++;
            }
        }

        return [
            'matched' => $matched,
            'unmatched' => $unmatchedCount,
            'errors' => $errors,
        ];
    }
}
