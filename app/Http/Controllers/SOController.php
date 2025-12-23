<?php

namespace App\Http\Controllers;

use App\Models\OrderSlip;
use App\Models\SalesOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SOController extends Controller
{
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

            // Update order slip status to "CONVERTED TO SO" (status_id = 4)
            OrderSlip::where('id', $request->converted_from_os)
                ->update(['status_id' => 4]);

            return redirect()->route('so.index')->with('success', 'Order Slip converted to Sales Order successfully!');
        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('SO Conversion Error: ' . $e->getMessage(), [
                'request_data' => $request->all(),
                'user_id' => auth()->id(),
            ]);

            return redirect()->back()->with('error', 'Failed to convert Order Slip to Sales Order. Please try again.');
        }
    }

    /**
     * Calculate net value dynamically based on form data (PHP courtesy API)
     */
    public function calculateNetValue(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.order_quantity' => 'nullable|integer|min:0',
            'items.*.material' => 'nullable|string',
        ]);

        $totalNetValue = collect($request->items)->sum(function ($item) {
            // Use the same calculation logic as the model method
            $basePrice = 15.00;
            $materialMultiplier = match (strtolower($item['material'] ?? '')) {
                'premium' => 2.0,
                'standard' => 1.0,
                default => 1.5
            };

            $unitPrice = $basePrice * $materialMultiplier;
            $quantity = (int) ($item['order_quantity'] ?? 0);

            return $quantity * $unitPrice;
        });

        return response()->json([
            'net_value' => number_format($totalNetValue, 2),
            'raw_value' => $totalNetValue
        ]);
    }
}
