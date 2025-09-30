<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Financial Request</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 12px; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .title { font-size: 18px; font-weight: bold; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #000; padding: 8px; text-align: left; }
        th { background-color: #f0f0f0; font-weight: bold; }
        
        /* Print-specific styles */
        @media print {
            body { margin: 0; font-size: 10px; }
            .header { margin-bottom: 20px; }
            .title { margin-bottom: 15px; }
            table { margin: 15px 0; }
            th, td { padding: 4px; font-size: 9px; }
            .page-break { page-break-before: always; }
            
            /* Hide print buttons when printing */
            div[onclick] { display: none !important; }
            
            /* Ensure proper page breaks */
            table { page-break-inside: avoid; }
            
            /* Optimize for A4 paper */
            @page { 
                size: A4; 
                margin: 1cm; 
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">Financial Request ({{ $financialRequest->request_type ?? 'Unknown' }})</div>
        <div>Generated: {{ date('Y-m-d H:i') }}</div>
    </div>
    
    <table>
        <tr>
            <th>Company</th>
            <td>{{ $financialRequest->company ?? '' }}</td>
            <th>Request Type</th>
            <td>{{ $financialRequest->request_type ?? '' }}</td>
        </tr>
        <tr>
            <th>Payee</th>
            <td>{{ $financialRequest->payee ?? '' }}</td>
            <th>Document Number</th>
            <td>{{ $financialRequest->doc_number ?? '' }}</td>
        </tr>
        <tr>
            <th>Cost Center</th>
            <td>{{ $financialRequest->cost_center ?? '' }}</td>
            <th>Date</th>
            <td>{{ $financialRequest->doc_date ?? '' }}</td>
        </tr>
        <tr>
            <th>Amount</th>
            <td>₱{{ number_format($financialRequest->amount_figures ?? 0, 2) }}</td>
            <th>Currency</th>
            <td>{{ $financialRequest->currency ?? 'PHP' }}</td>
        </tr>
    </table>

    @if($items && count($items) > 0)
        <h3>Items</h3>
        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Net Payable</th>
                </tr>
            </thead>
            <tbody>
                @foreach($items as $item)
                    <tr>
                        <td>{{ $item->description ?? '' }}</td>
                        <td>{{ $item->category ?? '' }}</td>
                        <td>₱{{ number_format($item->amount ?? 0, 2) }}</td>
                        <td>₱{{ number_format($item->net_payable_amount ?? 0, 2) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    @if(isset($workflowData) && $workflowData)
        <h3>Workflow Status</h3>
        <table>
            <thead>
                <tr>
                    <th>Step</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                @if(isset($workflowData['approverSteps']))
                    @foreach($workflowData['approverSteps'] as $sequence => $actors)
                        @foreach($actors as $actor)
                            <tr>
                                <td>{{ $sequence }}</td>
                                <td>{{ $actor['actor_id'] ?? '' }}</td>
                                <td>{{ $actor['action'] ?? '' }}</td>
                                <td>{{ $actor['status'] ?? 'Pending' }}</td>
                            </tr>
                        @endforeach
                    @endforeach
                @endif
            </tbody>
        </table>
    @endif
</body>
</html>
