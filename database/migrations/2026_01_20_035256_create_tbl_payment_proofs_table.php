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
        Schema::create('tbl_payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('payment_proof_upload_id')->comment('Batch upload this file belongs to');
            $table->string('sales_invoice_number', 100)->nullable()->comment('SI number extracted from filename or matched');
            $table->unsignedBigInteger('billing_info_raw_data_id')->nullable()->comment('Link to billing info record');
            $table->string('original_filename', 255)->comment('Original filename from upload');
            $table->string('stored_filename', 255)->comment('Filename as stored on server');
            $table->string('file_path', 500)->comment('Full path to stored file');
            $table->bigInteger('file_size')->default(0)->comment('File size in bytes');
            $table->string('file_type', 100)->nullable()->comment('MIME type of the file');
            $table->string('file_extension', 10)->nullable()->comment('File extension');
            $table->decimal('payment_amount', 15, 2)->nullable()->comment('Payment amount (if extracted or manually entered)');
            $table->date('payment_date')->nullable()->comment('Payment date (if extracted or manually entered)');
            $table->string('extracted_si_number', 100)->nullable()->comment('SI number extracted from filename');
            $table->enum('mapping_status', ['pending', 'matched', 'unmatched', 'duplicate', 'error'])->default('pending');
            $table->text('mapping_error_message')->nullable()->comment('Error message if mapping failed');
            $table->text('extraction_notes')->nullable()->comment('Notes about data extraction from file');
            $table->unsignedBigInteger('uploaded_by')->nullable()->comment('User ID who uploaded the file');
            $table->timestamp('processed_at')->nullable()->comment('When file was processed');
            $table->timestamps();
            
            $table->foreign('payment_proof_upload_id')->references('id')->on('tbl_payment_proof_upload')->onDelete('cascade');
            $table->foreign('billing_info_raw_data_id')->references('id')->on('tbl_billing_info_raw_data')->onDelete('set null');
            $table->index('payment_proof_upload_id');
            $table->index('sales_invoice_number');
            $table->index('billing_info_raw_data_id');
            $table->index('mapping_status');
            $table->index('extracted_si_number');
            $table->index('payment_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_payment_proofs');
    }
};
