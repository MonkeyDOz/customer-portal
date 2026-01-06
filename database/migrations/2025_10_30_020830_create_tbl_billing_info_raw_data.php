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
        Schema::create('tbl_billing_info_raw_data', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('billing_info_upload_id');
            $table->string('document_number', 100)->nullable();
            $table->string('company_code', 50)->nullable();
            $table->string('document_type', 50)->nullable();
            $table->string('special_gl_ind', 50)->nullable();
            $table->string('sales_invoice_number', 100)->nullable();
            $table->date('document_date')->nullable();
            $table->date('posting_date')->nullable();
            $table->text('document_header_text')->nullable();
            $table->text('text')->nullable();
            $table->string('business_place', 50)->nullable();
            $table->string('fiscal_year', 10)->nullable();
            $table->string('posting_period', 10)->nullable();
            $table->string('profit_center', 50)->nullable();
            $table->date('due_date')->nullable();
            $table->decimal('amount', 15, 2)->default(0);
            $table->string('currency', 10)->default('PHP');
            $table->string('customer_code', 50)->nullable();
            $table->string('customer_name', 255)->nullable();
            $table->string('reference', 100)->nullable();
            $table->string('po_number', 100)->nullable();
            $table->text('remarks')->nullable();
            $table->json('raw_data')->nullable();
            $table->timestamps();
            
            $table->foreign('billing_info_upload_id')->references('id')->on('tbl_billing_info_upload')->onDelete('cascade');
            $table->index('billing_info_upload_id');
            $table->index('document_number');
            $table->index('sales_invoice_number');
            $table->index('customer_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_billing_info_raw_data');
    }
};
