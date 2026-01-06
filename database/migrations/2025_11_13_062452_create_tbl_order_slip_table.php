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
        Schema::create('tbl_order_slip', function (Blueprint $table) {
            $table->id();
            $table->string('doc_num', 50)->nullable()->comment('Document/Series number');
            $table->string('branch', 255)->nullable()->comment('Branch name');
            $table->string('vendor_code', 50)->nullable()->comment('Vendor code');
            $table->string('vendor_name', 255)->nullable()->comment('Vendor name');
            $table->string('signature')->nullable()->comment('Signature');
            $table->timestamp('approved_date')->nullable()->comment('Approval date');
            $table->string('article_num', 100)->nullable()->comment('Article number');
            $table->string('article_description', 500)->nullable()->comment('Article description');
            $table->decimal('ending_inv_qty', 10, 2)->nullable()->comment('Ending inventory quantity');
            $table->string('ending_inv_uom', 50)->nullable()->comment('Ending inventory unit of measure');
            $table->decimal('sales_order_qty', 10, 2)->nullable()->comment('Sales order quantity');
            $table->string('sales_order_uom', 50)->nullable()->comment('Sales order unit of measure');
            $table->unsignedBigInteger('status_id')->nullable()->comment('Status ID (foreign key to status table)');
            $table->timestamp('date_created')->useCurrent()->comment('Date and time when record was created');
            $table->unsignedBigInteger('created_by')->nullable()->comment('User ID who created the record');
            
            // Indexes for better query performance
            $table->index('doc_num');
            $table->index('vendor_code');
            $table->index('status_id');
            $table->index('date_created');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_order_slip');
    }
};
