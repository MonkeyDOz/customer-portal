<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Operational Expenses</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 12px; margin: 15px; }
        
        /* Header layout */
        .header-container { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
        .header-left { display: flex; align-items: center; }
        .logo { width: 80px; height: 80px; border: 2px solid #000; border-radius: 50%; margin-right: 20px; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: bold; font-size: 10px; }
        .company-name { font-size: 18px; font-weight: bold; }
        
        .revolving-fund { width: 200px; }
        .rf-header { background-color: #ffff00; padding: 8px; text-align: center; font-weight: bold; font-size: 12px; border: 1px solid #000; }
        .rf-content { border: 1px solid #000; border-top: none; padding: 8px; }
        .rf-pending { font-size: 10px; margin-bottom: 5px; }
        .rf-item { font-size: 10px; color: red; margin-bottom: 2px; }
        .rf-balance { background-color: #ffff00; padding: 5px; text-align: center; font-weight: bold; border-top: 1px solid #000; margin-top: 5px; }
        
        /* Form section */
        .form-section { margin: 20px 0; }
        .form-row { margin-bottom: 12px; }
        .form-field { display: flex; align-items: center; }
        .form-label { font-weight: bold; margin-right: 10px; min-width: 100px; display: inline-block; }
        .form-line { border-bottom: 2px solid #000; min-width: 400px; display: inline-block; height: 20px; padding: 2px 5px; }
        
        /* Title */
        .title { text-align: center; font-size: 16px; font-weight: bold; margin: 30px 0; }
        
        /* Table styles */
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #000; padding: 5px; text-align: center; font-size: 10px; vertical-align: middle; }
        th { background-color: #ffff99; font-weight: bold; }
        .total-row { font-weight: bold; }
        .total-row td:first-child { text-align: right; }
        
        /* Column highlighting - specific columns with light background */
        tbody td:nth-child(1) { background-color: #f0f8ff !important; } /* CARF No. - Light blue */
        tbody td:nth-child(2) { background-color: #f0f8ff !important; } /* PCV No. - Light blue */
        tbody td:nth-child(3) { background-color: #f0f8ff !important; } /* Invoice Date - Light blue */
        tbody td:nth-child(4) { background-color: #f0f8ff !important; } /* Invoice # - Light blue */
        
        /* Keep headers yellow */
        thead th { background-color: #ffff99 !important; }
        
        /* Signatures */
        .signatures { margin-top: 40px; }
        .signature-row { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .signature-box { text-align: center; width: 200px; }
        .signature-line { border-bottom: 1px solid #000; margin: 30px 0 10px 0; height: 40px; }
        .signature-title { font-weight: bold; margin-bottom: 5px; }
        .signature-name { margin-top: 5px; }
        
        /* Print-specific styles */
        @media print {
            body { margin: 10px; font-size: 11px; }
            .header-container { margin-bottom: 15px; }
            .logo { width: 60px; height: 60px; font-size: 8px; }
            .company-name { font-size: 16px; }
            .revolving-fund { width: 180px; }
            .rf-header, .rf-balance { font-size: 10px; }
            .form-section { margin: 15px 0; }
            .form-line { min-width: 250px; }
            .title { font-size: 14px; margin: 20px 0; }
            table { margin: 15px 0; }
            th, td { padding: 3px; font-size: 8px; }
            .signatures { margin-top: 30px; }
            .signature-row { margin-bottom: 15px; }
            .signature-line { margin: 20px 0 8px 0; height: 30px; }
            .page-break { page-break-before: always; }
            
            /* Hide print buttons when printing */
            div[onclick] { display: none !important; }
            
            /* Optimize for A4 landscape paper */
            @page { 
                size: A4 landscape; 
                margin: 0.5cm; 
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
            downloadLink.download = 'financial_request_{{$financialRequest->doc_number ?? "unknown"}}_ERGR.html';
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
 
    <div class="header-container">
        <div class="header-left">
            <div class="logo">
                {{ $financialRequest->company ?? 'Company Logo' }}
            </div>
            <div class="company-name">{{ $financialRequest->company ?? 'Company Name' }}</div>
        </div>
        <div class="revolving-fund">
            <div class="rf-header">REVOLVING FUND</div>
            <div class="rf-content">
                <div class="rf-pending">PENDING REPLENISHMENT/S:</div>
                <div class="rf-item">RFP# 2025-0307</div>
                <div class="rf-item">RFP# 2025-0315</div>
                <div class="rf-item">RFP# 2025-0316</div>
                <div class="rf-item">RFP# 2025-0330</div>
                <div class="rf-balance">BALANCE<br>P ___________</div>
            </div>
        </div>
    </div>
    
    <div class="form-section">
        <div class="form-row">
            <div class="form-field">
                <span class="form-label">Company:</span>
                <span class="form-line">{{ $financialRequest->company ?? '' }}</span>
            </div>
        </div>
        <div class="form-row">    
            <div class="form-field">
                <span class="form-label">Name:</span>
                <span class="form-line">{{ $financialRequest->payee ?? '' }}</span>
            </div>
        </div>
        <div class="form-row">
            <div class="form-field">
                <span class="form-label">Department:</span>
                <span class="form-line">{{ $financialRequest->cost_center ?? '' }}</span>
            </div>
        </div>
        <div class="form-row">
            <div class="form-field">
                <span class="form-label">Location:</span>
                <span class="form-line">{{ $financialRequest->cost_center ?? '' }}</span>
            </div>
        </div>
    </div>
    
    <div class="title">OPERATIONAL EXPENSES DATE COVERED {{ $financialRequest->doc_date ?? '' }}</div>
    
    <table>
        <thead>
            <tr>
                <th>CARF No.</th>
                <th>PCV No.</th>
                <th>INVOICE DATE</th>
                <th>INVOICE #</th>
                <th>SUPPLIER'S/STORE NAME</th>
                <th>TIN</th>
                <th>ADDRESS</th>
                <th>PARTICULAR</th>
                <th>EXPENSE ACCT</th>
                <th>INPUT VAT</th>
                <th>AMOUNT</th>
                <th>REMARKS</th>
            </tr>
        </thead>
        <tbody>
            @if($items && count($items) > 0)
                @foreach($items as $item)
                    <tr>
                        <td>{{ $item->carf_no ?? $item->reference_number ?? '' }}</td>
                        <td>{{ $item->pcv_no ?? $item->po_number ?? '' }}</td>
                        <td>{{ $item->invoice_date ?? $item->due_date ?? '' }}</td>
                        <td>{{ $item->invoice_number ?? $item->reference_number ?? '' }}</td>
                        <td>{{ $item->supplier_name ?? $item->category ?? '' }}</td>
                        <td>{{ $item->tin ?? '' }}</td>
                        <td>{{ $item->address ?? '' }}</td>
                        <td>{{ $item->description ?? '' }}</td>
                        <td>{{ $item->category ?? '' }}</td>
                        <td>
                            @if(isset($item->vatable))
                                @if($item->vatable === 'yes')
                                    12%
                                @elseif($item->vatable === 'no')
                                    0%
                                @else
                                    {{ $item->vatable }}
                                @endif
                            @endif
                        </td>
                        <td>₱{{ number_format($item->net_payable_amount ?? $item->amount ?? 0, 2) }}</td>
                        <td>{{ $item->description ?? '' }}</td>
                    </tr>
                @endforeach
            @else
                <!-- Empty rows for blank form -->
                @for($i = 0; $i < 10; $i++)
                    <tr>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                        <td>&nbsp;</td>
                    </tr>
                @endfor
            @endif
            <tr class="total-row">
                <td colspan="10">TOTAL</td>
                <td>₱{{ number_format($items->sum('net_payable_amount'), 2) }}</td>
                <td>&nbsp;</td>
            </tr>
        </tbody>
    </table>
    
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
                <div class="signature-name">{{ $financialRequest->createdBy->display_name ?? $financialRequest->payee ?? '' }}<br>Prepared by:</div>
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
                <div class="signature-name">Cost Center Head{{ $costCenterApprover ? ': ' . $costCenterApprover : '' }}<br>NAME WITH SIGNATURE</div>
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
                <div class="signature-name">Accounting{{ $accountingApprover ? ': ' . $accountingApprover : '' }}<br>NAME WITH SIGNATURE</div>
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
                <div class="signature-name">Accounting 2{{ $accounting2Approver ? ': ' . $accounting2Approver : '' }}<br>NAME WITH SIGNATURE</div>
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
                <div class="signature-name">Controller{{ $controllerApprover ? ': ' . $controllerApprover : '' }}<br>NAME WITH SIGNATURE</div>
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
                <div class="signature-name">Cashier{{ $cashierApprover ? ': ' . $cashierApprover : '' }}<br>NAME WITH SIGNATURE</div>
            </div>
        </div>
    </div>
</body>
</html>
