<?php

namespace App\Http\Controllers;

use App\Models\OrderSlip;
use App\Models\CustomerStatus;
use App\Models\Material;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Services\WorkflowService;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class OrderSlipController extends Controller
{
    /**
     * Display a listing of the order slips.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $sortField = $request->input('sortField', 'date_created');
        $sortDirection = $request->input('sortDirection', 'desc');
        $perPage = (int) $request->input('per_page', 15);

        $allowedSortFields = [
            'doc_num',
            'branch',
            'vendor_code',
            'vendor_name',
            'status_id',
            'date_created',
            'created_by',
            'bp_code',
        ];

        if (!in_array($sortField, $allowedSortFields, true)) {
            $sortField = 'date_created';
        }

        if (!in_array(strtolower($sortDirection), ['asc', 'desc'], true)) {
            $sortDirection = 'desc';
        }

        $query = OrderSlip::with(['items', 'creator', 'status']);

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('doc_num', 'like', "%{$search}%")
                    ->orWhere('branch', 'like', "%{$search}%")
                    ->orWhere('vendor_code', 'like', "%{$search}%")
                    ->orWhere('vendor_name', 'like', "%{$search}%")
                    ->orWhere('status_id', 'like', "%{$search}%")
                    ->orWhere('created_by', 'like', "%{$search}%")
                    ->orWhereHas('items', function ($itemQuery) use ($search) {
                        $itemQuery->where('article_num', 'like', "%{$search}%")
                            ->orWhere('article_description', 'like', "%{$search}%")
                            ->orWhere('ending_inv_qty', 'like', "%{$search}%")
                            ->orWhere('sales_order_qty', 'like', "%{$search}%");
                    });
            });
        }

        $orderSlips = $query
            ->orderBy($sortField, $sortDirection)
            ->paginate($perPage > 0 ? $perPage : 15)
            ->withQueryString();

        $orderSlips->getCollection()->transform(function (OrderSlip $orderSlip) {
            return $this->transformOrderSlip($orderSlip);
        });

        // Fetch all statuses from tbl_customer_status for tabs
        $statuses = CustomerStatus::select('id', 'status_name')
            ->orderBy('id')
            ->get()
            ->map(function ($status) {
                return [
                    'id' => $status->id,
                    'status_name' => $status->status_name,
                ];
            });

        return Inertia::render('OrderSlip', [
            'orderSlips' => $orderSlips->items(),
            'pagination' => [
                'current_page' => $orderSlips->currentPage(),
                'last_page' => $orderSlips->lastPage(),
                'per_page' => $orderSlips->perPage(),
                'total' => $orderSlips->total(),
            ],
            'filters' => [
                'search' => $search,
                'sortField' => $sortField,
                'sortDirection' => $sortDirection,
                'per_page' => $perPage,
            ],
            'statuses' => $statuses,
        ]);
    }

    /**
     * Store a newly created order slip
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'branch' => 'required|string|max:255',
            'seriesNumber' => 'nullable|string|max:50',
            'vendorCode' => 'required|string|max:50',
            'vendorName' => 'nullable|string|max:255',
            'articles' => 'required|array|min:1',
            'articles.*.articleNo' => 'nullable|string|max:100',
            'articles.*.articleDescription' => 'nullable|string|max:500',
            'articles.*.endingInvtyQty' => 'nullable|numeric',
            'articles.*.endingInvtyUom' => 'nullable|string|max:50',
            'articles.*.salesOrderQty' => 'nullable|numeric',
            'articles.*.salesOrderUom' => 'nullable|string|max:50',
        ]);

        try {
            DB::beginTransaction();

            // Generate doc_num if not provided
            if (empty($validated['seriesNumber'])) {
                // Get the numeric identifier from work_flow_type table for OS
                $prefix = \App\Models\WorkflowType::getDocNumberPrefix('OS') ?? '0202';
                // Format: prefix + YY + MM + DD + HH + MM
                // Example: 02022601120913 (prefix + 26 + 01 + 12 + 09 + 13)
                $currentTime = now();
                $docNum = $prefix . $currentTime->format('ymdHi');
                
                // If duplicate exists, add 2 minutes and try again
                while (\App\Models\OrderSlip::where('doc_num', $docNum)->exists()) {
                    $currentTime = $currentTime->addMinutes(2);
                    $docNum = $prefix . $currentTime->format('ymdHi');
                }
            } else {
                $providedDocNum = trim($validated['seriesNumber']);
                // Remove "OS:" prefix if present and use numeric prefix instead
                $providedDocNum = preg_replace('/^OS:/i', '', $providedDocNum);
                $prefix = \App\Models\WorkflowType::getDocNumberPrefix('OS') ?? '0202';
                // If it already starts with the numeric prefix, use as-is, otherwise prepend it
                $docNum = str_starts_with($providedDocNum, $prefix) 
                    ? $providedDocNum 
                    : $prefix . $providedDocNum;
            }
            $userId = auth()->id();
            $statusId = 1; // Default status - adjust based on your status table

            // Filter out empty articles
            $articles = array_filter($validated['articles'], function($article) {
                return !empty($article['articleNo']) || 
                       !empty($article['articleDescription']) ||
                       !empty($article['endingInvtyQty']) ||
                       !empty($article['salesOrderQty']);
            });

            if (empty($articles)) {
                return back()->withErrors(['articles' => 'At least one article with data is required.'])->withInput();
            }

            $orderSlip = OrderSlip::create([
                'doc_num' => $docNum,
                'branch' => $validated['branch'],
                'vendor_code' => $validated['vendorCode'],
                'vendor_name' => $validated['vendorName'] ?? null,
                'status_id' => $statusId,
                'date_created' => now(),
                'created_by' => $userId,
            ]);

            foreach ($articles as $article) {
                $orderSlip->items()->create([
                    'order_slip_id' => $docNum, // Use doc_num instead of id
                    'article_num' => !empty($article['articleNo']) ? $article['articleNo'] : null,
                    'article_description' => !empty($article['articleDescription']) ? $article['articleDescription'] : null,
                    'ending_inv_qty' => !empty($article['endingInvtyQty']) && $article['endingInvtyQty'] !== ''
                        ? (float) $article['endingInvtyQty']
                        : null,
                    'ending_inv_uom' => !empty($article['endingInvtyUom']) ? $article['endingInvtyUom'] : null,
                    'sales_order_qty' => !empty($article['salesOrderQty']) && $article['salesOrderQty'] !== ''
                        ? (float) $article['salesOrderQty']
                        : null,
                    'sales_order_uom' => !empty($article['salesOrderUom']) ? $article['salesOrderUom'] : null,
                ]);
            }

            // Initialize workflow for Order Slip (OS) so approval steps are created
            try {
                /** @var \App\Services\WorkflowService $workflow */
                $workflow = app()->make(\App\Services\WorkflowService::class);

                $user = auth()->user();
                $createdBy = $user?->display_name
                    ?? $user?->username
                    ?? 'System';

                $workflow->initializeWorkflow(
                    'OS',
                    (string) $docNum,
                    null,
                    null,
                    $createdBy
                );
            } catch (\Throwable $e) {
                \Log::error('Failed to initialize OS workflow: '.$e->getMessage(), [
                    'doc_num' => $docNum,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Order slip created successfully!',
                'orderSlip' => $this->transformOrderSlip($orderSlip->fresh(['items', 'creator', 'status']))
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            // Log the full error for debugging
            \Log::error('Order Slip Creation Error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->all()
            ]);
            
            return back()
                ->withErrors(['error' => 'Failed to create order slip: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified order slip.
     */
    public function show(int $id): Response
    {
        $orderSlip = OrderSlip::with(['items', 'creator', 'status'])->findOrFail($id);

        // Fetch materials and get unique material_name values
        $materials = Material::select('material_name')
            ->distinct()
            ->orderBy('material_name')
            ->pluck('material_name')
            ->toArray();

        return Inertia::render('OrderSlip/View', [
            'orderSlip' => $this->transformOrderSlip($orderSlip),
            'articleDescriptions' => $materials, // Pass materials as articleDescriptions for backward compatibility
        ]);
    }

    /**
     * Update an existing order slip.
     */
    public function update(Request $request, OrderSlip $id)
    {
        $validated = $request->validate([
            'branch' => 'required|string|max:255',
            'seriesNumber' => 'nullable|string|max:50',
            'vendorCode' => 'required|string|max:50',
            'vendorName' => 'nullable|string|max:255',
            'articles' => 'required|array|min:1',
            'articles.*.articleNo' => 'nullable|string|max:100',
            'articles.*.articleDescription' => 'nullable|string|max:500',
            'articles.*.endingInvtyQty' => 'nullable|numeric',
            'articles.*.endingInvtyUom' => 'nullable|string|max:50',
            'articles.*.salesOrderQty' => 'nullable|numeric',
            'articles.*.salesOrderUom' => 'nullable|string|max:50',
            'preparedByName' => 'nullable|string|max:255',
            'preparedByRole' => 'nullable|string|max:255',
            'checkedByName' => 'nullable|string|max:255',
            'checkedByRole' => 'nullable|string|max:255',
            'approvedByName' => 'nullable|string|max:255',
            'approvedByRole' => 'nullable|string|max:255',
            'receivedByRole' => 'nullable|string|max:255',
            'datePrepared' => 'nullable|date',
            'status_id' => 'nullable|integer',
            'signature' => 'nullable|string',
            'approvedDate' => 'nullable|date',
        ]);

        $orderSlip = $id;

        try {
            DB::beginTransaction();

            $seriesNumberInput = $validated['seriesNumber'] ?? null;
            if ($seriesNumberInput !== null && trim($seriesNumberInput) !== '') {
                $providedDocNum = trim($seriesNumberInput);
                // Remove "OS:" prefix if present and use numeric prefix instead
                $providedDocNum = preg_replace('/^OS:/i', '', $providedDocNum);
                $prefix = \App\Models\WorkflowType::getDocNumberPrefix('OS') ?? '0202';
                // If it already starts with the numeric prefix, use as-is, otherwise prepend it
                $newDocNum = str_starts_with($providedDocNum, $prefix) 
                    ? $providedDocNum 
                    : $prefix . $providedDocNum;
            } else {
                $newDocNum = $orderSlip->doc_num;
            }

            $orderSlip->items()->delete();

            // Handle signature (png data URL)
            $signaturePath = $orderSlip->signature;
            if (!empty($validated['signature']) && str_starts_with($validated['signature'], 'data:image/png')) {
                $data = explode(',', $validated['signature'], 2)[1] ?? null;
                if ($data) {
                    $binary = base64_decode($data);
                    $filename = 'order-slip-signatures/' . ($newDocNum ?: $orderSlip->doc_num) . '.png';
                    Storage::disk('public')->put($filename, $binary);
                    $signaturePath = $filename;
                }
            }

            $approvedDate = $orderSlip->approved_date;
            if (!empty($validated['approvedDate'])) {
                $approvedDate = Carbon::parse($validated['approvedDate']);
            } elseif (($validated['status_id'] ?? $orderSlip->status_id) == 3) {
                $approvedDate = now();
            }

            $orderSlip->update([
                'doc_num' => $newDocNum,
                'branch' => $validated['branch'],
                'vendor_code' => $validated['vendorCode'],
                'vendor_name' => $validated['vendorName'] ?? null,
                'status_id' => $validated['status_id'] ?? $orderSlip->status_id,
                'signature' => $signaturePath,
                'approved_date' => $approvedDate,
                'date_created' => isset($validated['datePrepared']) && $validated['datePrepared']
                    ? Carbon::parse($validated['datePrepared'])
                    : $orderSlip->date_created,
            ]);

            foreach ($validated['articles'] as $article) {
                $orderSlip->items()->create([
                    'order_slip_id' => $newDocNum,
                    'article_num' => $article['articleNo'] ?: null,
                    'article_description' => $article['articleDescription'] ?: null,
                    'ending_inv_qty' => $article['endingInvtyQty'] ?? null,
                    'ending_inv_uom' => $article['endingInvtyUom'] ?: null,
                    'sales_order_qty' => $article['salesOrderQty'] ?? null,
                    'sales_order_uom' => $article['salesOrderUom'] ?: null,
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Order slip updated successfully.',
                'orderSlip' => $this->transformOrderSlip($orderSlip->fresh(['items', 'creator', 'status'])),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            \Log::error('Order Slip Update Error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'order_slip_id' => $orderSlip->id,
            ]);

            return response()->json([
                'message' => 'Failed to update order slip.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cancel an order slip (set status to 5 - CANCELLED).
     */
    public function cancel(OrderSlip $orderSlip)
    {
        $orderSlip->status_id = 5;
        $orderSlip->save();

        return response()->json([
            'message' => 'Order slip cancelled successfully.',
            'orderSlip' => $this->transformOrderSlip($orderSlip->fresh(['items', 'creator', 'status'])),
        ]);
    }

    /**
     * Transform an order slip model into the shape expected by the frontend.
     */
    private function transformOrderSlip(OrderSlip $orderSlip): array
    {
        $orderSlip->loadMissing(['items', 'creator', 'status']);
        $firstItem = $orderSlip->items->first();

        // Normalize status display for the UI tabs/list based on tbl_customer_status
        $statusDisplay = match ((int) $orderSlip->status_id) {
            1 => 'NEW',
            2 => 'APPROVED', // treat ONGOING as APPROVED for UI
            3 => 'APPROVED',
            4 => 'REJECTED',
            5 => 'CANCELLED',
            default => strtoupper($orderSlip->status->status_name ?? 'PENDING'),
        };

        // Fetch BP Code from tbl_general_info
        // Match by vendor_name to company or invoice_name
        $bpCode = null;
        if ($orderSlip->vendor_name) {
            $generalInfo = \App\Models\GeneralInfo::where('company', $orderSlip->vendor_name)
                ->orWhere('invoice_name', $orderSlip->vendor_name)
                ->first();
            
            if ($generalInfo) {
                $bpCode = $generalInfo->bp_code;
            }
        }

        return [
            'id' => $orderSlip->id,
            'doc_num' => $orderSlip->doc_num,
            'bp_code' => $bpCode, // BP Code from tbl_general_info
            'branch' => $orderSlip->branch,
            'vendor_code' => $orderSlip->vendor_code,
            'vendor_name' => $orderSlip->vendor_name,
            'status_id' => $orderSlip->status_id,
            'status' => $statusDisplay,
            'status_detail' => $orderSlip->status ? [
                'id' => $orderSlip->status->id,
                'status_name' => $orderSlip->status->status_name,
            ] : null,
            'signature' => $orderSlip->signature ? Storage::disk('public')->url($orderSlip->signature) : null,
            'approved_date' => optional($orderSlip->approved_date)->toISOString(),
            'date_created' => optional($orderSlip->date_created)->toISOString(),
            'created_by' => $orderSlip->created_by,
            'created_by_user' => $orderSlip->creator ? [
                'id' => $orderSlip->creator->id,
                'user_firstname' => $orderSlip->creator->user_firstname,
                'user_lastname' => $orderSlip->creator->user_lastname,
                'username' => $orderSlip->creator->username,
                'full_name' => $orderSlip->creator->full_name,
                'display_name' => $orderSlip->creator->display_name,
            ] : null,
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
            // Legacy fields for compatibility with existing UI logic
            'article_num' => $firstItem->article_num ?? null,
            'article_description' => $firstItem->article_description ?? null,
            'ending_inv_qty' => $firstItem->ending_inv_qty ?? null,
            'ending_inv_uom' => $firstItem->ending_inv_uom ?? null,
            'sales_order_qty' => $firstItem->sales_order_qty ?? null,
            'sales_order_uom' => $firstItem->sales_order_uom ?? null,
        ];
    }
}
