<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tbl_rtv_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('rtv_id');

            $table->string('article_num', 100)->nullable();
            $table->string('article_description', 500)->nullable();
            $table->decimal('ending_inv_qty', 15, 2)->nullable();
            $table->string('ending_inv_uom', 50)->nullable();
            $table->decimal('sales_order_qty', 15, 2)->nullable();
            $table->string('sales_order_uom', 50)->nullable();

            $table->dateTime('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));

            $table->index('rtv_id');
            $table->index('article_num');

            $table->foreign('rtv_id')
                ->references('id')
                ->on('tbl_rtv')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_rtv_items');
    }
};


