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
        Schema::create('tbl_attachment_type', function (Blueprint $table) {
            $table->id();
            $table->string('doc_ref_number', 20);
            $table->string('attachment_name', 255);
            $table->string('doc_sub_name', 255);
            $table->timestamps();
        });

        DB::table('tbl_attachment_type')->insert([
            [
                'id' => 1,
                'doc_ref_number' => 'ATMNT-001',
                'attachment_name' => 'Signed Trade Discount Agreement',
                'doc_sub_name' => 'signed_trade_discount_agreement_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 2,
                'doc_ref_number' => 'ATMNT-002',
                'attachment_name' => 'Trade Asset Agreement',
                'doc_sub_name' => 'trade_asset_agreement_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 3,
                'doc_ref_number' => 'ATMNT-003',
                'attachment_name' => 'Certificate of Registration (BIR Form 2303) or Tax Identification Number ID',
                'doc_sub_name' => 'certificate_of_registration_bir_form_2303_or_tin_id_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 4,
                'doc_ref_number' => 'ATMNT-004',
                'attachment_name' => 'Certificate of Registration (BIR Form 2303)',
                'doc_sub_name' => 'certificate_of_registration_bir_form_2303_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 5,
                'doc_ref_number' => 'ATMNT-005',
                'attachment_name' => '2 Valid IDs',
                'doc_sub_name' => 'two_valid_ids_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 6,
                'doc_ref_number' => 'ATMNT-006',
                'attachment_name' => 'Proof of location of business office AND delivery',
                'doc_sub_name' => 'proof_of_location_of_business_office_and_delivery_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 7,
                'doc_ref_number' => 'ATMNT-007',
                'attachment_name' => 'Signed PAW',
                'doc_sub_name' => 'signed_paw_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 8,
                'doc_ref_number' => 'ATMNT-008',
                'attachment_name' => 'Written Endorsement',
                'doc_sub_name' => 'written_endorsement_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 9,
                'doc_ref_number' => 'ATMNT-009',
                'attachment_name' => 'Article of Partnership or Incorporation',
                'doc_sub_name' => 'articles_of_partnership_or_incorporation_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 10,
                'doc_ref_number' => 'ATMNT-010',
                'attachment_name' => 'Business Permit',
                'doc_sub_name' => 'business_permit_doc_id',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 11,
                'doc_ref_number' => 'ATMNT-011',
                'attachment_name' => 'Customer Credit Recommendation Form',
                'doc_sub_name' => 'customer_credit_recommendation_form_doc_id',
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
        Schema::dropIfExists('tbl_attachment_type');
    }
};