<?php

namespace App\Http\Controllers;

use App\Models\CustomerStatus;
use App\Models\Material;
use App\Models\RTV;
use App\Models\RTVItem;
use App\Models\RTVAttachment;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class RTVController extends Controller
{
    /**
     * Display a listing of the RTVs.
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
            'rtv_reference_num',
            'status_id',
            'date_created',
            'created_by',
        ];

        if (!in_array($sortField, $allowedSortFields, true)) {
            $sortField = 'date_created';
        }

        if (!in_array(strtolower($sortDirection), ['asc', 'desc'], true)) {
            $sortDirection = 'desc';
        }

        $query = RTV::with(['items', 'attachments', 'creator', 'status']);

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('doc_num', 'like', "%{$search}%")
                    ->orWhere('branch', 'like', "%{$search}%")
                    ->orWhere('vendor_code', 'like', "%{$search}%")
                    ->orWhere('vendor_name', 'like', "%{$search}%")
                    ->orWhere('rtv_reference_num', 'like', "%{$search}%")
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

        $rtvs = $query
            ->orderBy($sortField, $sortDirection)
            ->paginate($perPage > 0 ? $perPage : 15)
            ->withQueryString();

        $rtvs->getCollection()->transform(function (RTV $rtv) {
            return $this->transformRtv($rtv);
        });

        $statuses = CustomerStatus::select('id', 'status_name')
            ->orderBy('id')
            ->get()
            ->map(function ($status) {
                return [
                    'id' => $status->id,
                    'status_name' => $status->status_name,
                ];
            });

        return Inertia::render('RTV', [
            'orderSlips' => $rtvs->items(),
            'pagination' => [
                'current_page' => $rtvs->currentPage(),
                'last_page' => $rtvs->lastPage(),
                'per_page' => $rtvs->perPage(),
                'total' => $rtvs->total(),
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
     * Store a newly created RTV request.
     */
    public function store(Request $request)
    {
        // Handle FormData - articles might come as JSON string
        $requestData = $request->all();
        if (isset($requestData['articles']) && is_string($requestData['articles'])) {
            $decodedArticles = json_decode($requestData['articles'], true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decodedArticles)) {
                $requestData['articles'] = $decodedArticles;
            } else {
                // Force validation error if payload is invalid
                $requestData['articles'] = [];
            }

            $request->merge($requestData);
        }

        $attachmentUploadErrors = $this->detectInvalidAttachments($request->file('attachments'));
        if (!empty($attachmentUploadErrors)) {
            return back()
                ->withErrors($attachmentUploadErrors)
                ->withInput();
        }

        try {
            $validated = $request->validate([
                'branch' => 'required|string|max:255',
                'seriesNumber' => 'nullable|string|max:50',
                'vendorCode' => 'required|string|max:50',
                'vendorName' => 'nullable|string|max:255',
                'rtvReferenceNum' => 'required|string|max:100',
                'articles' => 'required|array|min:1',
                'articles.*.articleNo' => 'nullable|string|max:100',
                'articles.*.articleDescription' => 'required|string|max:500',
                'articles.*.endingInvtyQty' => 'nullable|numeric',
                'articles.*.endingInvtyUom' => 'nullable|string|max:50',
                'articles.*.salesOrderQty' => 'required|numeric',
                'articles.*.salesOrderUom' => 'nullable|string|max:50',
                'attachments' => 'nullable|array',
                'attachments.*' => 'nullable|file',
            ], [], [
                'seriesNumber' => 'series number',
                'vendorCode' => 'vendor code',
                'vendorName' => 'vendor name',
                'rtvReferenceNum' => 'RTV reference number',
                'articles.*.articleDescription' => 'article description',
                'articles.*.endingInvtyQty' => 'ending inventory quantity',
                'articles.*.endingInvtyUom' => 'ending inventory UOM',
                'articles.*.salesOrderQty' => 'sales order quantity',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('RTV Validation Error', [
                'errors' => $e->errors(),
                'request_data' => $request->all(),
            ]);
            return back()
                ->withErrors($e->errors())
                ->withInput();
        }

        // Ensure articles is an array
        $articlesArray = $validated['articles'] ?? [];
        if (!is_array($articlesArray)) {
            \Log::error('RTV Articles not array', [
                'articles' => $articlesArray,
                'type' => gettype($articlesArray),
            ]);
            return back()
                ->withErrors(['articles' => 'Articles must be an array.'])
                ->withInput();
        }

        $articles = $this->filterArticles(collect($articlesArray));

        if ($articles->isEmpty()) {
            \Log::warning('RTV Articles empty after filtering', [
                'original_articles' => $articlesArray,
            ]);
            return back()
                ->withErrors(['articles' => 'Please provide at least one article with article description and RTV quantity.'])
                ->withInput();
        }

        $docNum = $this->generateDocNumber($validated['seriesNumber'] ?? null);
        $userId = auth()->id();
        $storedAttachments = [];

        try {
            DB::transaction(function () use ($validated, $articles, $docNum, $userId, $request, &$storedAttachments) {
                /** @var RTV $rtv */
                $rtv = RTV::create([
                    'doc_num' => $docNum,
                    'branch' => $validated['branch'],
                    'vendor_code' => $validated['vendorCode'],
                    'vendor_name' => $validated['vendorName'] ?? null,
                    'rtv_reference_num' => $validated['rtvReferenceNum'],
                    'attachment_path' => null, // Keep for backward compatibility, but use attachments table
                    'status_id' => 1,
                    'date_created' => now(),
                    'created_by' => $userId,
                ]);

                $itemsToInsert = $articles->map(function ($article) use ($docNum) {
                    return [
                        'rtv_id' => $docNum,
                        'article_num' => $article['articleNo'] ?? null,
                        'article_description' => $article['articleDescription'] ?? null,
                        'ending_inv_qty' => isset($article['endingInvtyQty']) && $article['endingInvtyQty'] !== '' && $article['endingInvtyQty'] !== null
                            ? (float) $article['endingInvtyQty'] 
                            : null,
                        'ending_inv_uom' => $article['endingInvtyUom'] ?? null,
                        'sales_order_qty' => isset($article['salesOrderQty']) && $article['salesOrderQty'] !== '' && $article['salesOrderQty'] !== null
                            ? (float) $article['salesOrderQty'] 
                            : null,
                        'sales_order_uom' => $article['salesOrderUom'] ?? null,
                        'created_at' => now(),
                    ];
                })->toArray();

                if (!empty($itemsToInsert)) {
                    RTVItem::insert($itemsToInsert);
                }

                // Handle multiple file uploads
                $attachments = $this->storeAttachments($request, $docNum);
                $storedAttachments = $attachments;
            });
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Clean up any stored attachments on validation error
            if (!empty($storedAttachments)) {
                foreach ($storedAttachments as $attachment) {
                    if (isset($attachment['path'])) {
                        Storage::disk('public')->delete($attachment['path']);
                    }
                }
            }

            return back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Throwable $e) {
            // Clean up any stored attachments on error
            if (!empty($storedAttachments)) {
                foreach ($storedAttachments as $attachment) {
                    if (isset($attachment['path'])) {
                        Storage::disk('public')->delete($attachment['path']);
                    }
                }
            }

            $errorMessage = $e->getMessage();
            
            \Log::error('RTV Creation Error: ' . $errorMessage, [
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->all(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'validated' => $validated ?? null,
                'articles_count' => isset($articles) ? $articles->count() : 0,
            ]);

            // Provide more specific error messages for common issues
            if (str_contains($errorMessage, 'SQLSTATE')) {
                if (str_contains($errorMessage, 'Integrity constraint violation')) {
                    $errorMessage = 'Database constraint violation. Please check your data.';
                } elseif (str_contains($errorMessage, 'Column cannot be null')) {
                    $errorMessage = 'Required field is missing. Please check all required fields.';
                } elseif (str_contains($errorMessage, 'Duplicate entry')) {
                    $errorMessage = 'A record with this information already exists.';
                }
            } elseif (str_contains($errorMessage, 'Call to a member function')) {
                $errorMessage = 'Data format error. Please check your article data.';
            } else {
                // For development, show the actual error message
                if (config('app.debug')) {
                    $errorMessage = 'Error: ' . $errorMessage;
                } else {
                    $errorMessage = 'Failed to create RTV. Please try again later.';
                }
            }

            return back()
                ->withErrors(['error' => $errorMessage])
                ->withInput();
        }

        return redirect()->back()->with('success', 'RTV created successfully!');
    }

    /**
     * Display the specified RTV.
     */
    public function show(int $id): Response
    {
        $rtv = RTV::with(['items', 'attachments', 'creator', 'status'])->findOrFail($id);

        // Fetch materials and get unique material_name values
        $materials = Material::select('material_name')
            ->distinct()
            ->orderBy('material_name')
            ->pluck('material_name')
            ->toArray();

        return Inertia::render('rtv/View', [
            'rtv' => $this->transformRtv($rtv),
            'articleDescriptions' => $materials,
            'vendors' => [], // Add vendors if needed
        ]);
    }

    /**
     * Update the specified RTV.
     */
    public function update(Request $request, int $id)
    {
        $rtv = RTV::findOrFail($id);

        // Handle FormData - articles might come as JSON string
        $requestData = $request->all();
        if (isset($requestData['articles']) && is_string($requestData['articles'])) {
            $requestData['articles'] = json_decode($requestData['articles'], true);
            $request->merge($requestData);
        }

        $attachmentUploadErrors = $this->detectInvalidAttachments($request->file('attachments'));
        if (!empty($attachmentUploadErrors)) {
            return response()->json([
                'message' => 'Attachment upload failed.',
                'errors' => $attachmentUploadErrors,
            ], 422);
        }

        $validated = $request->validate([
            'branch' => 'required|string|max:255',
            'seriesNumber' => 'nullable|string|max:50',
            'vendorCode' => 'required|string|max:50',
            'vendorName' => 'nullable|string|max:255',
            'rtvReferenceNum' => 'nullable|string|max:100',
            'articles' => 'required|array|min:1',
            'articles.*.articleNo' => 'nullable|string|max:100',
            'articles.*.articleDescription' => 'required|string|max:500',
            'articles.*.endingInvtyQty' => 'nullable|numeric',
            'articles.*.endingInvtyUom' => 'nullable|string|max:50',
            'articles.*.salesOrderQty' => 'required|numeric',
            'articles.*.salesOrderUom' => 'nullable|string|max:50',
            'attachments' => 'nullable|array',
            'attachments.*' => 'nullable|file',
            'attachmentsToDelete' => 'nullable|array',
            'attachmentsToDelete.*' => 'nullable|integer|exists:tbl_rtv_attachments,id',
        ], [], [
            'seriesNumber' => 'series number',
            'vendorCode' => 'vendor code',
            'vendorName' => 'vendor name',
            'rtvReferenceNum' => 'RTV reference number',
            'articles.*.articleDescription' => 'article description',
            'articles.*.endingInvtyQty' => 'ending inventory quantity',
            'articles.*.endingInvtyUom' => 'ending inventory UOM',
            'articles.*.salesOrderQty' => 'sales order quantity',
        ]);

        $articles = $this->filterArticles(collect($validated['articles']));

        if ($articles->isEmpty()) {
            return response()->json([
                'message' => 'Please provide at least one article with complete details.'
            ], 422);
        }

        $oldDocNum = $rtv->doc_num;
        $docNum = $validated['seriesNumber'] 
            ? $this->formatDocNumber($validated['seriesNumber']) 
            : $oldDocNum;

        try {
            DB::transaction(function () use ($rtv, $validated, $articles, $docNum, $oldDocNum, $request) {
                // Update RTV first
                $rtv->update([
                    'doc_num' => $docNum,
                    'branch' => $validated['branch'],
                    'vendor_code' => $validated['vendorCode'],
                    'vendor_name' => $validated['vendorName'] ?? null,
                    'rtv_reference_num' => $validated['rtvReferenceNum'] ?? null,
                ]);

                // If doc_num changed, update rtv_id in items and attachments before deleting
                if ($oldDocNum !== $docNum) {
                    RTVItem::where('rtv_id', $oldDocNum)->update(['rtv_id' => $docNum]);
                    RTVAttachment::where('rtv_id', $oldDocNum)->update(['rtv_id' => $docNum]);
                }

                // Delete existing items (now using correct doc_num)
                RTVItem::where('rtv_id', $docNum)->delete();

                // Insert new items
                RTVItem::insert(
                    $articles->map(function ($article) use ($docNum) {
                        return [
                            'rtv_id' => $docNum,
                            'article_num' => $article['articleNo'],
                            'article_description' => $article['articleDescription'],
                            'ending_inv_qty' => $article['endingInvtyQty'],
                            'ending_inv_uom' => $article['endingInvtyUom'],
                            'sales_order_qty' => $article['salesOrderQty'],
                            'sales_order_uom' => $article['salesOrderUom'],
                            'created_at' => now(),
                        ];
                    })->toArray()
                );

                // Handle attachment deletions
                if (isset($validated['attachmentsToDelete']) && is_array($validated['attachmentsToDelete'])) {
                    $attachmentsToDelete = RTVAttachment::whereIn('id', $validated['attachmentsToDelete'])
                        ->where('rtv_id', $docNum)
                        ->get();
                    
                    foreach ($attachmentsToDelete as $attachment) {
                        // Delete file from storage
                        if ($attachment->attachment_path) {
                            Storage::disk('public')->delete($attachment->attachment_path);
                        }
                        // Delete database record
                        $attachment->delete();
                    }
                }

                // Handle new file uploads
                if ($request->hasFile('attachments')) {
                    $this->storeAttachments($request, $docNum);
                }
            });

            return response()->json([
                'message' => 'RTV updated successfully.'
            ], 200);
        } catch (\Throwable $e) {
            \Log::error('RTV Update Error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->all(),
            ]);

            return response()->json([
                'message' => 'Failed to update RTV. Please try again later.'
            ], 500);
        }
    }

    /**
     * Cancel the specified RTV.
     */
    public function cancel(int $id)
    {
        $rtv = RTV::findOrFail($id);

        // Check if RTV is already cancelled
        if ($rtv->status_id === 5) {
            return response()->json([
                'message' => 'RTV is already cancelled.'
            ], 400);
        }

        try {
            // Update status to cancelled (assuming status_id 5 is cancelled)
            $rtv->update([
                'status_id' => 5
            ]);

            return response()->json([
                'message' => 'RTV cancelled successfully.'
            ], 200);
        } catch (\Throwable $e) {
            \Log::error('RTV Cancel Error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'Failed to cancel RTV. Please try again later.'
            ], 500);
        }
    }

    /**
     * Normalize and filter article entries.
     */
    protected function filterArticles(Collection $articles): Collection
    {
        return $articles->map(function ($article) {
            // Normalize empty strings to null
            $endingInvtyQty = $article['endingInvtyQty'] ?? null;
            $endingInvtyQty = ($endingInvtyQty === '' || $endingInvtyQty === null) ? null : (float) $endingInvtyQty;
            
            $salesOrderQty = $article['salesOrderQty'] ?? null;
            $salesOrderQty = ($salesOrderQty === '' || $salesOrderQty === null) ? null : (float) $salesOrderQty;
            
            return [
                'articleNo' => !empty($article['articleNo']) ? trim($article['articleNo']) : null,
                'articleDescription' => !empty($article['articleDescription']) ? trim($article['articleDescription']) : null,
                'endingInvtyQty' => $endingInvtyQty,
                'endingInvtyUom' => !empty($article['endingInvtyUom']) ? trim($article['endingInvtyUom']) : null,
                'salesOrderQty' => $salesOrderQty,
                'salesOrderUom' => !empty($article['salesOrderUom']) ? trim($article['salesOrderUom']) : null,
            ];
        })->filter(function ($article) {
            // Only keep articles that have both required fields
            return !empty($article['articleDescription']) && 
                   $article['salesOrderQty'] !== null;
        })->values();
    }

    /**
     * Generate or normalize the RTV document number.
     */
    protected function generateDocNumber(?string $seriesNumber): string
    {
        if (!empty($seriesNumber)) {
            return $this->formatDocNumber($seriesNumber);
        }

        // Get the numeric identifier from work_flow_type table for RTV
        $prefix = \App\Models\WorkflowType::getDocNumberPrefix('RTV') ?? '0404';
        // Format: prefix + YY + MM + DD + HH + MM
        // Example: 04042601120913 (prefix + 26 + 01 + 12 + 09 + 13)
        $currentTime = now();
        $docNum = $prefix . $currentTime->format('ymdHi');
        
        // If duplicate exists, add 2 minutes and try again
        while (\App\Models\RTV::where('doc_num', $docNum)->exists()) {
            $currentTime = $currentTime->addMinutes(2);
            $docNum = $prefix . $currentTime->format('ymdHi');
        }

        return $docNum;
    }

    /**
     * Persist multiple attachments and return array of stored attachment data.
     */
    protected function storeAttachments(Request $request, string $docNum): array
    {
        $storedAttachments = [];

        // Handle multiple files from 'attachments' array
        if ($request->hasFile('attachments')) {
            $files = $request->file('attachments');
            
            // Ensure it's an array (even if single file)
            if (!is_array($files)) {
                $files = [$files];
            }

            foreach ($files as $file) {
                if ($file && $file->isValid()) {
                    $path = $file->store('rtv_attachments', 'public');
                    $originalName = $file->getClientOriginalName();
                    $mimeType = $file->getMimeType();
                    $fileSize = $file->getSize();

                    $attachmentData = [
                        'rtv_id' => $docNum,
                        'attachment_path' => $path,
                        'attachment_name' => $originalName,
                        'file_type' => $mimeType,
                        'file_size' => $fileSize,
                        'created_at' => now(),
                    ];

                    RTVAttachment::create($attachmentData);
                    
                    $storedAttachments[] = [
                        'path' => $path,
                        'name' => $originalName,
                    ];
                }
            }
        }

        // Backward compatibility: Handle single 'attachment' file
        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            if ($file && $file->isValid()) {
                $path = $file->store('rtv_attachments', 'public');
                $originalName = $file->getClientOriginalName();
                $mimeType = $file->getMimeType();
                $fileSize = $file->getSize();

                $attachmentData = [
                    'rtv_id' => $docNum,
                    'attachment_path' => $path,
                    'attachment_name' => $originalName,
                    'file_type' => $mimeType,
                    'file_size' => $fileSize,
                    'created_at' => now(),
                ];

                RTVAttachment::create($attachmentData);
                
                $storedAttachments[] = [
                    'path' => $path,
                    'name' => $originalName,
                ];
            }
        }

        return $storedAttachments;
    }

    /**
     * Persist attachment and return the relative storage path.
     * @deprecated Use storeAttachments() instead for multiple file support
     */
    protected function storeAttachment(Request $request): ?string
    {
        if (!$request->hasFile('attachment')) {
            return null;
        }

        return $request->file('attachment')->store('rtv_attachments', 'public');
    }

    /**
     * Normalize RTV payload for the frontend table.
     */
    private function transformRtv(RTV $rtv): array
    {
        $rtv->loadMissing(['items', 'attachments', 'creator', 'status']);
        $firstItem = $rtv->items->first();

        return [
            'id' => $rtv->id,
            'doc_num' => $rtv->doc_num ? $this->formatDocNumber($rtv->doc_num) : null,
            'branch' => $rtv->branch,
            'vendor_code' => $rtv->vendor_code,
            'vendor_name' => $rtv->vendor_name,
            'rtv_reference_num' => $rtv->rtv_reference_num,
            'status_id' => $rtv->status_id,
            'status' => $rtv->status ? [
                'id' => $rtv->status->id,
                'status_name' => $rtv->status->status_name,
            ] : null,
            'date_created' => optional($rtv->date_created)->toISOString(),
            'attachment_path' => $rtv->attachment_path, // Keep for backward compatibility
            'created_by' => $rtv->created_by,
            'created_by_user' => $rtv->creator ? [
                'id' => $rtv->creator->id,
                'user_firstname' => $rtv->creator->user_firstname,
                'user_lastname' => $rtv->creator->user_lastname,
                'username' => $rtv->creator->username,
                'full_name' => $rtv->creator->full_name,
                'display_name' => $rtv->creator->display_name,
            ] : null,
            'items' => $rtv->items->map(function ($item) {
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
            'attachments' => $rtv->attachments->map(function ($attachment) {
                return [
                    'id' => $attachment->id,
                    'attachment_path' => $attachment->attachment_path,
                    'attachment_name' => $attachment->attachment_name,
                    'file_type' => $attachment->file_type,
                    'file_size' => $attachment->file_size,
                    'created_at' => optional($attachment->created_at)->toISOString(),
                ];
            }),
            'article_num' => $firstItem->article_num ?? null,
            'article_description' => $firstItem->article_description ?? null,
            'ending_inv_qty' => $firstItem->ending_inv_qty ?? null,
            'ending_inv_uom' => $firstItem->ending_inv_uom ?? null,
            'sales_order_qty' => $firstItem->sales_order_qty ?? null,
            'sales_order_uom' => $firstItem->sales_order_uom ?? null,
        ];
    }

    /**
     * Ensure doc numbers consistently use the numeric RTV prefix.
     */
    private function formatDocNumber(string $docNum): string
    {
        $trimmed = trim($docNum);

        if ($trimmed === '') {
            $prefix = \App\Models\WorkflowType::getDocNumberPrefix('RTV') ?? '0404';
            return $prefix;
        }

        // Remove "RTV:" prefix if present
        $trimmed = preg_replace('/^RTV:/i', '', $trimmed);
        
        $prefix = \App\Models\WorkflowType::getDocNumberPrefix('RTV') ?? '0404';
        
        // If it already starts with the numeric prefix, use as-is, otherwise prepend it
        return str_starts_with($trimmed, $prefix) 
            ? $trimmed 
            : $prefix . $trimmed;
    }

    /**
     * Calculate the effective upload size limit (in kilobytes) based on PHP configuration.
     */
    protected function getUploadSizeLimitBytes(): int
    {
        $uploadMax = $this->parseIniSizeToBytes(ini_get('upload_max_filesize'));
        $postMax = $this->parseIniSizeToBytes(ini_get('post_max_size'));

        $candidates = array_filter([$uploadMax, $postMax], fn ($value) => $value > 0);
        $limitInBytes = !empty($candidates) ? min($candidates) : ($uploadMax ?: $postMax);

        return $limitInBytes > 0 ? (int) $limitInBytes : 0;
    }

    protected function getUploadSizeLimitKilobytes(): int
    {
        $bytes = $this->getUploadSizeLimitBytes();

        if ($bytes <= 0) {
            return 0;
        }

        return (int) floor($bytes / 1024);
    }

    /**
     * Convert ini shorthand values (e.g. 2M, 1G) to bytes.
     */
    protected function parseIniSizeToBytes(?string $value): int
    {
        if ($value === null) {
            return 0;
        }

        $value = trim($value);

        if ($value === '') {
            return 0;
        }

        $lastChar = strtolower($value[strlen($value) - 1]);

        if (in_array($lastChar, ['g', 'm', 'k'], true)) {
            $number = (float) substr($value, 0, -1);

            switch ($lastChar) {
                case 'g':
                    $number *= 1024;
                    // no break intentionally
                case 'm':
                    $number *= 1024;
                    // no break intentionally
                case 'k':
                    $number *= 1024;
            }

            return (int) round($number);
        }

        return (int) $value;
    }

    /**
     * Detect invalid attachment uploads before validation runs.
     */
    protected function detectInvalidAttachments($attachments): array
    {
        if (!$attachments) {
            return [];
        }

        if (!is_array($attachments)) {
            $attachments = [$attachments];
        }

        $errors = [];
        $limitInBytes = $this->getUploadSizeLimitBytes();

        foreach ($attachments as $index => $file) {
            if (!$file) {
                continue;
            }

            if (!$file->isValid()) {
                $message = method_exists($file, 'getErrorMessage')
                    ? $file->getErrorMessage()
                    : 'Failed to upload attachment.';

                $errors["attachments.$index"] = [$message];
                continue;
            }

            $mimeType = $file->getMimeType();
            if (is_string($mimeType) && str_starts_with(strtolower($mimeType), 'video/')) {
                $errors["attachments.$index"] = ['Video files are not allowed.'];
                continue;
            }

            if ($limitInBytes > 0 && $file->getSize() > $limitInBytes) {
                $errors["attachments.$index"] = [
                    sprintf(
                        'The file "%s" exceeds the server upload limit (%s).',
                        $file->getClientOriginalName(),
                        $this->formatBytes($limitInBytes)
                    )
                ];
            }
        }

        return $errors;
    }

    protected function formatBytes(int $bytes): string
    {
        if ($bytes <= 0) {
            return '0 bytes';
        }

        $units = ['bytes', 'KB', 'MB', 'GB', 'TB'];
        $power = min((int) floor(log($bytes, 1024)), count($units) - 1);

        return round($bytes / (1024 ** $power), 2) . ' ' . $units[$power];
    }
}


