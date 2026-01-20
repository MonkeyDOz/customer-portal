<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\GeneralInfo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Database\QueryException;
use App\Services\WorkflowService;
use App\Services\CustomerAccountService;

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
                
                // Log validated data for debugging (excluding sensitive info)
                \Log::info('Creating general info', [
                    'validated_fields_count' => count($data),
                    'has_company' => isset($data['company']),
                    'has_invoice_name' => isset($data['invoice_name']),
                    'has_email_pd' => isset($data['email_address_pd']),
                    'has_email_ad' => isset($data['email_address_ad']),
                ]);

                // System fields
                $data['doc_id'] = GeneralInfo::generateDocId();
                $data['status_id'] = $data['status_id'] ?? 1;
                $data['date_created'] = now()->format('Y-m-d H:i:s');
                $data['created_by'] = auth()->user()->display_name ?? 'System';
                
                // Ensure bp_code, bill_to_party, and branch_name have default values if not provided
                if (!isset($data['bp_code']) || $data['bp_code'] === '') {
                    $data['bp_code'] = null;
                }
                if (!isset($data['bill_to_party']) || $data['bill_to_party'] === '') {
                    $data['bill_to_party'] = null;
                }
                if (!isset($data['branch_name']) || $data['branch_name'] === '') {
                    $data['branch_name'] = null;
                }
                
                // Filter data to only include fillable fields
                $fillable = (new GeneralInfo)->getFillable();
                $data = array_intersect_key($data, array_flip($fillable));

                // Process uploaded documents if any
                if ($request->has('uploaded_documents')) {
                    $this->processUploadedDocuments($data, $request->input('uploaded_documents'));
                }

                try {
                    $generalInfo = GeneralInfo::create($data);
                } catch (\Illuminate\Database\QueryException $dbError) {
                    \Log::error('Database error creating GeneralInfo', [
                        'error' => $dbError->getMessage(),
                        'sql_state' => $dbError->errorInfo[0] ?? null,
                        'error_code' => $dbError->errorInfo[1] ?? null,
                        'error_message' => $dbError->errorInfo[2] ?? null,
                    ]);
                    throw $dbError;
                }
                
                // Set date_created separately
                $generalInfo->date_created = now();
                $generalInfo->save();

                // Auto-create a customer account tied to this general info
                // Wrap in try-catch so account creation failure doesn't fail the entire transaction
                $accountResult = null;
                try {
                    $accountResult = app(CustomerAccountService::class)->createFromGeneralInfo($generalInfo);
                } catch (\Throwable $accountError) {
                    \Log::error('Customer account creation failed (non-critical): ' . $accountError->getMessage(), [
                        'general_info_id' => $generalInfo->id,
                        'doc_id' => $generalInfo->doc_id,
                        'trace' => $accountError->getTraceAsString()
                    ]);
                    // Set a default result so the transaction can continue
                    $accountResult = [
                        'account' => null,
                        'temporary_password' => null,
                        'skipped_reason' => 'Account creation failed: ' . $accountError->getMessage(),
                    ];
                }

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

                $responseData = $generalInfo->toArray();
                $responseData['customer_account_id'] = $accountResult['account']->id ?? null;
                $responseData['customer_id'] = $accountResult['account']->customer_id ?? null;
                $responseData['customer_account_temporary_password'] = $accountResult['temporary_password'] ?? null;
                $responseData['customer_account_skipped_reason'] = $accountResult['skipped_reason'] ?? null;

                return response()->json([
                    'success' => true,
                    'message' => 'General info created successfully',
                    'data' => $responseData
                ], 201);
            });
        } catch (\Throwable $e) {
            \Log::error('Failed to create general info: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->except(['password', 'token'])
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create general info',
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine()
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