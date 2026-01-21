<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('tbl_attachment_type')->insert([
            [
                'id' => 12,
                'doc_ref_number' => 'ATMNT-012',
                'attachment_name' => 'Billing Documents',
                'doc_sub_name' => 'billing_documents_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 13,
                'doc_ref_number' => 'ATMNT-013',
                'attachment_name' => 'BIR Form 2303 Duplicate',
                'doc_sub_name' => 'bir_form_2303_duplicate_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('tbl_attachment_type')
            ->whereIn('doc_ref_number', ['ATMNT-012', 'ATMNT-013'])
            ->delete();
    }
};
