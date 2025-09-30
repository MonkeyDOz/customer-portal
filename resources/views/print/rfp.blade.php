<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Request For Payment</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            font-size: 11px; 
            margin: 30px;
            line-height: 1.2;
        }
        
        .document-container {
            border: 1px solid #000;
            padding: 10px;
            max-width: 700px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            margin-bottom: 25px;
        }
        
        .logo {
            width: 70px;
            height: auto;
            margin: 0 auto 5px;
            border: none;
        }
        
        .logo img {
            max-width: 58px;
            max-height: 58px;
            border-radius: 50%;
        }
        
        .company-name {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 15px;
            letter-spacing: 1px;
        }
        
        .document-title {
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        
        .form-section {
            margin-bottom: 20px;
        }
        
        .form-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
        }
        
        .form-left {
            flex: 1;
            display: flex;
            align-items: center;
        }
        
        .form-right {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: flex-end;
        }
        
        .form-label { 
            width: 100px; 
            font-weight: normal;
        }
        
        .form-underline {
            border-bottom: 1px solid #000;
            flex: 1;
            min-width: 120px;
            display: inline-block;
        }
        
        .form-underline-right {
            border-bottom: 1px solid #000;
            min-height: 18px;
            min-width: 120px;
            padding: 2px 5px;
        }
        
        .main-table {
            width: 100%;
            border: 1px solid #000;
            border-collapse: collapse;
        }
        
        .main-table th, .main-table td {
            border: 1px solid #000;
            padding: 6px;
            font-size: 11px;
        }
        
        .particulars-col {
            width: 70%;
        }
        
        .amount-col {
            text-align: right;
        }
        
        .particulars-content {
            min-height: 100px;
            padding: 5px;
        }
        
        .amount-content {
            min-height: 100px;
            padding: 5px;
            text-align: right;
        }
        
        .signature-row {
            width: 100%;
            border-collapse: collapse;
        }
        
        .signature-row td {
            border: 1px solid #000;
            padding: 8px;
            vertical-align: bottom;
            text-align: center;
            height: 60px;
        }
        
        .total-cell {
            width: 25%;
            text-align: left;
            vertical-align: bottom;
        }
        
        .signature-cell {
            width: 25%;
        }
        
        .signature-line {
            border-bottom: 1px solid #000;
            height: 25px;
            margin-bottom: 5px;
        }
        
        .signature-label {
            font-size: 10px;
            margin-bottom: 2px;
        }
        
        .signature-title {
            font-size: 9px;
            color: #666;
        }
        
        /* Print-specific styles */
        @media print {
            body { 
                margin: 0; 
                font-size: 10px; 
            }
            
            .document-container {
                border: 2px solid #000;
                padding: 15px;
                margin: 0;
            }
            
            .logo {
                width: 50px;
                height: 50px;
                margin-bottom: 10px;
            }
            
            .company-name {
                font-size: 12px;
                margin-bottom: 10px;
            }
            
            .document-title {
                font-size: 11px;
                margin-bottom: 15px;
            }
            
            .form-section {
                margin-bottom: 15px;
            }
            
            .form-row {
                margin-bottom: 6px;
            }
            
            .main-table th,
            .main-table td {
                padding: 6px;
            }
            
            .signature-row td {
                padding: 6px;
                height: 50px;
            }
            
            /* Hide print buttons when printing */
            div[onclick] { 
                display: none !important; 
            }
            
            /* Ensure proper page breaks */
            .document-container {
                page-break-inside: avoid;
            }
            
            /* Optimize for A4 paper */
            @page { 
                size: A4; 
                margin: 1cm; 
            }
        }
    </style>
    <script>
        function printDocument() {
            const buttons = document.querySelectorAll("div[onclick]");
            buttons.forEach(btn => btn.style.display = "none");
            window.print();
            setTimeout(() => {
                buttons.forEach(btn => btn.style.display = "block");
            }, 1000);
        }
        
        function downloadPDF() {
            const buttons = document.querySelectorAll("div[onclick]");
            buttons.forEach(btn => btn.style.display = "none");
            const htmlContent = document.documentElement.outerHTML;
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = 'financial_request_{{$financialRequest->doc_number ?? "unknown"}}_RFP.html';
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            setTimeout(() => {
                URL.revokeObjectURL(downloadLink.href);
                buttons.forEach(btn => btn.style.display = "block");
            }, 1000);
        }
        
        @if(isset($isDownload) && $isDownload)
        window.onload = function() {
            setTimeout(function() {
                downloadPDF();
            }, 1000);
        };
        @endif
    </script>
</head>
<body>
 
    <div class="document-container">
        <div class="header">
            <div class="logo">
                <div style="font-size: 8px; text-align: center; font-weight: bold;">LOGO</div>
            </div>
            <div class="company-name">{{ strtoupper($financialRequest->company ?? 'Company Name') }}</div>
            <div class="document-title">REQUEST FOR PAYMENT</div>
        </div>
        
        <div class="form-section">
            <div class="form-row">
                <div class="form-left">
                    <span class="form-label">Payee:</span>
                    <span class="form-underline">{{ $financialRequest->payee ?? '' }}</span>
                </div>
                <div class="form-right">
                    <span class="form-label">Date:</span>
                    <span class="form-underline-right">{{ $financialRequest->doc_date ?? '' }}</span>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-left">
                    <span class="form-label">Department:</span>
                    <span class="form-underline">{{ $financialRequest->cost_center ?? '' }}</span>
                </div>
                <div class="form-right">
                    <span class="form-label">Cost Center:</span>
                    <span class="form-underline-right">{{ $financialRequest->cost_center ?? '' }}</span>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-left">
                    <span class="form-underline" style="margin-left: 90px;"></span>
                </div>
                <div class="form-right">
                    <span class="form-label">RFP #:</span>
                    <span class="form-underline-right">{{ $financialRequest->doc_number ?? '' }}</span>
                </div>
            </div>
        </div>
        
        <table class="main-table">
            <thead>
                <tr>
                    <th class="particulars-col">PARTICULARS</th>
                    <th class="amount-col">AMOUNT</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="particulars-col">
                        <div class="particulars-content">
                            @if($items && count($items) > 0)
                                @foreach($items as $item)
                                    <div style="margin-bottom: 5px;">
                                        {{ $item->description ?? '' }}
                                    </div>
                                @endforeach
                            @endif
                        </div>
                    </td>
                    <td class="amount-col" style="position: relative;">
                        <div class="amount-content">
                            @if($items && count($items) > 0)
                                @foreach($items as $item)
                                    <div style="margin-bottom: 5px;">₱{{ number_format($item->net_payable_amount ?? $item->amount ?? 0, 2) }}</div>
                                @endforeach
                            @endif
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>

        <table class="total-row">
            <tr>
                <td class="total-cell">
                    <div style="height: 100%; display: flex; align-items: flex-end; margin-left: 100px;">
                        <span style="font-weight: bold;">Total:</span>
                    </div>
                </td>
                <td class="signature-cell">
                    <div style="font-weight: bold; font-size: 16px; margin-bottom: 10px; text-align: right; margin-left: 100px;">
                        ₱{{ number_format($items->sum('net_payable_amount'), 2) }}
                    </div>
                </td>
            </tr>
        </table>
        
        <!-- Signature rows -->
        <table class="signature-row">
            <tr>
                <td>
                    <div class="signature-line"></div>
                    Prepared By: {{ $financialRequest->createdBy->display_name ?? $financialRequest->payee ?? '' }}
                </td>
                <td>
                    <div class="signature-line"></div>
                    Cost Center Head:
                </td>
                <td>
                    <div class="signature-line"></div>
                    Accounting:
                </td>
            </tr>
        </table>
        
        <!-- Second row for remaining approvers -->
        <table class="signature-row">
            <tr>
                <td></td>
                <td>
                    <div class="signature-line"></div>
                    Accounting:
                </td>
                <td>
                    <div class="signature-line"></div>
                    Controller:
                </td>
                <td>
                    <div class="signature-line"></div>
                    Cashier:
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
