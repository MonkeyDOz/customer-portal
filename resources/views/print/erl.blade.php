<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Expense Report (Liquidation)</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 12px; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .company { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
        .date { text-align: right; margin-bottom: 20px; }
        .form-section { margin-bottom: 20px; }
        .form-row { margin-bottom: 10px; }
        .form-label { display: inline-block; width: 150px; font-weight: bold; }
        .form-value { display: inline-block; width: 300px; border-bottom: 1px solid #000; min-height: 20px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #000; padding: 8px; text-align: left; }
        th { background-color: #f0f0f0; font-weight: bold; }
        .total-row { font-weight: bold; background-color: #f0f0f0; }
        .notes { margin-top: 20px; }
        .signatures { margin-top: 40px; }
        .signature-row { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .signature-box { text-align: center; width: 200px; }
        .signature-line { border-bottom: 1px solid #000; margin: 30px 0 10px 0; }
        
        /* Print-specific styles */
        @media print {
            body { margin: 0; font-size: 10px; }
            .header { margin-bottom: 20px; }
            .form-section { margin-bottom: 15px; }
            table { margin: 15px 0; }
            th, td { padding: 4px; font-size: 9px; }
            .signatures { margin-top: 30px; }
            .signature-row { margin-bottom: 15px; }
            .signature-line { margin: 20px 0 8px 0; }
            .page-break { page-break-before: always; }
            
            /* Hide print buttons when printing */
            div[onclick] { display: none !important; }
            
            /* Ensure proper page breaks */
            table { page-break-inside: avoid; }
            .signatures { page-break-inside: avoid; }
            
            /* Optimize for A4 landscape paper */
            @page { 
                size: A4 landscape; 
                margin: 1cm; 
            }
        }
    </style>
    <script>
        function printDocument() {
            // Hide print buttons before printing
            const buttons = document.querySelectorAll("div[onclick]");
            buttons.forEach(btn => btn.style.display = "none");
            
            // Print the document
            window.print();
            
            // Show buttons again after printing
            setTimeout(() => {
                buttons.forEach(btn => btn.style.display = "block");
            }, 1000);
        }
        
        function downloadPDF() {
            // Hide print buttons
            const buttons = document.querySelectorAll("div[onclick]");
            buttons.forEach(btn => btn.style.display = "none");
            
            // Create a blob from the current page content
            const htmlContent = document.documentElement.outerHTML;
            const blob = new Blob([htmlContent], { type: 'text/html' });
            
            // Create download link
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = 'financial_request_{{$financialRequest->doc_number ?? "unknown"}}_ERL.html';
            
            // Trigger download
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            
            // Clean up blob URL
            setTimeout(() => {
                URL.revokeObjectURL(downloadLink.href);
            }, 1000);
            
            // Show buttons again
            setTimeout(() => {
                buttons.forEach(btn => btn.style.display = "block");
            }, 2000);
        }
        
        // Auto-print after page loads if download parameter is present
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
 
    <div class="header">
        <div class="company">{{ $financialRequest->company ?? 'Company Name' }}</div>
        <div>EXPENSE REPORT (LIQUIDATION)</div>
    </div>
    
    <div class="date">{{ date('l, F j, Y') }}</div>
    
    <div class="form-section">
        <div class="form-row">
            <span class="form-label">Company:</span>
            <span class="form-value">{{ $financialRequest->company ?? '' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Department:</span>
            <span class="form-value">{{ $financialRequest->cost_center ?? '' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Covered Date of Travel:</span>
            <span class="form-value">{{ $financialRequest->doc_date ?? '' }}</span>
        </div>
        <div class="form-row">
            <span class="form-label">Purpose:</span>
            <span class="form-value">{{ $financialRequest->payment_for ?? '' }}</span>
        </div>
    </div>
    
    <table>
        <thead>
            <tr>
                <th>Date of Transaction</th>
                <th>Cost Center</th>
                <th>Invoice No.</th>
                <th>Supplier/Store Name</th>
                <th>Description</th>
                <th>Marketing And Advertising</th>
                <th>Meal Expenses</th>
                <th>Meeting And Conference</th>
                <th>Office and Other Supplies</th>
                <th>Other travel expense</th>
                <th>Representation And Entertainment</th>
                <th>Training & Seminars</th>
                <th>Transportation & Travel</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            @if($items && count($items) > 0)
                @foreach($items as $item)
                    <tr>
                        <td>{{ $item->invoice_date ?? '' }}</td>
                        <td>{{ $financialRequest->cost_center ?? '' }}</td>
                        <td>{{ $item->invoice_number ?? '' }}</td>
                        <td>{{ $item->supplier_name ?? '' }}</td>
                        <td>{{ $item->description ?? '' }}</td>
                        @php
                            $categoryCode = $item->category ?? '';
                            $amount = (float)($item->amount ?? 0);
                            
                            // Initialize all columns as empty
                            $marketingAdv = '';
                            $mealExpenses = '';
                            $meetingConf = '';
                            $officeSupplies = '';
                            $otherTravel = '';
                            $repEntertainment = '';
                            $trainingSeminars = '';
                            $transportation = '';
                            
                            // Categorize based on category codes
                            switch($categoryCode) {
                                case '6060000190': // Marketing and Advertising
                                case '6060000210':
                                    $marketingAdv = '₱' . number_format($amount, 2);
                                    break;
                                case '6035100050': // Meal Expenses
                                    $mealExpenses = '₱' . number_format($amount * 0.5, 2);
                                    $otherTravel = '₱' . number_format($amount * 0.5, 2);
                                    break;
                                case '6075100000': // Meeting and Conference
                                    $meetingConf = '₱' . number_format($amount, 2);
                                    break;
                                case '6070000010': // Office and Other Supplies
                                    $officeSupplies = '₱' . number_format($amount, 2);
                                    break;
                                case '6085100000': // Representation and Entertainment
                                    $repEntertainment = '₱' . number_format($amount, 2);
                                    break;
                                case '6075100010': // Training and Seminars
                                    $trainingSeminars = '₱' . number_format($amount, 2);
                                    break;
                                case '6035100040': // Transportation and Travel
                                case '6097000130':
                                    $transportation = '₱' . number_format($amount, 2);
                                    break;
                                default: // Insurance and other
                                    $officeSupplies = '₱' . number_format($amount, 2);
                                    break;
                            }
                        @endphp
                        <td>{{ $marketingAdv }}</td>
                        <td>{{ $mealExpenses }}</td>
                        <td>{{ $meetingConf }}</td>
                        <td>{{ $officeSupplies }}</td>
                        <td>{{ $otherTravel }}</td>
                        <td>{{ $repEntertainment }}</td>
                        <td>{{ $trainingSeminars }}</td>
                        <td>{{ $transportation }}</td>
                        <td>₱{{ number_format($amount, 2) }}</td>
                    </tr>
                @endforeach
            @endif
            <tr class="total-row">
                <td colspan="5">Total Disbursements</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>₱{{ number_format($items->sum('amount'), 2) }}</td>
            </tr>
        </tbody>
    </table>
    
    <div class="notes">
        <strong>Explanatory Notes:</strong><br>
        <strong>Date:</strong> Date indicated in the supporting documents.<br>
        <strong>Cost Center:</strong> Cost center where the expenses should be charged.<br>
        <strong>Document Number:</strong> Invoice Number/OR number for each supporting document.<br>
        <strong>Payee:</strong> Name of supplier/vendor who received the cash.<br>
        <strong>Description:</strong> Short text about the transaction.<br>
        <strong>Expense Account:</strong> Identify the type of expense account applicable for each transaction.
    </div>
    
    <div class="signatures">
        <!-- First row: Prepared by and first 2 approvers -->
        <div class="signature-row">
            <div class="signature-box">
                @if($financialRequest->createdBy)
                    <div style="font-size: 8px; color: #0066cc; margin-bottom: 2px;">
                        ✓ Digitally Submitted via DMS
                    </div>
                @endif
                <div class="signature-line"></div>
                <div>Prepared by: {{ $financialRequest->createdBy->display_name ?? $financialRequest->payee ?? '' }}</div>
            </div>
            <div class="signature-box">
                @if(isset($workflowData) && isset($workflowData['processStatus']))
                    @php
                        $costCenterApproved = false;
                        $costCenterApprover = '';
                        foreach($workflowData['approverSteps'] ?? [] as $sequence => $actors) {
                            if($sequence == '2') { // Cost Center Head is sequence 2
                                foreach($actors as $actor) {
                                    $statusKey = "{$sequence}|{$actor['actor_id']}|{$actor['action']}";
                                    $status = $workflowData['processStatus'][$statusKey] ?? '';
                                    if(strtoupper($status) == 'APPROVED' || strtoupper($status) == 'DONE' || strtoupper($status) == 'SUBMIT' || strtoupper($status) == 'SUBMITTED') {
                                        $costCenterApproved = true;
                                        $costCenterApprover = $actor['actor_id'];
                                        break 2;
                                    }
                                }
                            }
                        }
                    @endphp
                    @if($costCenterApproved)
                        <div style="font-size: 8px; color: #0066cc; margin-bottom: 2px;">
                            ✓ Digitally Approved via DMS
                        </div>
                    @endif
                @endif
                <div class="signature-line"></div>
                <div>Cost Center Head{{ $costCenterApprover ? ': ' . $costCenterApprover : '' }}:</div>
            </div>
            <div class="signature-box">
                @if(isset($workflowData) && isset($workflowData['processStatus']))
                    @php
                        $accountingApproved = false;
                        $accountingApprover = '';
                        foreach($workflowData['approverSteps'] ?? [] as $sequence => $actors) {
                            if($sequence == '3') { // Accounting is sequence 3
                                foreach($actors as $actor) {
                                    $statusKey = "{$sequence}|{$actor['actor_id']}|{$actor['action']}";
                                    $status = $workflowData['processStatus'][$statusKey] ?? '';
                                    if(strtoupper($status) == 'APPROVED' || strtoupper($status) == 'DONE' || strtoupper($status) == 'SUBMIT' || strtoupper($status) == 'SUBMITTED') {
                                        $accountingApproved = true;
                                        $accountingApprover = $actor['actor_id'];
                                        break 2;
                                    }
                                }
                            }
                        }
                    @endphp
                    @if($accountingApproved)
                        <div style="font-size: 8px; color: #0066cc; margin-bottom: 2px;">
                            ✓ Digitally Approved via DMS
                        </div>
                    @endif
                @endif
                <div class="signature-line"></div>
                <div>Accounting{{ $accountingApprover ? ': ' . $accountingApprover : '' }}:</div>
            </div>
        </div>
        
        <!-- Second row: Remaining approvers -->
        <div class="signature-row">
            <div class="signature-box">
                @if(isset($workflowData) && isset($workflowData['processStatus']))
                    @php
                        $accounting2Approved = false;
                        $accounting2Approver = '';
                        foreach($workflowData['approverSteps'] ?? [] as $sequence => $actors) {
                            if($sequence == '4') { // Accounting 2 is sequence 4
                                foreach($actors as $actor) {
                                    $statusKey = "{$sequence}|{$actor['actor_id']}|{$actor['action']}";
                                    $status = $workflowData['processStatus'][$statusKey] ?? '';
                                    if(strtoupper($status) == 'APPROVED' || strtoupper($status) == 'DONE' || strtoupper($status) == 'SUBMIT' || strtoupper($status) == 'SUBMITTED') {
                                        $accounting2Approved = true;
                                        $accounting2Approver = $actor['actor_id'];
                                        break 2;
                                    }
                                }
                            }
                        }
                    @endphp
                    @if($accounting2Approved)
                        <div style="font-size: 8px; color: #0066cc; margin-bottom: 2px;">
                            ✓ Digitally Approved via DMS
                        </div>
                    @endif
                @endif
                <div class="signature-line"></div>
                <div>Accounting 2{{ $accounting2Approver ? ': ' . $accounting2Approver : '' }}:</div>
            </div>
            <div class="signature-box">
                @if(isset($workflowData) && isset($workflowData['processStatus']))
                    @php
                        $controllerApproved = false;
                        $controllerApprover = '';
                        foreach($workflowData['approverSteps'] ?? [] as $sequence => $actors) {
                            if($sequence == '5') { // Controller is sequence 5
                                foreach($actors as $actor) {
                                    $statusKey = "{$sequence}|{$actor['actor_id']}|{$actor['action']}";
                                    $status = $workflowData['processStatus'][$statusKey] ?? '';
                                    if(strtoupper($status) == 'APPROVED' || strtoupper($status) == 'DONE' || strtoupper($status) == 'SUBMIT' || strtoupper($status) == 'SUBMITTED') {
                                        $controllerApproved = true;
                                        $controllerApprover = $actor['actor_id'];
                                        break 2;
                                    }
                                }
                            }
                        }
                    @endphp
                    @if($controllerApproved)
                        <div style="font-size: 8px; color: #0066cc; margin-bottom: 2px;">
                            ✓ Digitally Approved via DMS
                        </div>
                    @endif
                @endif
                <div class="signature-line"></div>
                <div>Controller{{ $controllerApprover ? ': ' . $controllerApprover : '' }}:</div>
            </div>
            <div class="signature-box">
                @if(isset($workflowData) && isset($workflowData['processStatus']))
                    @php
                        $cashierApproved = false;
                        $cashierApprover = '';
                        foreach($workflowData['approverSteps'] ?? [] as $sequence => $actors) {
                            if($sequence == '6') { // Cashier is sequence 6
                                foreach($actors as $actor) {
                                    $statusKey = "{$sequence}|{$actor['actor_id']}|{$actor['action']}";
                                    $status = $workflowData['processStatus'][$statusKey] ?? '';
                                    if(strtoupper($status) == 'APPROVED' || strtoupper($status) == 'DONE' || strtoupper($status) == 'SUBMIT' || strtoupper($status) == 'SUBMITTED') {
                                        $cashierApproved = true;
                                        $cashierApprover = $actor['actor_id'];
                                        break 2;
                                    }
                                }
                            }
                        }
                    @endphp
                    @if($cashierApproved)
                        <div style="font-size: 8px; color: #0066cc; margin-bottom: 2px;">
                            ✓ Digitally Approved via DMS
                        </div>
                    @endif
                @endif
                <div class="signature-line"></div>
                <div>Cashier{{ $cashierApprover ? ': ' . $cashierApprover : '' }}:</div>
            </div>
        </div>
    </div>
</body>
</html>
