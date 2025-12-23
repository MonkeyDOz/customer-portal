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
        Schema::create('tbl_sales_orders', function (Blueprint $table) {
            $table->id();

            // Reference to original Order Slip
            $table->unsignedBigInteger('order_slip_id')->nullable()->comment('Reference to original Order Slip ID');
            $table->string('order_slip_doc_num', 50)->nullable()->comment('Reference to original Order Slip document number');

            // Sales Order Details
            $table->string('service_order', 50)->nullable()->comment('Sales Order number');
            $table->string('sold_to_party', 50)->nullable()->comment('Sold-To Party BP Code');
            $table->string('sold_to_party_name', 255)->nullable()->comment('Sold-To Party Name');
            $table->string('ship_to_party', 50)->nullable()->comment('Ship-To Party BP Code');
            $table->string('ship_to_party_name', 255)->nullable()->comment('Ship-To Party Name');
            $table->string('po_number', 100)->nullable()->comment('Purchase Order Number');
            $table->decimal('net_value', 12, 2)->default(0)->comment('Net Value');
            $table->date('po_date')->nullable()->comment('PO Date');

            // Sales Tab Fields
            $table->date('req_deliv_date')->nullable()->comment('Required Delivery Date');
            $table->boolean('complete_dlv')->default(false)->comment('Complete Delivery');
            $table->string('delivery_block', 50)->nullable()->comment('Delivery Block');
            $table->string('billing_block', 50)->nullable()->comment('Billing Block');
            $table->string('payment_card', 100)->nullable()->comment('Payment Card');
            $table->string('card_verif_code', 10)->nullable()->comment('Card Verification Code');
            $table->string('payment_terms', 50)->default('NET 30')->comment('Payment Terms');
            $table->string('incoterms', 50)->nullable()->comment('Incoterms');
            $table->string('deliver_plant', 100)->nullable()->comment('Delivery Plant');
            $table->decimal('total_weight', 10, 3)->default(0)->comment('Total Weight');
            $table->decimal('volume', 10, 3)->default(0)->comment('Volume');
            $table->date('pricing_date')->nullable()->comment('Pricing Date');
            $table->date('exp_date')->nullable()->comment('Expiration Date');

            // Status and audit fields
            $table->unsignedBigInteger('status_id')->default(1)->comment('Status ID (1=Pending, 2=Approved, 3=Completed, etc.)');
            $table->timestamp('converted_at')->useCurrent()->comment('Date and time when Order Slip was converted to SO');
            $table->unsignedBigInteger('converted_by')->nullable()->comment('User ID who converted the Order Slip');
            $table->unsignedBigInteger('created_by')->nullable()->comment('User ID who created the record');
            $table->timestamps();

            // Indexes for better query performance
            $table->index('order_slip_id');
            $table->index('order_slip_doc_num');
            $table->index('service_order');
            $table->index('sold_to_party');
            $table->index('ship_to_party');
            $table->index('status_id');
            $table->index('converted_at');
            $table->index('converted_by');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_sales_orders');
    }
};
