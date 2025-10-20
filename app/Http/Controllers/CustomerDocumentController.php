<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CustomerDocumentController extends Controller
{
   

    public function store(Request $request)
{
    $validated = $request->validate([
        'field_key' => 'required|string',
        // This should be the GeneralInfo doc_id when available
        'doc_id' => 'nullable|string|max:50',
        // Intentionally ignore these now
        // 'doc_id_parent' => 'nullable|string|max:50',
        // 'batch_id' => 'nullable|string|max:50',
        'file' => 'required|file|max:20480',
        'uploaded_by' => 'nullable|string|max:100',
    ]);

    $fieldToDocRef = [
        'tradeDiscountAgreement' => 'ATMNT-001',
        'tradeAssetAgreement' => 'ATMNT-002',
        'bir2303FormOrTin' => 'ATMNT-003',
        'bir2303Form' => 'ATMNT-004',
        'validIds' => 'ATMNT-005',
        'proofOfLocation' => 'ATMNT-006',
        'signedPaw' => 'ATMNT-007',
        'writtenEndorsement' => 'ATMNT-008',
        'articleOfPartnership' => 'ATMNT-009',
        'businessPermit' => 'ATMNT-010',
        'customerCreditRecommendationForm' => 'ATMNT-011',
        'billingDocuments' => 'ATMNT-012',
        'bir2303FormDuplicate' => 'ATMNT-013',
    ];

    $fieldKey = $validated['field_key'];
    if (!isset($fieldToDocRef[$fieldKey])) {
        return response()->json(['message' => 'Unknown field for upload.'], 422);
    }

    $attachment = \DB::table('tbl_attachment_type')
        ->where('doc_ref_number', $fieldToDocRef[$fieldKey])
        ->first();

    if (!$attachment) {
        return response()->json(['message' => 'Attachment type not configured.'], 422);
    }

    $file = $validated['file'];

    // Use provided GeneralInfo doc_id; do NOT auto-generate
    $docId = $validated['doc_id'] ?? null;

    // Directory owner key for storage path only; DB doc_id remains as-is
    $ownerKey = $docId ?: ('TEMP-' . \Illuminate\Support\Str::uuid()->toString());

    // sanitize for Windows filesystem (colon etc.)
    $dirKey = str_replace([':', '\\', '/', '*', '?', '"', '<', '>', '|'], '-', $ownerKey);

    $disk = 'public';
    $dir = "customer-documents/{$dirKey}";
    $extension = $file->getClientOriginalExtension();
    $baseName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
    $safeBase = \Illuminate\Support\Str::slug($baseName);
    $filename = $safeBase . '-' . \Illuminate\Support\Str::uuid() . '.' . $extension;

    $storedPath = $file->storeAs($dir, $filename, $disk);
    $size = $file->getSize();
    $now = now();

    $newId = \DB::table('tbl_customer_documents')->insertGetId([
        'doc_id' => $docId,
        'attachment_name' => $attachment->attachment_name,
        'attachment_type' => $attachment->doc_ref_number,
        'date_created' => $now,
        'file_path' => \Storage::disk($disk)->url($storedPath),
        'file_size' => $size,
        'uploaded_by' => $validated['uploaded_by'] ?? (auth()->user()->username ?? null),
        'created_at' => $now,
        'uploaded_at' => $now,
        'status_id' => 1,
    ]);

    return response()->json([
        'message' => 'File uploaded successfully.',
        'id' => $newId,                  // tbl_customer_documents primary key
        'doc_id' => $docId,              // mirrors GeneralInfo doc_id or null
        'attachment_type' => $attachment->doc_ref_number,
        'attachment_name' => $attachment->attachment_name,
        'doc_sub_name' => $attachment->doc_sub_name,
        'file_path' => \Storage::disk($disk)->url($storedPath),
    ], 201);
}

public function view($id)
{
    $document = \DB::table('tbl_customer_documents')
        ->where('id', $id)
        ->first();

    if (!$document) {
        return response()->json(['error' => 'Document not found'], 404);
    }

    $absolute = $this->resolveDocumentAbsolutePath($document->file_path);
    if (!$absolute || !file_exists($absolute)) {
        return response()->json(['error' => 'File not found'], 404);
    }

    $mimeType = mime_content_type($absolute) ?: 'application/octet-stream';
    $fileName = basename($absolute);

    $viewableTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'text/plain', 'text/html', 'text/css', 'text/javascript'
    ];

    if (in_array($mimeType, $viewableTypes, true)) {
        return response()->file($absolute, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="' . $fileName . '"'
        ]);
    } else {
        return response()->download($absolute, $fileName);
    }
}

public function listByDocId(Request $request)
{
    $docId = $request->query('doc_id');
    if (!$docId) {
        return response()->json(['error' => 'doc_id is required'], 422);
    }

    $docs = DB::table('tbl_customer_documents')
        ->where('doc_id', $docId)
        ->orderByDesc('uploaded_at')
        ->get();

    return response()->json($docs);
}

public function findByDocAndType(Request $request)
{
    $docId = $request->query('doc_id');
    $attachmentType = $request->query('attachment_type');
    if (!$docId || !$attachmentType) {
        return response()->json(['error' => 'doc_id and attachment_type are required'], 422);
    }

    $doc = DB::table('tbl_customer_documents')
        ->where('doc_id', $docId)
        ->where('attachment_type', $attachmentType)
        ->orderByDesc('uploaded_at')
        ->first();

    if (!$doc) {
        return response()->json(['error' => 'Document not found'], 404);
    }

    return response()->json($doc);
}

public function download($id)
{
    $document = \DB::table('tbl_customer_documents')
        ->where('id', $id)
        ->first();

    if (!$document) {
        return response()->json(['error' => 'Document not found'], 404);
    }

    $absolute = $this->resolveDocumentAbsolutePath($document->file_path);
    if (!$absolute || !file_exists($absolute)) {
        return response()->json(['error' => 'File not found'], 404);
    }

    return response()->download($absolute, basename($absolute));
}

private function resolveDocumentAbsolutePath($filePathFromDb): ?string
{
    // Normalize: if it's an absolute URL, take just the path
    try {
        $urlPath = parse_url((string)$filePathFromDb, PHP_URL_PATH) ?: (string)$filePathFromDb;
    } catch (\Throwable $e) {
        $urlPath = (string)$filePathFromDb;
    }

    // Most uploads save file_path as /storage/{relative}
    $relative = ltrim(\Illuminate\Support\Str::after($urlPath, '/storage/'), '/');

    // Candidate 1: public disk path using relative
    $disk = \Illuminate\Support\Facades\Storage::disk('public');
    $candidate1 = $disk->path($relative);
    if (is_string($candidate1) && file_exists($candidate1)) {
        return $candidate1;
    }

    // Candidate 2: if DB already stored a disk-relative like "customer-documents/..."
    if ($disk->exists($urlPath)) {
        return $disk->path($urlPath);
    }

    // Candidate 3: if DB stored an absolute filesystem path
    if (is_string($filePathFromDb) && file_exists($filePathFromDb)) {
        return $filePathFromDb;
    }

    return null;
}
}