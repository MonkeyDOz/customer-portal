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
        Schema::create('tbl_statement_of_account_item', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('statement_of_account_id');
            $table->unsignedBigInteger('billing_info_raw_data_id')->nullable();
            $table->string('document_number', 100)->nullable();
            $table->string('sales_invoice_number', 100)->nullable();
            $table->date('document_date')->nullable();
            $table->date('due_date')->nullable();
            $table->string('po_number', 100)->nullable();
            $table->decimal('amount', 15, 2)->default(0);
            $table->text('remarks')->nullable();
            $table->integer('sequence')->default(0);
            $table->timestamps();
            
            $table->foreign('statement_of_account_id')->references('id')->on('tbl_statement_of_account')->onDelete('cascade');
            $table->foreign('billing_info_raw_data_id')->references('id')->on('tbl_billing_info_raw_data')->onDelete('set null');
            $table->index('statement_of_account_id');
            $table->index('billing_info_raw_data_id');
            $table->index('document_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_statement_of_account_item');
    }
};
