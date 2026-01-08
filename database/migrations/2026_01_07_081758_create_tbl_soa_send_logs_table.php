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
        Schema::create('tbl_soa_send_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('statement_of_account_id');
            $table->string('recipient_email', 255);
            $table->string('recipient_name', 255)->nullable();
            $table->enum('status', ['success', 'failed', 'pending'])->default('pending');
            $table->text('error_message')->nullable();
            $table->text('smtp_error')->nullable();
            $table->string('message_id', 255)->nullable(); // Email message ID for tracking
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable(); // If we can track delivery
            $table->timestamp('opened_at')->nullable(); // If we can track opens (requires tracking pixel)
            $table->json('metadata')->nullable(); // Store additional info like PDF attachment status, etc.
            $table->unsignedBigInteger('sent_by')->nullable(); // User who triggered the send
            $table->timestamps();
            
            $table->foreign('statement_of_account_id')->references('id')->on('tbl_statement_of_account')->onDelete('cascade');
            $table->index('statement_of_account_id');
            $table->index('recipient_email');
            $table->index('status');
            $table->index('sent_at');
            $table->index(['statement_of_account_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_soa_send_logs');
    }
};
