<?php

namespace App\Services;

use App\Models\StatementOfAccount;
use App\Models\GeneralInfo;
use App\Models\SOASendLog;
use App\Models\CustomerAccount;
use App\Models\BillingInfoRawData;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;

// Load PHPMailer if not autoloaded via Composer
if (!class_exists(\PHPMailer\PHPMailer\PHPMailer::class)) {
    $phpmailerPath = base_path('phpmailer/src/PHPMailer.php');
    if (file_exists($phpmailerPath)) {
        require_once base_path('phpmailer/src/PHPMailer.php');
        require_once base_path('phpmailer/src/SMTP.php');
        require_once base_path('phpmailer/src/Exception.php');
    }
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class SOANotificationService
{
    /**
     * Send SOA notification email to customer
     *
     * @param StatementOfAccount $soa
     * @param string|null $recipientEmail
     * @param int|null $sentBy User ID who triggered the send
     * @return array{success: bool, message: string, log_id?: int}
     */
    public function sendSOANotification(StatementOfAccount $soa, ?string $recipientEmail = null, ?int $sentBy = null): array
    {
        $sendLog = null;
        
        try {
            // Get customer email from GeneralInfo if not provided
            if (!$recipientEmail) {
                $recipientEmail = $this->getCustomerEmail($soa->customer_code);
            }

            if (!$recipientEmail) {
                // Create a log entry for failed attempt (no email)
                $sendLog = SOASendLog::create([
                    'statement_of_account_id' => $soa->id,
                    'recipient_email' => '',
                    'recipient_name' => $soa->customer_name,
                    'status' => 'failed',
                    'error_message' => 'No email address found for customer',
                    'sent_by' => $sentBy ?? Auth::id(),
                ]);

                Log::warning("SOA notification skipped - no email address found", [
                    'soa_id' => $soa->id,
                    'customer_code' => $soa->customer_code,
                    'customer_name' => $soa->customer_name,
                    'log_id' => $sendLog->id,
                ]);
                return [
                    'success' => false,
                    'message' => 'No email address found for customer: ' . $soa->customer_name,
                    'log_id' => $sendLog->id,
                ];
            }

            // Create log entry before sending
            $sendLog = SOASendLog::create([
                'statement_of_account_id' => $soa->id,
                'recipient_email' => $recipientEmail,
                'recipient_name' => $soa->customer_name,
                'status' => 'pending',
                'sent_by' => $sentBy ?? Auth::id(),
            ]);

            Log::info("Preparing to send SOA notification", [
                'soa_id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'customer_name' => $soa->customer_name,
                'recipient_email' => $recipientEmail,
            ]);

            // Generate PDF attachment first
            $pdfPath = $this->generatePDFAttachment($soa);

            // Send email using PHPMailer
            if (!class_exists(\PHPMailer\PHPMailer\PHPMailer::class)) {
                // Update log entry with failure status
                if ($sendLog) {
                    $sendLog->update([
                        'status' => 'failed',
                        'error_message' => 'PHPMailer is not installed or not autoloadable',
                        'sent_at' => now(),
                        'metadata' => [
                            'error_type' => 'Missing Dependency',
                        ],
                    ]);
                }

                Log::error('PHPMailer is not installed or not autoloadable. Please install phpmailer/phpmailer via Composer.', [
                    'soa_id' => $soa->id,
                    'customer_code' => $soa->customer_code,
                    'log_id' => $sendLog?->id,
                ]);
                return [
                    'success' => false,
                    'message' => 'Email engine not installed. Please contact the administrator.',
                    'log_id' => $sendLog?->id,
                ];
            }
            $mail = new PHPMailer(true);
            
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;
            $mail->Username = 'tlcreameryinc@gmail.com';
            $mail->Password = 'kdvg bueb seul rfnw';
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = 587;
            $mail->CharSet = 'UTF-8';
            $mail->SMTPDebug = 0; // Set to 2 for verbose debugging
            $mail->Debugoutput = function($str, $level) {
                Log::debug("PHPMailer Debug", ['level' => $level, 'message' => $str]);
            };

            $mail->setFrom('tlcreameryinc@gmail.com', 'The Laguna Creamery Inc. (No-Reply)');
            $mail->addReplyTo('no-reply@tlcreameryinc.com', 'TLCI Accounts Receivable (Do Not Reply)');
            $mail->addAddress($recipientEmail, $soa->customer_name);

            // Embed logo as inline attachment
            $logoCid = $this->embedLogoInEmail($mail);

            // Prepare email content with logo CID
            $subject = "Statement of Account - {$soa->customer_name} ({$soa->customer_code})";
            $htmlBody = $this->buildEmailBody($soa, $pdfPath, $logoCid);

            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body = $htmlBody;
            $mail->AltBody = strip_tags(str_replace(['<br>', '<br/>'], "\n", $htmlBody));

            // Add headers
            $mail->addCustomHeader('X-Priority', '1');
            $mail->addCustomHeader('X-MSMail-Priority', 'High');
            $mail->addCustomHeader('Importance', 'High');
            $mail->addCustomHeader('X-Auto-Response-Suppress', 'OOF, DR, RN, NRN, AutoReply');
            $mail->addCustomHeader('Organization', 'The Laguna Creamery Inc.');

            // Attach PDF if generated
            if ($pdfPath && file_exists($pdfPath)) {
                $pdfFileName = "SOA_{$soa->customer_code}_{$soa->date_from->format('Y-m-d')}_to_{$soa->date_to->format('Y-m-d')}.pdf";
                $mail->addAttachment($pdfPath, $pdfFileName);
            }

            $mail->send();

            // Get message ID if available (some SMTP servers provide this)
            $messageId = $mail->getLastMessageID();

            // Clean up temporary PDF file
            if ($pdfPath && file_exists($pdfPath)) {
                @unlink($pdfPath);
            }

            // Update log entry with success status
            if ($sendLog) {
                $sendLog->update([
                    'status' => 'success',
                    'message_id' => $messageId,
                    'sent_at' => now(),
                    'metadata' => [
                        'pdf_attached' => $pdfPath ? true : false,
                        'subject' => $subject,
                    ],
                ]);
            }

            Log::info("SOA notification sent successfully", [
                'soa_id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'recipient_email' => $recipientEmail,
                'log_id' => $sendLog?->id,
                'message_id' => $messageId,
            ]);

            return [
                'success' => true,
                'message' => "Email sent successfully to {$recipientEmail}",
                'log_id' => $sendLog?->id,
            ];

        } catch (\PHPMailer\PHPMailer\Exception $e) {
            // Update log entry with failure status
            if ($sendLog) {
                $sendLog->update([
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                    'smtp_error' => $e->getSMTPError(),
                    'sent_at' => now(),
                    'metadata' => [
                        'error_code' => $e->getCode(),
                        'error_type' => 'PHPMailer\PHPMailer\Exception',
                    ],
                ]);
            }

            Log::error("Failed to send SOA notification (PHPMailer Exception)", [
                'soa_id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'recipient_email' => $recipientEmail ?? 'unknown',
                'error' => $e->getMessage(),
                'error_info' => $e->getCode(),
                'smtp_error' => $e->getSMTPError(),
                'log_id' => $sendLog?->id,
            ]);

            return [
                'success' => false,
                'message' => 'Failed to send email: ' . $e->getMessage(),
                'log_id' => $sendLog?->id,
            ];
        } catch (\Exception $e) {
            // Update log entry with failure status
            if ($sendLog) {
                $sendLog->update([
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                    'sent_at' => now(),
                    'metadata' => [
                        'error_type' => get_class($e),
                        'trace' => substr($e->getTraceAsString(), 0, 1000), // Limit trace length
                    ],
                ]);
            }

            Log::error("Failed to send SOA notification (General Exception)", [
                'soa_id' => $soa->id,
                'customer_code' => $soa->customer_code,
                'recipient_email' => $recipientEmail ?? 'unknown',
                'error' => $e->getMessage(),
                'error_type' => get_class($e),
                'trace' => $e->getTraceAsString(),
                'log_id' => $sendLog?->id,
            ]);

            return [
                'success' => false,
                'message' => 'Failed to send email: ' . $e->getMessage(),
                'log_id' => $sendLog?->id,
            ];
        }
    }

    /**
     * Send multiple SOA notifications
     *
     * @param array $soaIds
     * @param int|null $sentBy User ID who triggered the send
     * @return array{success_count: int, failed_count: int, results: array}
     */
    public function sendMultipleSOANotifications(array $soaIds, ?int $sentBy = null): array
    {
        $successCount = 0;
        $failedCount = 0;
        $results = [];

        foreach ($soaIds as $soaId) {
            $soa = StatementOfAccount::with('items')->find($soaId);
            
            if (!$soa) {
                $failedCount++;
                $results[] = [
                    'soa_id' => $soaId,
                    'success' => false,
                    'message' => 'SOA not found',
                ];
                continue;
            }

            $result = $this->sendSOANotification($soa, null, $sentBy ?? Auth::id());
            $results[] = [
                'soa_id' => $soaId,
                'customer_code' => $soa->customer_code,
                'customer_name' => $soa->customer_name,
                ...$result,
            ];

            if ($result['success']) {
                $successCount++;
            } else {
                $failedCount++;
            }
        }

        return [
            'success_count' => $successCount,
            'failed_count' => $failedCount,
            'results' => $results,
        ];
    }

    /**
     * Get customer email from tbl_customer_accounts
     * customer_code in SOA corresponds to bp_code in tbl_customer_accounts
     *
     * @param string $customerCode
     * @return string|null
     */
    private function getCustomerEmail(string $customerCode): ?string
    {
        // First, try to find customer email from tbl_customer_accounts
        // Match by bp_code (which corresponds to customer_code in SOA)
        $customerAccount = \App\Models\CustomerAccount::where(function($query) use ($customerCode) {
                $query->where('bp_code', $customerCode)
                      ->orWhere('reference_number', $customerCode);
            })
            ->whereNotNull('email')
            ->where('email', '!=', '')
            ->first();

        if ($customerAccount && $customerAccount->email) {
            $matchedBy = $customerAccount->bp_code === $customerCode ? 'bp_code' : 'reference_number';
            Log::info("Found customer email in tbl_customer_accounts", [
                'customer_code' => $customerCode,
                'email' => $customerAccount->email,
                'matched_by' => $matchedBy,
                'bp_code' => $customerAccount->bp_code,
                'reference_number' => $customerAccount->reference_number,
            ]);
            return $customerAccount->email;
        }

        // Second, resolve doc_id via GeneralInfo using bp_code, then match CustomerAccount.reference_number
        $generalInfo = GeneralInfo::where(function($query) use ($customerCode) {
                $query->where('bp_code', $customerCode)
                      ->orWhere('doc_id', $customerCode);
            })
            ->first();

        if ($generalInfo && $generalInfo->doc_id) {
            $byReference = \App\Models\CustomerAccount::where('reference_number', $generalInfo->doc_id)
                ->whereNotNull('email')
                ->where('email', '!=', '')
                ->first();

            if ($byReference && $byReference->email) {
                Log::info("Found customer email in tbl_customer_accounts via GeneralInfo.doc_id mapping", [
                    'customer_code' => $customerCode,
                    'doc_id' => $generalInfo->doc_id,
                    'email' => $byReference->email,
                    'matched_by' => 'reference_number (via doc_id)',
                ]);
                return $byReference->email;
            }
        }

        // Fallback: Try email fields directly on GeneralInfo
        if ($generalInfo) {
            // Prefer email_address_pd (Primary), fallback to email_address_ad (Alternate)
            $email = $generalInfo->email_address_pd ?? $generalInfo->email_address_ad ?? null;
            if ($email) {
                Log::info("Found customer email in GeneralInfo (fallback)", [
                    'customer_code' => $customerCode,
                    'email' => $email,
                ]);
                return $email;
            }
        }

        Log::warning("No email address found for customer", [
            'customer_code' => $customerCode,
            'searched_tables' => ['tbl_customer_accounts (by bp_code/reference_number)', 'tbl_general_info'],
        ]);

        return null;
    }

    /**
     * Build HTML email body for SOA notification
     *
     * @param StatementOfAccount $soa
     * @param string|null $pdfPath
     * @return string
     */
    private function buildEmailBody(StatementOfAccount $soa, ?string $pdfPath = null, ?string $logoCid = null): string
    {
        // Direct users to the customer login page; once authenticated they can view SOA
        // Ensure absolute URL is generated
        $loginUrl = route('customer.login', [], true);
        $baseUrl = url('/');

        $dateFrom = $soa->date_from->format('F d, Y');
        $dateTo = $soa->date_to->format('F d, Y');
        $totalAmount = number_format($soa->total_amount, 2);
        $currency = $soa->currency ?? 'PHP';

        // Build logo HTML using CID if available
        $logoHtml = '';
        if ($logoCid) {
            $logoHtml = '<img src="cid:' . htmlspecialchars($logoCid) . '" alt="TLCI Logo" style="max-width: 60px; max-height: 60px; vertical-align: middle; margin-right: 10px; display: inline-block;">';
        }

        // Conditional sections
        $paymentTermsHtml = $soa->payment_terms
            ? '<tr>
                                        <td style="padding: 8px 0;">
                                            <strong class="summary-label" style="color: #b3b3b3 !important; font-size: 14px;">Payment Terms:</strong>
                                            <span class="summary-value" style="color: #ffffff !important; font-size: 14px; margin-left: 10px;">' . e($soa->payment_terms) . '</span>
                                        </td>
                                    </tr>'
            : '';

        $attachmentNoticeHtml = $pdfPath
            ? '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #3a3a3a !important; border-left: 4px solid #ffffff !important; padding: 12px; margin: 15px 0; border-radius: 4px;">
                                <tr>
                                    <td>
                                        <p style="color: #ffffff !important; font-size: 14px; margin: 0; font-weight: 500;">
                                            📎 A PDF copy of your Statement of Account is attached to this email.
                                        </p>
                                    </td>
                                </tr>
                            </table>'
            : '';

        $html = <<<HTML
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <meta name="supported-color-schemes" content="light dark">
    <!--[if mso]>
    <style type="text/css">
        body, table, td, p, a, li, blockquote { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    </style>
    <![endif]-->
    <title>Statement of Account</title>
    <style type="text/css">
        /* Base styles - dark theme like Carmen's Best product */
        body { 
            background-color: #1a1a1a !important; 
            color: #ffffff !important; 
        }
        .email-body { 
            background-color: #2d2d2d !important; 
            color: #ffffff !important; 
        }
        .email-text { 
            color: #e5e5e5 !important; 
        }
        .email-text-dark { 
            color: #ffffff !important; 
        }
        .email-text-gray { 
            color: #b3b3b3 !important; 
        }
        .email-text-light { 
            color: #999999 !important; 
        }
        /* Header styles */
        .header-text { 
            color: #ffffff !important; 
            mso-color-alt: #ffffff; 
        }
        .header-subtitle { 
            color: #ffffff !important; 
            mso-color-alt: #ffffff; 
        }
        /* Summary card */
        .summary-card {
            background-color: #3a3a3a !important;
            border-left-color: #ffffff !important;
        }
        .summary-label {
            color: #b3b3b3 !important;
        }
        .summary-value {
            color: #ffffff !important;
        }
        .summary-amount {
            color: #4ade80 !important;
        }
        /* Footer */
        .footer-bg {
            background-color: #252525 !important;
        }
        /* Dark mode support - maintain dark theme */
        @media (prefers-color-scheme: dark) {
            body { 
                background-color: #1a1a1a !important; 
                color: #ffffff !important; 
            }
            .email-body { 
                background-color: #2d2d2d !important; 
                color: #ffffff !important; 
            }
        }
        /* Light mode override - still use dark theme for brand consistency */
        @media (prefers-color-scheme: light) {
            body { 
                background-color: #1a1a1a !important; 
                color: #ffffff !important; 
            }
            .email-body { 
                background-color: #2d2d2d !important; 
                color: #ffffff !important; 
            }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif; background-color: #1a1a1a !important; color: #ffffff !important;">
    <!--[if mso]>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
            <td>
    <![endif]-->
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a1a !important; padding: 20px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" border="0" class="email-body" style="background-color: #2d2d2d !important; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.3); max-width: 600px;">
                    <!-- Header -->
                    <tr>
                        <td style="background-color: #1a1a1a !important; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            <!--[if mso]>
                            <v:rect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" fill="t" stroke="f" style="height:120px; width:600px;">
                                <v:fill color="#1a1a1a" />
                                <w:anchorlock/>
                                <v:textbox inset="0,0,0,0" style="mso-fit-shape-to-text:t">
                            <![endif]-->
                            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a1a !important;">
                                <tr>
                                    <td style="padding: 30px; text-align: center; background-color: #1a1a1a !important;">
                                        <h1 class="header-text" style="color: #ffffff !important; margin: 0; font-size: 24px; font-weight: 600; mso-color-alt: #ffffff; font-family: Arial, sans-serif; -webkit-text-fill-color: #ffffff !important;">Statement of Account</h1>
                                        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 8px;">
                                            <tr>
                                                <td align="center" style="vertical-align: middle;">
                                                    {$logoHtml}
                                                    <span class="header-subtitle" style="color: #ffffff !important; font-size: 14px; vertical-align: middle; mso-color-alt: #ffffff; font-family: Arial, sans-serif; -webkit-text-fill-color: #ffffff !important;">The Laguna Creamery Inc.</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            <!--[if mso]>
                                </v:textbox>
                            </v:rect>
                            <![endif]-->
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 30px; background-color: #2d2d2d !important;">
                            <p class="email-text" style="color: #e5e5e5 !important; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                Dear <strong style="color: #ffffff !important;">{$soa->customer_name}</strong>,
                            </p>
                            
                            <p class="email-text" style="color: #e5e5e5 !important; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                Please find attached your Statement of Account for the period <strong style="color: #ffffff !important;">{$dateFrom}</strong> to <strong style="color: #ffffff !important;">{$dateTo}</strong>.
                            </p>
                            
                            <!-- SOA Summary Card -->
                            <table width="100%" cellpadding="0" cellspacing="0" border="0" class="summary-card" style="background-color: #3a3a3a !important; border-left: 4px solid #ffffff !important; padding: 20px; margin: 20px 0; border-radius: 4px;">
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <strong class="summary-label" style="color: #b3b3b3 !important; font-size: 14px;">Customer Code:</strong>
                                        <span class="summary-value" style="color: #ffffff !important; font-size: 14px; margin-left: 10px;">{$soa->customer_code}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <strong class="summary-label" style="color: #b3b3b3 !important; font-size: 14px;">Period:</strong>
                                        <span class="summary-value" style="color: #ffffff !important; font-size: 14px; margin-left: 10px;">{$dateFrom} to {$dateTo}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <strong class="summary-label" style="color: #b3b3b3 !important; font-size: 14px;">Total Records:</strong>
                                        <span class="summary-value" style="color: #ffffff !important; font-size: 14px; margin-left: 10px;">{$soa->records_count}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <strong class="summary-label" style="color: #b3b3b3 !important; font-size: 14px;">Total Amount:</strong>
                                        <span class="summary-amount" style="color: #4ade80 !important; font-size: 18px; font-weight: 600; margin-left: 10px;">{$currency} {$totalAmount}</span>
                                    </td>
                                </tr>
                                {$paymentTermsHtml}
                            </table>
                            
                            <p class="email-text" style="color: #e5e5e5 !important; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                                A PDF copy of your statement is attached. You may also sign in to your account to view the latest details online.
                            </p>
                            
                            {$attachmentNoticeHtml}
                            
                            <!-- Action Buttons -->
                            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 30px 0;">
                                <tr>
                                    <td align="center">
                                        <table cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                <td style="padding: 0 8px;">
                                                    <a href="{$loginUrl}" style="display: inline-block; background-color: #ffffff !important; color: #1a1a1a !important; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);">Sign in to view SOA</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <p class="email-text-gray" style="color: #b3b3b3 !important; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0; padding-top: 20px; border-top: 1px solid #4a4a4a !important;">
                                If you have any questions or concerns regarding this statement, please contact our Accounts Receivable department.
                            </p>
                            
                            <p class="email-text-gray" style="color: #b3b3b3 !important; font-size: 14px; line-height: 1.6; margin: 10px 0 0 0;">
                                Thank you for your business.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td class="footer-bg" style="background-color: #252525 !important; padding: 20px 30px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #4a4a4a !important;">
                            <p class="email-text-gray" style="color: #b3b3b3 !important; font-size: 12px; margin: 0 0 8px 0;">
                                <strong style="color: #ffffff !important;">The Laguna Creamery Inc.</strong>
                            </p>
                            <p class="email-text-light" style="color: #999999 !important; font-size: 11px; margin: 0;">
                                This is an automated email. Please do not reply to this message.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
    <!--[if mso]>
            </td>
        </tr>
    </table>
    <![endif]-->
</body>
</html>
HTML;

        return $html;
    }

    /**
     * Generate PDF attachment from SOA print view
     *
     * @param StatementOfAccount $soa
     * @return string|null Path to generated PDF file or null on failure
     */
    private function generatePDFAttachment(StatementOfAccount $soa): ?string
    {
        try {
            // Load SOA with items
            $soa->load('items');
            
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
            
            // Prepare data for the print view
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

            // Get logo data URL
            $logoDataUrl = $this->getLogoDataUrl();

            // Render the print view to HTML
            $html = View::make('billingInfo.print', [
                'soa' => $soaObject,
                'invoices' => $invoices,
                'period' => [
                    'from' => $soa->date_from->format('Y-m-d'),
                    'to' => $soa->date_to->format('Y-m-d'),
                ],
                'autoPrint' => false,
                'logoDataUrl' => $logoDataUrl,
            ])->render();

            // Try to use DomPDF if available
            if (class_exists(\Barryvdh\DomPDF\Facade\Pdf::class)) {
                try {
                    // Load PDF with options for better rendering
                    $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadHTML($html);
                    $pdf->setPaper('A4', 'portrait');
                    
                    // Set DomPDF options via the underlying DomPDF instance
                    $dompdf = $pdf->getDomPDF();
                    if ($dompdf) {
                        $options = $dompdf->getOptions();
                        $options->set('isRemoteEnabled', true); // Enable remote images (logo from data URL)
                        $options->set('isHtml5ParserEnabled', true); // Enable HTML5 parser
                        $options->set('isPhpEnabled', false); // Disable PHP for security
                        $options->set('defaultFont', 'Arial'); // Set default font
                        $options->set('chroot', [
                            base_path('public'),
                            storage_path('app/public'),
                            base_path(),
                        ]);
                    }
                    
                    $tempPath = storage_path('app/temp/soa_' . $soa->id . '_' . time() . '.pdf');
                    
                    // Ensure temp directory exists
                    $tempDir = dirname($tempPath);
                    if (!is_dir($tempDir)) {
                        mkdir($tempDir, 0755, true);
                    }
                    
                    $pdf->save($tempPath);
                    
                    if (file_exists($tempPath) && filesize($tempPath) > 0) {
                        Log::info("PDF generated successfully for SOA", [
                            'soa_id' => $soa->id,
                            'pdf_path' => $tempPath,
                            'file_size' => filesize($tempPath),
                        ]);
                        return $tempPath;
                    } else {
                        Log::warning("PDF file was created but is empty", [
                            'soa_id' => $soa->id,
                            'temp_path' => $tempPath,
                        ]);
                    }
                } catch (\Exception $e) {
                    Log::warning("DomPDF generation failed, trying fallback", [
                        'soa_id' => $soa->id,
                        'error' => $e->getMessage(),
                        'trace' => substr($e->getTraceAsString(), 0, 500), // Limit trace length
                    ]);
                }
            }

            // Fallback: Try using wkhtmltopdf if available via shell command
            if (shell_exec('which wkhtmltopdf') || shell_exec('where wkhtmltopdf')) {
                $tempHtmlPath = storage_path('app/temp/soa_' . $soa->id . '_' . time() . '.html');
                $tempPdfPath = storage_path('app/temp/soa_' . $soa->id . '_' . time() . '.pdf');
                
                // Ensure temp directory exists
                $tempDir = dirname($tempHtmlPath);
                if (!is_dir($tempDir)) {
                    mkdir($tempDir, 0755, true);
                }
                
                file_put_contents($tempHtmlPath, $html);
                
                $wkhtmltopdfCmd = shell_exec('which wkhtmltopdf') ?: shell_exec('where wkhtmltopdf');
                $wkhtmltopdfCmd = trim($wkhtmltopdfCmd);
                // On Windows, try common install paths if not found in PATH
                if (!$wkhtmltopdfCmd) {
                    $commonPaths = [
                        'C:\\\\Program Files\\\\wkhtmltopdf\\\\bin\\\\wkhtmltopdf.exe',
                        'C:\\\\Program Files (x86)\\\\wkhtmltopdf\\\\bin\\\\wkhtmltopdf.exe',
                    ];
                    foreach ($commonPaths as $p) {
                        if (file_exists($p)) {
                            $wkhtmltopdfCmd = $p;
                            break;
                        }
                    }
                }
                
                $command = escapeshellcmd($wkhtmltopdfCmd) . ' --page-size A4 --orientation Portrait ' . 
                          escapeshellarg($tempHtmlPath) . ' ' . escapeshellarg($tempPdfPath) . ' 2>&1';
                
                exec($command, $output, $returnCode);
                
                @unlink($tempHtmlPath); // Clean up HTML file
                
                if ($returnCode === 0 && file_exists($tempPdfPath)) {
                    return $tempPdfPath;
                }
            }

            // If no PDF library is available, log warning and continue without attachment
            Log::warning('No PDF library available for SOA attachment', [
                'soa_id' => $soa->id,
                'message' => 'Email will be sent without PDF attachment. Please install DomPDF or wkhtmltopdf.',
            ]);

            return null;

        } catch (\Exception $e) {
            Log::error('Failed to generate PDF attachment for SOA', [
                'soa_id' => $soa->id,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Embed logo as inline attachment in email
     *
     * @param PHPMailer $mail
     * @return string|null Content-ID if successful, null otherwise
     */
    private function embedLogoInEmail(PHPMailer $mail): ?string
    {
        $logoPath = 'logo/TLCI.jpg';

        if (!Storage::disk('public')->exists($logoPath)) {
            Log::warning('Logo file not found for email embedding', [
                'logo_path' => $logoPath,
            ]);
            return null;
        }

        try {
            $cid = 'tlci_logo_' . uniqid();
            
            // Try using file path first
            try {
                $fullPath = Storage::disk('public')->path($logoPath);
                if (file_exists($fullPath) && $mail->addEmbeddedImage($fullPath, $cid, 'TLCI_Logo.jpg', 'base64', 'image/jpeg')) {
                    return $cid;
                }
            } catch (\Throwable $pathException) {
                // If path method fails, try using file contents
                Log::debug('Failed to use path method, trying file contents', [
                    'error' => $pathException->getMessage(),
                ]);
            }
            
            // Fallback: use file contents with addStringEmbeddedImage
            $contents = Storage::disk('public')->get($logoPath);
            if ($contents && $mail->addStringEmbeddedImage($contents, $cid, 'TLCI_Logo.jpg', 'base64', 'image/jpeg')) {
                return $cid;
            }
            
            return null;
        } catch (\Throwable $e) {
            Log::warning('Failed to embed logo in email', [
                'error' => $e->getMessage(),
                'trace' => substr($e->getTraceAsString(), 0, 500),
            ]);
            return null;
        }
    }

    /**
     * Get logo data URL for PDF generation
     *
     * @return string|null
     */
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

