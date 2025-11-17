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
        Schema::create('tbl_order_slip_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('order_slip_id');

            $table->string('article_num', 100)->nullable();
            $table->string('article_description', 500)->nullable();
            $table->decimal('ending_inv_qty', 10, 2)->nullable();
            $table->string('ending_inv_uom', 50)->nullable();
            $table->decimal('sales_order_qty', 10, 2)->nullable();
            $table->string('sales_order_uom', 50)->nullable();

            $table->dateTime('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));

            // Indexes for faster lookups
            $table->index('order_slip_id');
            $table->index('article_num');

            $table->foreign('order_slip_id')
                ->references('id')
                ->on('tbl_order_slip')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_order_slip_items');
    }
};

