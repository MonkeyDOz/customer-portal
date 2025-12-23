<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tbl_sales_order_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sales_order_id');

            // Line item details
            $table->string('item', 10)->comment('Line item number (e.g., 10, 20, 30)');
            $table->string('material', 100)->nullable()->comment('Material/Article number');
            $table->decimal('order_quantity', 10, 2)->default(0)->comment('Order quantity');
            $table->string('unit', 50)->nullable()->comment('Unit of measure');
            $table->boolean('s')->default(false)->comment('Selected flag');

            // Description and additional fields
            $table->string('description', 500)->nullable()->comment('Material description');
            $table->string('customer_material_numb', 100)->nullable()->comment('Customer material number');
            $table->string('itca', 50)->nullable()->comment('ITCA field');
            $table->string('dgip', 50)->nullable()->comment('DGIP field');
            $table->string('hl', 50)->nullable()->comment('HL field');
            $table->string('itm', 50)->nullable()->comment('ITM field');
            $table->string('d', 50)->nullable()->comment('D field');

            $table->dateTime('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));

            // Indexes for better query performance
            $table->index('sales_order_id');
            $table->index('material');
            $table->index('item');

            // Foreign key constraint
            $table->foreign('sales_order_id')
                ->references('id')
                ->on('tbl_sales_orders')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_sales_order_items');
    }
};
