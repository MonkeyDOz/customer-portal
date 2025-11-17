<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\GeneralInfo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use App\Services\WorkflowService;

class GeneralInfoController extends Controller
{
    /**
     * Store a newly created resource in storage.
     */
    public function store(\App\Http\Requests\GeneralInfoRequest $request)
    {
        try {
            return DB::transaction(function () use ($request) {
                $data = $request->validated();

                // System fields
                $data['doc_id'] = GeneralInfo::generateDocId();
                $data['status_id'] = $data['status_id'] ?? 1;
                $data['date_created'] = now()->format('Y-m-d H:i:s');
                $data['created_by'] = auth()->user()->display_name ?? 'System';

                // Process uploaded documents if any
                if ($request->has('uploaded_documents')) {
                    $this->processUploadedDocuments($data, $request->input('uploaded_documents'));
                }

                $generalInfo = GeneralInfo::create($data);
                
                // Set date_created separately
                $generalInfo->date_created = now();
                $generalInfo->save();

                // Initialize workflow for CSTMR using generated doc_id
                try {
                    /** @var WorkflowService $workflow */
                    $workflow = app()->make(WorkflowService::class);
                    $workflow->initializeWorkflow(
                        'CSTMR',
                        (string)$data['doc_id'],
                        (string)($data['company'] ?? ''),
                        (string)($data['division'] ?? ''),
                        (string)($data['created_by'] ?? (auth()->user()->display_name ?? 'System'))
                    );
                } catch (\Throwable $e) {
                    // Do not fail the main transaction on workflow init; log for investigation
                    \Log::error('Failed to initialize CSTMR workflow: '.$e->getMessage());
                }

                return response()->json([
                    'success' => true,
                    'message' => 'General info created successfully',
                    'data' => $generalInfo
                ], 201);
            });
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create general info',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Process already uploaded documents and link them to general info
     * 
     */
    private function processUploadedDocuments(array &$data, array $uploadedDocuments)
{
    // Group uploaded doc IDs by attachment's doc_sub_name (e.g., 'two_valid_ids_doc_id')
    $grouped = [];

    foreach ($uploadedDocuments as $document) {
        if (!isset($document['field'], $document['id'])) continue;

        \DB::table('tbl_customer_documents')
            ->where('id', $document['id'])
            ->update(['doc_id' => $data['doc_id']]);

        $attachmentType = \DB::table('tbl_attachment_type')
            ->where('doc_ref_number', $document['attachment_type'])
            ->first();

        if ($attachmentType) {
            $field = $attachmentType->doc_sub_name;
            if (!isset($grouped[$field])) $grouped[$field] = [];
            $grouped[$field][] = (string) $document['id'];
        }
    }

    // Fields that may have multiple files → store as comma-separated string (exploded)
    $multiFields = ['two_valid_ids_doc_id'];

    foreach ($grouped as $field => $ids) {
        // Normalize: unique, numeric-only, remove empties
        $ids = array_values(array_filter(array_unique(array_map(function ($v) {
            return preg_replace('/\D+/', '', (string)$v);
        }, $ids))));

        if (in_array($field, $multiFields, true)) {
            // Comma-separated list (e.g., "12,34,56")
            $data[$field] = implode(',', $ids) ?: null;
        } else {
            // Single-file fields keep first id
            $data[$field] = $ids[0] ?? null;
        }
    }
}

public function update(\Illuminate\Http\Request $request, \App\Models\GeneralInfo $generalInfo)
{
    try {
        return \Illuminate\Support\Facades\DB::transaction(function () use ($request, $generalInfo) {
            // Only accept fillable attributes
            $fillable = (new \App\Models\GeneralInfo)->getFillable();
            $data = $request->only($fillable);

            // Ensure doc_id stays consistent with existing record
            $data['doc_id'] = $generalInfo->doc_id;

            // Optional normalization (keep it light; frontend already normalizes)
            // - booleans
            foreach (['trade_discount', 'trade_asset_request'] as $boolField) {
                if (array_key_exists($boolField, $data)) {
                    $v = $data[$boolField];
                    $data[$boolField] = is_bool($v) ? $v : filter_var($v, FILTER_VALIDATE_BOOL);
                }
            }

            // If the request included uploaded_documents (IDs after separate upload), attach them
            if ($request->has('uploaded_documents') && is_array($request->input('uploaded_documents'))) {
                $tmp = $data; // pass-by-ref requires an array var
                $tmp['doc_id'] = $generalInfo->doc_id;
                $this->processUploadedDocuments($tmp, $request->input('uploaded_documents'));
                $data = array_merge($data, $tmp);
            }

            $generalInfo->fill($data);
            $generalInfo->save();

            return response()->json([
                'success' => true,
                'message' => 'General info updated successfully',
                'data' => $generalInfo->fresh(),
            ]);
        });
    } catch (\Throwable $e) {
        return response()->json([
            'success' => false,
            'message' => 'Failed to update general info',
            'error' => $e->getMessage(),
        ], 500);
    }
}
}