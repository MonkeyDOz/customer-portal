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
        Schema::create('tbl_statement_of_account', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('billing_info_upload_id')->nullable();
            $table->string('customer_code', 50);
            $table->string('customer_name', 255)->nullable();
            $table->date('date_from');
            $table->date('date_to');
            $table->integer('records_count')->default(0);
            $table->decimal('total_amount', 15, 2)->default(0);
            $table->string('currency', 10)->default('PHP');
            $table->string('payment_terms', 50)->default('NET 30');
            $table->enum('status', ['draft', 'generated', 'sent', 'paid'])->default('generated');
            $table->timestamp('archived_at')->nullable();
            $table->unsignedBigInteger('generated_by')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            
            $table->foreign('billing_info_upload_id')->references('id')->on('tbl_billing_info_upload')->onDelete('set null');
            $table->index('customer_code');
            $table->index('billing_info_upload_id');
            $table->index('date_from');
            $table->index('date_to');
            $table->index('status');
            $table->index('archived_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_statement_of_account');
    }
};
