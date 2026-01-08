<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Statement of Account - {{ $soa->customer_code }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #000;
            padding: 20px;
        }
        
        .header {
            width: 100%;
            margin-bottom: 30px;
        }
        
        .header-table {
            width: 100%;
            border-collapse: collapse;
            border: none;
        }
        
        .header-table td {
            border: none;
            padding: 0;
        }
        
        .header-left {
            width: 60%;
            vertical-align: top;
            border: none;
        }
        
        .header-left-content {
            display: inline-block;
            vertical-align: middle;
        }
        
        .header-right {
            width: 40%;
            vertical-align: top;
            text-align: right;
            border: none;
        }
        
        .logo {
            width: 90px;
            height: 90px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .logo img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }
        
        .company-info h1 {
            font-size: 24px;
            margin-bottom: 5px;
        }
        
        .company-info p {
            font-size: 11px;
            margin: 2px 0;
        }
        
        .header-right h2 {
            font-size: 20px;
            margin-bottom: 10px;
        }
        
        .header-right p {
            font-size: 10px;
            margin: 2px 0;
        }
        
        .customer-section {
            width: 100%;
            margin-bottom: 30px;
        }
        
        .customer-section-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 20px 0;
        }
        
        .customer-info,
        .soa-info {
            border: none;
            padding: 15px;
            width: 50%;
            vertical-align: top;
        }
        
        .customer-info h3,
        .soa-info h3 {
            font-size: 14px;
            margin-bottom: 10px;
            border-bottom: 2px solid #000;
            padding-bottom: 5px;
        }
        
        .customer-info p,
        .soa-info p {
            font-size: 11px;
            margin: 5px 0;
        }
        
        .table-container {
            margin-bottom: 30px;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        
        th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
        }
        
        th {
            background-color: #f0f0f0;
            font-weight: bold;
            font-size: 11px;
        }
        
        td {
            font-size: 10px;
        }
        
        .text-right {
            text-align: right;
        }
        
        .text-center {
            text-align: center;
        }
        
        .total-row {
            font-weight: bold;
            background-color: #f9f9f9;
        }
        
        .reminders {
            border: 1px solid #000;
            padding: 15px;
            margin-bottom: 30px;
        }
        
        .reminders h3 {
            font-size: 14px;
            margin-bottom: 10px;
            border-bottom: 2px solid #000;
            padding-bottom: 5px;
        }
        
        .reminders ol {
            margin-left: 20px;
            font-size: 10px;
        }
        
        .reminders li {
            margin-bottom: 8px;
        }
        
        .aging-summary {
            border: 1px solid #000;
            padding: 15px;
        }
        
        .aging-summary h3 {
            font-size: 14px;
            margin-bottom: 10px;
            border-bottom: 2px solid #000;
            padding-bottom: 5px;
        }
        
        .aging-table {
            width: 100%;
        }
        
        .aging-table th,
        .aging-table td {
            border: 1px solid #000;
            padding: 5px;
            text-align: left;
            font-size: 10px;
        }
        
        .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 120px;
            color: rgba(0, 0, 0, 0.1);
            z-index: -1;
            font-weight: bold;
        }
        
        @media print {
            body {
                padding: 0;
            }
            
            .watermark {
                display: block;
            }
            
            .no-print {
                display: none !important;
            }
            
            .total-row {
                background-color: #f9f9f9 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            
            th {
                background-color: #f0f0f0 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        }
    </style>
    
    @php
        $autoPrint = $autoPrint ?? true;
    @endphp
    @if($autoPrint)
        <script>
            // Auto-trigger print dialog when page loads
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 250);
            };
        </script>
    @endif
</head>
<body>
@php
    $period = $period ?? ['from' => null, 'to' => null];
    $asOfDate = $period['to'] ? \Carbon\Carbon::parse($period['to'])->format('m/d/Y') : date('m/d/Y');
    $periodLabel = ($period['from'] && $period['to'])
        ? \Carbon\Carbon::parse($period['from'])->format('m/d/Y') . ' - ' . \Carbon\Carbon::parse($period['to'])->format('m/d/Y')
        : null;
@endphp
    <div class="watermark">PAGE 1</div>
    
    <table class="header-table">
        <tr>
            <td class="header-left">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="width: 90px; vertical-align: middle; padding-right: 20px;">
                            <div class="logo">
                                @if(!empty($logoDataUrl))
                                    <img src="{{ $logoDataUrl }}" alt="TLCI Logo" style="max-width: 90px; max-height: 90px;">
                                @else
                                    <div style="font-weight:bold;text-align:center;width:90px;">THE LAGUNA CREAMERY, INC.</div>
                                @endif
                            </div>
                        </td>
                        <td style="vertical-align: middle;">
                            <div class="company-info">
                                <h1>THE LAGUNA CREAMERY, INC.</h1>
                                <p>Brgy Masaya, Bay, Laguna</p>
                                <p>Tel No. (049) 559-8070 Local 210</p>
                                <p>VAT REG. TIN: 007-670-493-00000</p>
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
            <td class="header-right">
                <h2>STATEMENT OF ACCOUNT</h2>
                <p><strong>AS OF DATE:</strong> {{ $asOfDate }}</p>
                <p><strong>PAYMENT TERMS:</strong> {{ $soa->payment_terms ?? 'NET 30' }}</p>
                <p>Page 1 of 1</p>
            </td>
        </tr>
    </table>
    
    <table class="customer-section-table">
        <tr>
            <td class="customer-info">
                <h3>CUSTOMER INFORMATION</h3>
                <p><strong>CUSTOMER NAME:</strong> {{ $soa->customer_name ?? 'N/A' }}</p>
                <p><strong>CUSTOMER CODE:</strong> {{ $soa->customer_code }}</p>
                <p><strong>TIN:</strong> {{ $soa->customer_tin ?? 'N/A' }}</p>
                <p><strong>ADDRESS:</strong> {{ $soa->customer_address ?? 'N/A' }}</p>
                <p><strong>BUSINESS STYLE:</strong> {{ $soa->business_style ?? 'N/A' }}</p>

            </td>
            <td class="soa-info">
                <h3>STATEMENT DETAILS</h3>
                <p><strong>AS OF DATE:</strong> {{ $asOfDate }}</p>
                @if($periodLabel)
                    <p><strong>STATEMENT PERIOD:</strong> {{ $periodLabel }}</p>
                @endif
                <p><strong>PAYMENT TERMS:</strong> {{ $soa->payment_terms ?? 'NET 30' }}</p>
            </td>
        </tr>
    </table>
    
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>DOCUMENT DATE</th>
                    <th>DUE DATE</th>
                    <th>SALES INVOICE NUMBER</th>
                    <th>PO NUMBER</th>
                    <th class="text-right">AMOUNT</th>
                    <th>REMARKS</th>
                </tr>
            </thead>
            <tbody>
                @php
                    $total = 0;
                @endphp
                @if(isset($invoices) && count($invoices) > 0)
                    @foreach($invoices as $invoice)
                        @php
                            $total += $invoice->amount;
                        @endphp
                        <tr>
                            <td>{{ $invoice->document_date ? date('m/d/Y', strtotime($invoice->document_date)) : '-' }}</td>
                            <td>{{ $invoice->due_date ? date('m/d/Y', strtotime($invoice->due_date)) : '-' }}</td>
                            <td>{{ $invoice->sales_invoice_number ?? $invoice->document_number ?? '-' }}</td>
                            <td>{{ $invoice->po_number ?? '-' }}</td>
                            <td class="text-right">{{ number_format($invoice->amount, 2) }}</td>
                            <td>{{ $invoice->remarks ?? '-' }}</td>
                        </tr>
                    @endforeach
                @else
                    <tr>
                        <td colspan="6" class="text-center">No invoices found</td>
                    </tr>
                @endif
                <tr class="total-row">
                    <td colspan="4"><strong>TOTAL</strong></td>
                    <td class="text-right"><strong>{{ number_format($total, 2) }}</strong></td>
                    <td></td>
                </tr>
            </tbody>
        </table>
    </div>
    
    <div class="reminders">
        <h3>REMINDERS</h3>
        <ol>
            <li>If no complaint is received within 5 days of issuance of Statement of Account, this will be considered conclusively correct and final.</li>
            <li>For inquiries and other concerns, you may email us at accounting.AR@creameryinc.com.ph or call us at Tel No. (049) 559-8070 Local 210.</li>
            <li>Kindly settle your payment thru BPI Bills Payment. Search for TLC as biller name and as for the reference number, use the last 8 digits of your BP Code (found on top, BILL TO section) + 8-digit of the Billing Document. Example: 000275123456</li>
            <li>All payments must be made payable to THE LAGUNA CREAMERY, INC.</li>
            <li>For Business accounts, please submit BIR Form 2307 for every payment. Non-submission will be considered outstanding in your account.</li>
            <li>Please ignore the above statement if payment has already been made.</li>
            <li>This SOA is system generated and no signature is required.</li>
        </ol>
    </div>
    
    <div class="aging-summary">
        <h3>AGING SUMMARY</h3>
        <table class="aging-table">
            <thead>
                <tr>
                    <th>CURRENT</th>
                    <th>30 Days</th>
                    <th>60 Days</th>
                    <th>90 Days</th>
                    <th>120 Days</th>
                    <th>150 Days</th>
                    <th>180 Days</th>
                    <th>270 Days</th>
                    <th>360 Days and Over</th>
                    <th>TOTAL</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td><strong>{{ number_format($total, 2) }}</strong></td>
                </tr>
            </tbody>
        </table>
    </div>
</body>
</html>

