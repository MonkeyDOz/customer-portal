<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tbl_billing_info_raw_data', function (Blueprint $table) {
            $table->string('company_code', 50)->nullable()->after('document_number');
            $table->string('document_type', 50)->nullable()->after('company_code');
            $table->string('special_gl_ind', 50)->nullable()->after('document_type');
            $table->date('posting_date')->nullable()->after('document_date');
            $table->text('document_header_text')->nullable()->after('posting_date');
            $table->text('text')->nullable()->after('document_header_text');
            $table->string('business_place', 50)->nullable()->after('text');
            $table->string('fiscal_year', 10)->nullable()->after('business_place');
            $table->string('posting_period', 10)->nullable()->after('fiscal_year');
            $table->string('profit_center', 50)->nullable()->after('posting_period');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_billing_info_raw_data', function (Blueprint $table) {
            $table->dropColumn([
                'company_code',
                'document_type',
                'special_gl_ind',
                'posting_date',
                'document_header_text',
                'text',
                'business_place',
                'fiscal_year',
                'posting_period',
                'profit_center',
            ]);
        });
    }
};
