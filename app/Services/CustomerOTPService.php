<?php

namespace App\Services;

use App\Models\CustomerAccount;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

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
use PHPMailer\PHPMailer\Exception as PHPMailerException;

class CustomerOTPService
{
    /**
     * Generate a 6-digit random OTP
     *
     * @return string
     */
    public function generateOTP(): string
    {
        return str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
    }

    /**
     * Send OTP email to customer
     *
     * @param CustomerAccount $customer
     * @param string $otp
     * @return array{success: bool, message: string}
     */
    public function sendOTPEmail(CustomerAccount $customer, string $otp): array
    {
        try {
            // Validate customer email
            if (!$customer->email || empty(trim($customer->email))) {
                Log::error('Customer email is missing', [
                    'customer_id' => $customer->id,
                    'bp_code' => $customer->bp_code,
                ]);
                return [
                    'success' => false,
                    'message' => 'Customer email address is not available.',
                ];
            }

            if (!class_exists(\PHPMailer\PHPMailer\PHPMailer::class)) {
                Log::error('PHPMailer is not installed or not autoloadable.', [
                    'customer_id' => $customer->id,
                    'bp_code' => $customer->bp_code,
                ]);
                return [
                    'success' => false,
                    'message' => 'Email engine not installed. Please contact the administrator.',
                ];
            }

            try {
                $mail = new PHPMailer(true);
            } catch (\Throwable $e) {
                Log::error('Failed to instantiate PHPMailer', [
                    'customer_id' => $customer->id,
                    'error' => $e->getMessage(),
                ]);
                return [
                    'success' => false,
                    'message' => 'Failed to initialize email service. Please contact the administrator.',
                ];
            }
            
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;
            $mail->Username = 'tlcreameryinc@gmail.com';
            $mail->Password = 'rzwy pxlf pffl twzd';
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = 587;
            $mail->CharSet = 'UTF-8';
            $mail->Encoding = 'base64';
            $mail->SMTPDebug = 0;
            $mail->Debugoutput = function($str, $level) {
                Log::debug("PHPMailer Debug", ['level' => $level, 'message' => $str]);
            };

            // Set proper encoding
            $mail->setLanguage('en');
            
            $mail->setFrom('tlcreameryinc@gmail.com', 'The Laguna Creamery Inc. (No-Reply)');
            // Use the same email for reply-to to avoid delivery issues
            $mail->addReplyTo('tlcreameryinc@gmail.com', 'TLCI Accounts Receivable (Do Not Reply)');
            
            // Escape customer name for email address
            $customerEmailName = htmlspecialchars($customer->customer_name ?? 'Customer', ENT_QUOTES, 'UTF-8');
            $mail->addAddress($customer->email, $customerEmailName);

            // Embed logo as inline attachment (optional, continue even if it fails)
            $logoCid = null;
            try {
                $logoCid = $this->embedLogoInEmail($mail);
            } catch (\Throwable $logoError) {
                Log::warning('Failed to embed logo, continuing without logo', [
                    'error' => $logoError->getMessage(),
                ]);
            }

            // Prepare email content
            $subject = "OTP Verification - Statement of Account Access";
            $htmlBody = $this->buildOTPEmailBody($customer, $otp, $logoCid);
            
            // Create plain text version
            $plainTextBody = "Dear " . ($customer->customer_name ?? 'Customer') . ",\n\n";
            $plainTextBody .= "You have requested to access your Statement of Account. Please use the following One-Time Password (OTP) to verify your identity:\n\n";
            $plainTextBody .= "Your OTP Code: " . $otp . "\n\n";
            $plainTextBody .= "This OTP is valid for a limited time. Please enter it in the verification form to access your Statement of Account.\n\n";
            $plainTextBody .= "Security Notice: If you did not request this OTP, please ignore this email or contact our support team immediately.\n\n";
            $plainTextBody .= "Thank you for your business.\n\n";
            $plainTextBody .= "The Laguna Creamery Inc.";

            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body = $htmlBody;
            $mail->AltBody = $plainTextBody;

            // Add headers for better deliverability
            $mail->addCustomHeader('X-Priority', '1');
            $mail->addCustomHeader('X-MSMail-Priority', 'High');
            $mail->addCustomHeader('Importance', 'High');
            $mail->addCustomHeader('X-Auto-Response-Suppress', 'OOF, DR, RN, NRN, AutoReply');
            $mail->addCustomHeader('Organization', 'The Laguna Creamery Inc.');
            $mail->addCustomHeader('List-Unsubscribe', '<mailto:tlcreameryinc@gmail.com>');
            $mail->addCustomHeader('Precedence', 'bulk');

            $mail->send();

            // Get message ID if available
            $messageId = $mail->getLastMessageID();

            Log::info("OTP email sent successfully", [
                'customer_id' => $customer->id,
                'bp_code' => $customer->bp_code,
                'email' => $customer->email,
                'message_id' => $messageId,
                'subject' => $subject,
            ]);

            return [
                'success' => true,
                'message' => "OTP sent successfully to {$customer->email}",
            ];

        } catch (\Throwable $e) {
            $errorType = get_class($e);
            $isPHPMailerException = $e instanceof PHPMailerException;
            
            Log::error("Failed to send OTP email", [
                'customer_id' => $customer->id,
                'bp_code' => $customer->bp_code,
                'email' => $customer->email,
                'error' => $e->getMessage(),
                'error_type' => $errorType,
                'error_code' => $e->getCode(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'is_phpmailer_exception' => $isPHPMailerException,
            ]);

            return [
                'success' => false,
                'message' => 'Failed to send email: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Build HTML email body for OTP notification
     *
     * @param CustomerAccount $customer
     * @param string $otp
     * @param string|null $logoCid
     * @return string
     */
    private function buildOTPEmailBody(CustomerAccount $customer, string $otp, ?string $logoCid = null): string
    {
        // Escape all variables to prevent HTML/email issues
        $customerName = htmlspecialchars($customer->customer_name ?? 'Customer', ENT_QUOTES, 'UTF-8');
        $otpCode = htmlspecialchars($otp, ENT_QUOTES, 'UTF-8');

        // Build logo HTML using CID if available
        $logoHtml = '';
        if ($logoCid) {
            $logoCidEscaped = htmlspecialchars($logoCid, ENT_QUOTES, 'UTF-8');
            $logoHtml = '<img src="cid:' . $logoCidEscaped . '" alt="TLCI Logo" style="max-width: 60px; max-height: 60px; vertical-align: middle; margin-right: 10px; display: inline-block;">';
        }

        $html = <<<HTML
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <meta name="supported-color-schemes" content="light dark">
    <title>OTP Verification</title>
    <style type="text/css">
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
        .otp-box {
            background-color: #3a3a3a !important;
            border: 2px solid #ffffff !important;
            border-radius: 8px !important;
            padding: 20px !important;
            text-align: center !important;
            margin: 20px 0 !important;
        }
        .otp-code {
            font-size: 32px !important;
            font-weight: 700 !important;
            color: #4ade80 !important;
            letter-spacing: 8px !important;
            font-family: 'Courier New', monospace !important;
        }
        .footer-bg {
            background-color: #252525 !important;
        }
    </style>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif; background-color: #1a1a1a !important; color: #ffffff !important;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a1a !important; padding: 20px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" border="0" class="email-body" style="background-color: #2d2d2d !important; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.3); max-width: 600px;">
                    <!-- Header -->
                    <tr>
                        <td style="background-color: #1a1a1a !important; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a1a !important;">
                                <tr>
                                    <td style="padding: 30px; text-align: center; background-color: #1a1a1a !important;">
                                        <h1 style="color: #ffffff !important; margin: 0; font-size: 24px; font-weight: 600; font-family: Arial, sans-serif;">OTP Verification</h1>
                                        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 8px;">
                                            <tr>
                                                <td align="center" style="vertical-align: middle;">
                                                    {$logoHtml}
                                                    <span style="color: #ffffff !important; font-size: 14px; vertical-align: middle; font-family: Arial, sans-serif;">The Laguna Creamery Inc.</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 30px; background-color: #2d2d2d !important;">
                            <p class="email-text" style="color: #e5e5e5 !important; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                Dear <strong style="color: #ffffff !important;">{$customerName}</strong>,
                            </p>
                            
                            <p class="email-text" style="color: #e5e5e5 !important; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                You have requested to access your Statement of Account. Please use the following One-Time Password (OTP) to verify your identity:
                            </p>
                            
                            <!-- OTP Box -->
                            <div class="otp-box" style="background-color: #3a3a3a !important; border: 2px solid #ffffff !important; border-radius: 8px !important; padding: 20px !important; text-align: center !important; margin: 20px 0 !important;">
                                <p style="color: #b3b3b3 !important; font-size: 14px; margin: 0 0 10px 0;">Your OTP Code:</p>
                                <p class="otp-code" style="font-size: 32px !important; font-weight: 700 !important; color: #4ade80 !important; letter-spacing: 8px !important; font-family: 'Courier New', monospace !important; margin: 0;">{$otpCode}</p>
                            </div>
                            
                            <p class="email-text" style="color: #e5e5e5 !important; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                                This OTP is valid for a limited time. Please enter it in the verification form to access your Statement of Account.
                            </p>
                            
                            <p class="email-text" style="color: #b3b3b3 !important; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0; padding-top: 20px; border-top: 1px solid #4a4a4a !important;">
                                <strong style="color: #ffffff !important;">Security Notice:</strong> If you did not request this OTP, please ignore this email or contact our support team immediately.
                            </p>
                            
                            <p class="email-text" style="color: #b3b3b3 !important; font-size: 14px; line-height: 1.6; margin: 10px 0 0 0;">
                                Thank you for your business.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td class="footer-bg" style="background-color: #252525 !important; padding: 20px 30px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #4a4a4a !important;">
                            <p style="color: #b3b3b3 !important; font-size: 12px; margin: 0 0 8px 0;">
                                <strong style="color: #ffffff !important;">The Laguna Creamery Inc.</strong>
                            </p>
                            <p style="color: #999999 !important; font-size: 11px; margin: 0;">
                                This is an automated email. Please do not reply to this message.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
HTML;

        return $html;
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
            ]);
            return null;
        }
    }
}
