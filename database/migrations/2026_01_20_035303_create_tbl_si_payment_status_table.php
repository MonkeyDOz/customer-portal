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
        Schema::create('tbl_si_payment_status', function (Blueprint $table) {
            $table->id();
            $table->string('sales_invoice_number', 100)->unique()->comment('Sales Invoice Number (unique identifier)');
            $table->unsignedBigInteger('billing_info_raw_data_id')->nullable()->comment('Link to billing info record');
            $table->string('customer_code', 50)->nullable()->comment('Customer code for quick reference');
            $table->string('customer_name', 255)->nullable()->comment('Customer name for quick reference');
            $table->decimal('invoice_amount', 15, 2)->default(0)->comment('Original invoice amount from billing info');
            $table->decimal('total_paid_amount', 15, 2)->default(0)->comment('Sum of all payment proofs for this SI');
            $table->decimal('remaining_balance', 15, 2)->default(0)->comment('Remaining balance (invoice_amount - total_paid_amount)');
            $table->enum('payment_status', ['unpaid', 'partial', 'paid', 'overpaid'])->default('unpaid');
            $table->integer('payment_count')->default(0)->comment('Number of payment proofs for this SI');
            $table->date('invoice_date')->nullable()->comment('Invoice date from billing info');
            $table->date('due_date')->nullable()->comment('Due date from billing info');
            $table->date('first_payment_date')->nullable()->comment('Date of first payment');
            $table->date('last_payment_date')->nullable()->comment('Date of most recent payment');
            $table->boolean('is_late')->default(false)->comment('True if payment is past due date and not fully paid');
            $table->boolean('is_delinquent')->default(false)->comment('True if significantly overdue (configurable threshold)');
            $table->integer('days_overdue')->default(0)->comment('Number of days past due date');
            $table->text('notes')->nullable()->comment('Additional notes about payment status');
            $table->timestamp('status_calculated_at')->nullable()->comment('When payment status was last calculated');
            $table->timestamps();
            
            $table->foreign('billing_info_raw_data_id')->references('id')->on('tbl_billing_info_raw_data')->onDelete('set null');
            $table->index('sales_invoice_number');
            $table->index('billing_info_raw_data_id');
            $table->index('customer_code');
            $table->index('payment_status');
            $table->index('is_late');
            $table->index('is_delinquent');
            $table->index('due_date');
            $table->index(['payment_status', 'is_late']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_si_payment_status');
    }
};
