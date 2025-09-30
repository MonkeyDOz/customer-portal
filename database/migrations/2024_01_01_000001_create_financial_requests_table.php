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
        Schema::create('financial_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_type', 10);
            $table->string('company', 150);
            $table->string('doc_type', 150)->nullable();
            $table->string('doc_number', 150)->unique();
            $table->date('doc_date');
            $table->string('cost_center', 150)->nullable();
            $table->string('expenditure_type', 50)->nullable();
            $table->decimal('balance', 15, 2)->nullable();
            $table->decimal('budget', 15, 2)->nullable();
            $table->string('currency', 10)->nullable();
            $table->decimal('amount_figures', 15, 2)->nullable();
            $table->string('payee', 255)->nullable();
            $table->string('amount_in_words', 500)->nullable();
            $table->text('payment_for')->nullable();
            $table->text('special_instructions')->nullable();
            $table->boolean('is_budgeted')->default(false);
            $table->string('from_company', 150)->nullable();
            $table->string('to_company', 150)->nullable();
            $table->boolean('credit_to_payroll')->default(false);
            $table->boolean('issue_check')->default(false);
            $table->string('status', 50)->default('pending');
            $table->unsignedBigInteger('created_by_user_id');
            $table->timestamps();
            
            $table->index(['request_type', 'company']);
            $table->index(['created_by_user_id']);
            $table->index(['status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('financial_requests');
    }
};
