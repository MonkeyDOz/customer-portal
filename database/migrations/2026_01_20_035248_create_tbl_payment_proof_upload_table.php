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
        Schema::create('tbl_payment_proof_upload', function (Blueprint $table) {
            $table->id();
            $table->string('batch_name', 255)->nullable()->comment('Optional batch name or description');
            $table->enum('upload_method', ['bulk_upload', 'file_server_dump', 'manual'])->default('bulk_upload');
            $table->integer('total_files')->default(0)->comment('Total files in the batch');
            $table->integer('processed_files')->default(0)->comment('Files processed so far');
            $table->integer('successful_files')->default(0)->comment('Successfully processed files');
            $table->integer('failed_files')->default(0)->comment('Failed to process files');
            $table->integer('matched_files')->default(0)->comment('Files matched to SI numbers');
            $table->integer('unmatched_files')->default(0)->comment('Files that could not be matched to SI');
            $table->enum('upload_status', ['pending', 'processing', 'completed', 'failed', 'cancelled'])->default('pending');
            $table->unsignedBigInteger('uploaded_by')->nullable()->comment('User ID who uploaded the batch');
            $table->text('error_message')->nullable()->comment('Error message if upload failed');
            $table->text('warning_message')->nullable()->comment('Warning messages for partial failures');
            $table->text('processing_log')->nullable()->comment('JSON log of processing details');
            $table->timestamp('started_at')->nullable()->comment('When processing started');
            $table->timestamp('completed_at')->nullable()->comment('When processing completed');
            $table->timestamps();
            
            $table->index('upload_status');
            $table->index('uploaded_by');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_payment_proof_upload');
    }
};
