<?php

namespace App\Http\Controllers;

use App\Models\OrderSlip;
use App\Models\SalesOrder;
use App\Models\SysUser;
use App\Models\CustomerStatus;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SOController extends Controller
{
    /**
     * Display a listing of sales orders
     */
    public function index()
    {
        $salesOrders = SalesOrder::with(['creator', 'status', 'items'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        // Transform the data to match the expected format in SO.jsx
        $transformedOrders = $salesOrders->getCollection()->map(function ($so) {
            return [
                'id' => $so->id,
                'record_type' => 'sales_order',
                'doc_num' => $so->service_order ?? 'SO-' . str_pad($so->id, 6, '0', STR_PAD_LEFT),
                'service_order' => $so->service_order ?? '',
                'order_slip_id' => $so->order_slip_id ?? '',
                'order_slip_doc_num' => $so->order_slip_doc_num ?? '',
                'customer_code' => $so->sold_to_party ?? '',
                'customer_name' => $so->sold_to_party_name ?? '',
                'ship_to_party' => $so->ship_to_party ?? '',
                'ship_to_party_name' => $so->ship_to_party_name ?? '',
                'po_number' => $so->po_number ?? '',
                'net_value' => $so->net_value ?? 0,
                'po_date' => optional($so->po_date)->format('Y-m-d'),
                'req_deliv_date' => optional($so->req_deliv_date)->format('Y-m-d'),
                'complete_dlv' => $so->complete_dlv ?? false,
                'delivery_block' => $so->delivery_block ?? '',
                'billing_block' => $so->billing_block ?? '',
                'payment_card' => $so->payment_card ?? '',
                'card_verif_code' => $so->card_verif_code ?? '',
                'payment_terms' => $so->payment_terms ?? 'NET 30',
                'incoterms' => $so->incoterms ?? '',
                'deliver_plant' => $so->deliver_plant ?? '',
                'total_weight' => $so->total_weight ?? 0,
                'volume' => $so->volume ?? 0,
                'pricing_date' => optional($so->pricing_date)->format('Y-m-d'),
                'exp_date' => optional($so->exp_date)->format('Y-m-d'),
                'status_id' => $so->status_id ?? 1,
                'status' => optional($so->status)->status_name ?? 'Pending',
                'converted_at' => optional($so->converted_at)->format('Y-m-d H:i:s'),
                'converted_by' => $so->converted_by ?? '',
                'date_created' => optional($so->created_at)->format('Y-m-d'),
                'created_by' => $so->created_by,
                'created_by_user' => $so->creator ? [
                    'id' => $so->creator->id,
                    'username' => $so->creator->username,
                    'user_firstname' => $so->creator->user_firstname,
                    'user_lastname' => $so->creator->user_lastname,
                    'display_name' => $so->creator->display_name,
                ] : null,
                'records_count' => $so->items ? $so->items->count() : 0,
                // Keep backward compatibility fields
                'branch' => 'SVI AURA PREMIERE', // Default branch, can be made dynamic later
                'as_of_date' => optional($so->req_deliv_date)->format('Y-m-d'),
                'total_amount' => $so->net_value ?? 0,
            ];
        });

        // Fetch Order Slips with status_id = 3 (APPROVED/ORDER SLIPS)
        $orderSlips = OrderSlip::with(['items', 'creator', 'status'])
            ->where('status_id', 3)
            ->orderBy('date_created', 'desc')
            ->get();

        // Transform Order Slips to match the expected format in SO.jsx
        $transformedOrderSlips = $orderSlips->map(function ($os) {
            // Fetch BP Code from tbl_general_info
            $bpCode = null;
            if ($os->vendor_name) {
                $generalInfo = \App\Models\GeneralInfo::where('company', $os->vendor_name)
                    ->orWhere('invoice_name', $os->vendor_name)
                    ->first();
                
                if ($generalInfo) {
                    $bpCode = $generalInfo->bp_code;
                }
            }

            return [
                'id' => $os->id,
                'record_type' => 'order_slip',
                'doc_num' => $os->doc_num ?? '',
                'customer_code' => $bpCode ?? $os->vendor_code ?? '',
                'customer_name' => $os->vendor_name ?? '',
                'branch' => $os->branch ?? '',
                'as_of_date' => optional($os->date_created)->format('Y-m-d'),
                'status_id' => $os->status_id ?? 3,
                'status' => optional($os->status)->status_name ?? 'ORDER SLIPS',
                'date_created' => optional($os->date_created)->format('Y-m-d'),
                'created_by' => $os->created_by,
                'created_by_user' => $os->creator ? [
                    'id' => $os->creator->id,
                    'username' => $os->creator->username,
                    'user_firstname' => $os->creator->user_firstname,
                    'user_lastname' => $os->creator->user_lastname,
                    'display_name' => $os->creator->display_name,
                ] : null,
                'records_count' => $os->items ? $os->items->count() : 0,
                'total_amount' => 0, // Order slips don't have total amount in the same way
            ];
        });

        // Combine both datasets
        $allOrders = $transformedOrders->concat($transformedOrderSlips);

        // Sort by date_created descending
        $allOrders = $allOrders->sortByDesc(function ($order) {
            return $order['date_created'] ?? '';
        })->values();

        $salesOrders->setCollection($allOrders);

        return Inertia::render('SO', [
            'sos' => $allOrders->all(),
            'pagination' => [
                'current_page' => $salesOrders->currentPage(),
                'last_page' => $salesOrders->lastPage(),
                'per_page' => $salesOrders->perPage(),
                'total' => $allOrders->count(),
            ],
        ]);
    }

    /**
     * Show the create new sales order form
     */
    public function create()
    {
        return Inertia::render('SO/New');
    }

    /**
     * View a standard order details
     */
    public function viewStandardOrder($id)
    {
        $salesOrder = SalesOrder::with(['creator', 'status', 'items'])->findOrFail($id);

        // Transform the data to match the expected format
        $transformedOrder = [
            'id' => $salesOrder->id,
            'service_order' => $salesOrder->service_order ?? 'SO-' . str_pad($salesOrder->id, 6, '0', STR_PAD_LEFT),
            'sold_to_party' => $salesOrder->sold_to_party ?? '',
            'sold_to_party_name' => $salesOrder->sold_to_party_name ?? '',
            'ship_to_party' => $salesOrder->ship_to_party ?? '',
            'ship_to_party_name' => $salesOrder->ship_to_party_name ?? '',
            'po_number' => $salesOrder->po_number ?? '',
            'net_value' => $salesOrder->net_value ?? 0,
            'po_date' => optional($salesOrder->po_date)->format('Y-m-d'),
            'req_deliv_date' => optional($salesOrder->req_deliv_date)->format('Y-m-d'),
            'complete_dlv' => $salesOrder->complete_dlv ?? false,
            'delivery_block' => $salesOrder->delivery_block ?? '',
            'billing_block' => $salesOrder->billing_block ?? '',
            'payment_card' => $salesOrder->payment_card ?? '',
            'card_verif_code' => $salesOrder->card_verif_code ?? '',
            'payment_terms' => $salesOrder->payment_terms ?? 'NET 30',
            'incoterms' => $salesOrder->incoterms ?? '',
            'deliver_plant' => $salesOrder->deliver_plant ?? '',
            'total_weight' => $salesOrder->total_weight ?? 0,
            'volume' => $salesOrder->volume ?? 0,
            'pricing_date' => optional($salesOrder->pricing_date)->format('Y-m-d'),
            'exp_date' => optional($salesOrder->exp_date)->format('Y-m-d'),
            'status_id' => $salesOrder->status_id ?? 1,
            'status' => optional($salesOrder->status)->status_name ?? 'Pending',
            'date_created' => optional($salesOrder->created_at)->format('Y-m-d'),
            'created_by' => $salesOrder->created_by,
            'created_by_user' => $salesOrder->creator ? [
                'id' => $salesOrder->creator->id,
                'username' => $salesOrder->creator->username,
                'user_firstname' => $salesOrder->creator->user_firstname,
                'user_lastname' => $salesOrder->creator->user_lastname,
                'display_name' => $salesOrder->creator->display_name,
            ] : null,
            'items' => $salesOrder->items ? $salesOrder->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'item' => $item->item,
                    'material' => $item->material,
                    'order_quantity' => $item->order_quantity,
                    'unit' => $item->unit,
                    's' => $item->s ?? false,
                    'description' => $item->description,
                    'customer_material_numb' => $item->customer_material_numb,
                    'itca' => $item->itca,
                    'dgip' => $item->dgip,
                    'hl' => $item->hl,
                    'itm' => $item->itm,
                    'd' => $item->d,
                ];
            }) : [],
        ];

        return Inertia::render('ViewStandardOrder', [
            'so' => $transformedOrder,
        ]);
    }

    /**
     * Display the specified sales order
     */
    public function show($id)
    {
        $salesOrder = SalesOrder::with(['items', 'creator', 'status'])->findOrFail($id);

        $transformedOrder = [
            'id' => $salesOrder->id,
            'doc_num' => $salesOrder->service_order ?? 'SO-' . str_pad($salesOrder->id, 6, '0', STR_PAD_LEFT),
            'customer_code' => $salesOrder->sold_to_party ?? '',
            'customer_name' => $salesOrder->sold_to_party_name ?? '',
            'branch' => 'SVI AURA PREMIERE',
            'as_of_date' => optional($salesOrder->req_deliv_date)->format('Y-m-d'),
            'payment_terms' => $salesOrder->payment_terms ?? 'NET 30',
            'total_amount' => $salesOrder->net_value ?? 0,
            'status_id' => $salesOrder->status_id ?? 1,
            'status' => optional($salesOrder->status)->status_name ?? 'Pending',
            'date_created' => optional($salesOrder->created_at)->format('Y-m-d'),
            'created_by' => $salesOrder->created_by,
            'created_by_user' => $salesOrder->creator ? [
                'id' => $salesOrder->creator->id,
                'username' => $salesOrder->creator->username,
                'user_firstname' => $salesOrder->creator->user_firstname,
                'user_lastname' => $salesOrder->creator->user_lastname,
                'display_name' => $salesOrder->display_name,
            ] : null,
            'items' => $salesOrder->items ? $salesOrder->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'item' => $item->item,
                    'material' => $item->material,
                    'order_quantity' => $item->order_quantity,
                    'unit' => $item->unit,
                    'description' => $item->description,
                    'customer_material_numb' => $item->customer_material_numb,
                ];
            }) : [],
        ];

        return Inertia::render('SO/View', [
            'so' => $transformedOrder,
        ]);
    }

    /**
     * Store a newly created sales order
     */
    public function store(Request $request)
    {
        $request->validate([
            'sold_to_party' => 'required|string',
            'req_deliv_date' => 'required|date',
            'pricing_date' => 'required|date',
            'payment_terms' => 'required|string',
            'items' => 'required|array|min:1',
            'items.*.material' => 'nullable|string',
            'items.*.order_quantity' => 'nullable|numeric|min:0',
        ]);

        // Calculate net value from items instead of using frontend value
        $netValue = $this->calculateNetValueFromItems($request->items);

        // Generate unique service order number if not provided
        $serviceOrderNumber = $request->service_order ?: $this->generateServiceOrderNumber();

        $salesOrder = SalesOrder::create([
            'service_order' => $serviceOrderNumber,
            'sold_to_party' => $request->sold_to_party,
            'sold_to_party_name' => $request->sold_to_party_name,
            'ship_to_party' => $request->ship_to_party,
            'ship_to_party_name' => $request->ship_to_party_name,
            'po_number' => $request->po_number,
            'net_value' => $netValue,
            'po_date' => $request->po_date ? \Carbon\Carbon::parse($request->po_date)->format('Y-m-d') : null,
            'req_deliv_date' => $request->req_deliv_date,
            'complete_dlv' => $request->complete_dlv ?? false,
            'delivery_block' => $request->delivery_block,
            'billing_block' => $request->billing_block,
            'payment_card' => $request->payment_card,
            'card_verif_code' => $request->card_verif_code,
            'payment_terms' => $request->payment_terms ?? 'NET 30',
            'incoterms' => $request->incoterms,
            'deliver_plant' => $request->deliver_plant,
            'total_weight' => $request->total_weight ? (float) $request->total_weight : 0,
            'volume' => $request->volume ? (float) $request->volume : 0,
            'pricing_date' => $request->pricing_date,
            'exp_date' => $request->exp_date ? \Carbon\Carbon::parse($request->exp_date)->format('Y-m-d') : null,
            'status_id' => 1, // Default to pending/active status
            'created_by' => auth()->id(),
        ]);

        // Create Sales Order Items
        if ($request->has('items') && is_array($request->items)) {
            foreach ($request->items as $itemData) {
                \App\Models\SalesOrderItem::create([
                    'sales_order_id' => $salesOrder->id,
                    'item' => $itemData['item'] ?? '',
                    'material' => $itemData['material'] ?? '',
                    'order_quantity' => $itemData['order_quantity'] ? (float) $itemData['order_quantity'] : 0,
                    'unit' => $itemData['unit'] ?? '',
                    's' => $itemData['s'] ?? false,
                    'description' => $itemData['description'] ?? '',
                    'customer_material_numb' => $itemData['customer_material_numb'] ?? '',
                    'itca' => $itemData['itca'] ?? '',
                    'dgip' => $itemData['dgip'] ?? '',
                    'hl' => $itemData['hl'] ?? '',
                    'itm' => $itemData['itm'] ?? '',
                    'd' => $itemData['d'] ?? '',
                ]);
            }
        }

        // Redirect back with success message for Inertia.js
        return redirect()->back()->with('success', 'Sales Order created successfully!');
    }

    /**
     * Update the specified sales order
     */
    public function update(Request $request, $id)
    {
        $salesOrder = SalesOrder::findOrFail($id);

        $request->validate([
            'service_order' => 'nullable|string',
            'sold_to_party' => 'nullable|string',
            'sold_to_party_name' => 'nullable|string',
            'ship_to_party' => 'nullable|string',
            'ship_to_party_name' => 'nullable|string',
            'po_number' => 'nullable|string',
            'net_value' => 'nullable|numeric',
            'po_date' => 'nullable|date',
            'req_deliv_date' => 'nullable|date',
            'complete_dlv' => 'nullable|boolean',
            'delivery_block' => 'nullable|string',
            'billing_block' => 'nullable|string',
            'payment_card' => 'nullable|string',
            'card_verif_code' => 'nullable|string',
            'payment_terms' => 'nullable|string',
            'incoterms' => 'nullable|string',
            'deliver_plant' => 'nullable|string',
            'total_weight' => 'nullable|numeric',
            'volume' => 'nullable|numeric',
            'pricing_date' => 'nullable|date',
            'exp_date' => 'nullable|date',
            'status_id' => 'nullable|integer',
            'items' => 'nullable|array',
            'items.*.item' => 'nullable|string',
            'items.*.material' => 'nullable|string',
            'items.*.order_quantity' => 'nullable|numeric',
            'items.*.unit' => 'nullable|string',
            'items.*.s' => 'nullable|boolean',
            'items.*.description' => 'nullable|string',
            'items.*.customer_material_numb' => 'nullable|string',
            'items.*.itca' => 'nullable|string',
            'items.*.dgip' => 'nullable|string',
            'items.*.hl' => 'nullable|string',
            'items.*.itm' => 'nullable|string',
            'items.*.d' => 'nullable|string',
        ]);

        // Update sales order
        $salesOrder->update([
            'service_order' => $request->service_order ?? $salesOrder->service_order,
            'sold_to_party' => $request->sold_to_party ?? $salesOrder->sold_to_party,
            'sold_to_party_name' => $request->sold_to_party_name ?? $salesOrder->sold_to_party_name,
            'ship_to_party' => $request->ship_to_party ?? $salesOrder->ship_to_party,
            'ship_to_party_name' => $request->ship_to_party_name ?? $salesOrder->ship_to_party_name,
            'po_number' => $request->po_number ?? $salesOrder->po_number,
            'net_value' => $request->net_value ?? $salesOrder->net_value,
            'po_date' => $request->po_date ? \Carbon\Carbon::parse($request->po_date)->format('Y-m-d') : $salesOrder->po_date,
            'req_deliv_date' => $request->req_deliv_date ? \Carbon\Carbon::parse($request->req_deliv_date)->format('Y-m-d') : $salesOrder->req_deliv_date,
            'complete_dlv' => $request->complete_dlv ?? $salesOrder->complete_dlv,
            'delivery_block' => $request->delivery_block ?? $salesOrder->delivery_block,
            'billing_block' => $request->billing_block ?? $salesOrder->billing_block,
            'payment_card' => $request->payment_card ?? $salesOrder->payment_card,
            'card_verif_code' => $request->card_verif_code ?? $salesOrder->card_verif_code,
            'payment_terms' => $request->payment_terms ?? $salesOrder->payment_terms,
            'incoterms' => $request->incoterms ?? $salesOrder->incoterms,
            'deliver_plant' => $request->deliver_plant ?? $salesOrder->deliver_plant,
            'total_weight' => $request->total_weight ?? $salesOrder->total_weight,
            'volume' => $request->volume ?? $salesOrder->volume,
            'pricing_date' => $request->pricing_date ? \Carbon\Carbon::parse($request->pricing_date)->format('Y-m-d') : $salesOrder->pricing_date,
            'exp_date' => $request->exp_date ? \Carbon\Carbon::parse($request->exp_date)->format('Y-m-d') : $salesOrder->exp_date,
            'status_id' => $request->status_id ?? $salesOrder->status_id,
        ]);

        // Update items if provided
        if ($request->has('items') && is_array($request->items)) {
            // Delete existing items and recreate them
            $salesOrder->items()->delete();

            foreach ($request->items as $itemData) {
                \App\Models\SalesOrderItem::create([
                    'sales_order_id' => $salesOrder->id,
                    'item' => $itemData['item'] ?? '',
                    'material' => $itemData['material'] ?? '',
                    'order_quantity' => $itemData['order_quantity'] ? (float) $itemData['order_quantity'] : 0,
                    'unit' => $itemData['unit'] ?? '',
                    's' => $itemData['s'] ?? false,
                    'description' => $itemData['description'] ?? '',
                    'customer_material_numb' => $itemData['customer_material_numb'] ?? '',
                    'itca' => $itemData['itca'] ?? '',
                    'dgip' => $itemData['dgip'] ?? '',
                    'hl' => $itemData['hl'] ?? '',
                    'itm' => $itemData['itm'] ?? '',
                    'd' => $itemData['d'] ?? '',
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Sales order updated successfully!',
            'data' => $salesOrder->load(['items', 'creator', 'status'])
        ]);
    }

    /**
     * Generate a new service order number (API endpoint)
     */
    public function generateServiceOrderNumberApi()
    {
        // Get the numeric identifier from work_flow_type table for SO
        $prefix = \App\Models\WorkflowType::getDocNumberPrefix('SO') ?? '0303';
        // Format: prefix + YY + MM + DD + HH + MM
        // Example: 03032601120913 (prefix + 26 + 01 + 12 + 09 + 13)
        $currentTime = now();
        $serviceOrder = $prefix . $currentTime->format('ymdHi');
        
        // If duplicate exists, add 2 minutes and try again
        while (\App\Models\SalesOrder::where('service_order', $serviceOrder)->exists()) {
            $currentTime = $currentTime->addMinutes(2);
            $serviceOrder = $prefix . $currentTime->format('ymdHi');
        }

        return response()->json([
            'success' => true,
            'service_order' => $serviceOrder
        ]);
    }

    /**
     * Show the Order Slip conversion view
     */
    public function showConversionView($id)
    {
        $orderSlip = OrderSlip::with(['items', 'creator', 'status'])->findOrFail($id);

        $transformedOrderSlip = [
            'id' => $orderSlip->id,
            'doc_num' => $orderSlip->doc_num,
            'branch' => $orderSlip->branch,
            'vendor_code' => $orderSlip->vendor_code,
            'vendor_name' => $orderSlip->vendor_name,
            'status_id' => $orderSlip->status_id,
            'date_created' => optional($orderSlip->date_created)->toISOString(),
            'approved_date' => optional($orderSlip->approved_date)->toISOString(),
            'items' => $orderSlip->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'article_num' => $item->article_num,
                    'article_description' => $item->article_description,
                    'ending_inv_qty' => $item->ending_inv_qty,
                    'ending_inv_uom' => $item->ending_inv_uom,
                    'sales_order_qty' => $item->sales_order_qty,
                    'sales_order_uom' => $item->sales_order_uom,
                ];
            }),
        ];

        $paymentTerms = ['NET 30', 'NET 45', 'NET 60', 'NET 90'];

        // PHP courtesy calculation - calculate total net value server-side
        $calculatedNetValue = SalesOrder::calculateNetValueFromOrderSlip($orderSlip);

        return Inertia::render('so/ViewOSforConvertion', [
            'orderSlip' => $transformedOrderSlip,
            'paymentTerms' => $paymentTerms,
            'calculatedNetValue' => number_format($calculatedNetValue, 2),
        ]);
    }

    /**
     * Convert Order Slip to Sales Order
     */
    public function convert(Request $request)
    {
        try {
            // Validate required data
            $request->validate([
                'converted_from_os' => 'required|exists:tbl_order_slip,id',
                'converted_from_doc_num' => 'required|string',
                'sold_to_party' => 'required|string',
                'req_deliv_date' => 'required|date',
                'pricing_date' => 'required|date',
                'items' => 'required|array|min:1',
            ]);

            // Create Sales Order record
            $salesOrder = SalesOrder::create([
                'order_slip_id' => $request->converted_from_os,
                'order_slip_doc_num' => $request->converted_from_doc_num,
                'service_order' => $request->service_order,
                'sold_to_party' => $request->sold_to_party,
                'sold_to_party_name' => $request->sold_to_party_name,
                'ship_to_party' => $request->ship_to_party,
                'ship_to_party_name' => $request->ship_to_party_name,
                'po_number' => $request->po_number,
                'net_value' => $request->net_value ?? 0,
                'po_date' => $request->po_date,
                'req_deliv_date' => $request->req_deliv_date,
                'complete_dlv' => $request->complete_dlv ?? false,
                'delivery_block' => $request->delivery_block,
                'billing_block' => $request->billing_block,
                'payment_card' => $request->payment_card,
                'card_verif_code' => $request->card_verif_code,
                'payment_terms' => $request->payment_terms ?? 'NET 30',
                'incoterms' => $request->incoterms,
                'deliver_plant' => $request->deliver_plant,
                'total_weight' => $request->total_weight ?? 0,
                'volume' => $request->volume ?? 0,
                'pricing_date' => $request->pricing_date,
                'exp_date' => $request->exp_date,
                'status_id' => 1, // Default to pending/active status
                'converted_by' => auth()->id(),
                'created_by' => auth()->id(),
            ]);

            // Create Sales Order Items
            if ($request->has('items') && is_array($request->items)) {
                foreach ($request->items as $itemData) {
                    \App\Models\SalesOrderItem::create([
                        'sales_order_id' => $salesOrder->id,
                        'item' => $itemData['item'] ?? '',
                        'material' => $itemData['material'] ?? '',
                        'order_quantity' => $itemData['order_quantity'] ?? 0,
                        'unit' => $itemData['unit'] ?? '',
                        's' => $itemData['s'] ?? false,
                        'description' => $itemData['description'] ?? '',
                        'customer_material_numb' => $itemData['customer_material_numb'] ?? '',
                        'itca' => $itemData['itca'] ?? '',
                        'dgip' => $itemData['dgip'] ?? '',
                        'hl' => $itemData['hl'] ?? '',
                        'itm' => $itemData['itm'] ?? '',
                        'd' => $itemData['d'] ?? '',
                    ]);
                }
            }

            // Keep order slip status as approved (status_id = 3) - serves as reference for future conversions

            // Redirect back with success message for Inertia.js
            return redirect()->route('so.index')->with('success', 'Order Slip converted to Sales Order successfully! Service Order: ' . $salesOrder->service_order);
        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('SO Conversion Error: ' . $e->getMessage(), [
                'request_data' => $request->all(),
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to convert Order Slip to Sales Order. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate unique service order number
     * Format: prefix + YY + MM + DD + HH + MM
     * Example: 03032601120913 (prefix + 26 + 01 + 12 + 09 + 13)
     */
    private function generateServiceOrderNumber(): string
    {
        // Get the numeric identifier from work_flow_type table for SO
        $prefix = \App\Models\WorkflowType::getDocNumberPrefix('SO') ?? '0303';
        
        // Format: prefix + YY + MM + DD + HH + MM
        $currentTime = now();
        $serviceOrder = $prefix . $currentTime->format('ymdHi');
        
        // If duplicate exists, add 2 minutes and try again
        while (\App\Models\SalesOrder::where('service_order', $serviceOrder)->exists()) {
            $currentTime = $currentTime->addMinutes(2);
            $serviceOrder = $prefix . $currentTime->format('ymdHi');
        }

        return $serviceOrder;
    }

    /**
     * Calculate net value from items array
     */
    private function calculateNetValueFromItems(array $items): float
    {
        $totalNetValue = collect($items)->sum(function ($item) {
            $materialName = $item['material'] ?? '';
            $quantity = (float) ($item['order_quantity'] ?? 0);

            // Get the price from tbl_materials based on material_name
            $material = \App\Models\Material::where('material_name', $materialName)->first();
            $unitPrice = $material ? (float) $material->price : 0.00;

            return $quantity * $unitPrice;
        });

        return round($totalNetValue, 2);
    }

    /**
     * Calculate net value dynamically based on form data (PHP courtesy API)
     */
    public function calculateNetValue(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.order_quantity' => 'nullable|numeric|min:0',
            'items.*.material' => 'nullable|string',
        ]);

        $totalNetValue = collect($request->items)->sum(function ($item) {
            $materialName = $item['material'] ?? '';
            $quantity = (float) ($item['order_quantity'] ?? 0);

            // Get the price from tbl_materials based on material_name
            $material = \App\Models\Material::where('material_name', $materialName)->first();
            $unitPrice = $material ? (float) $material->price : 0.00;

            return $quantity * $unitPrice;
        });

        return response()->json([
            'net_value' => number_format($totalNetValue, 2, '.', ''),
            'raw_value' => $totalNetValue
        ]);
    }
}
