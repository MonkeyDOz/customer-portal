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
        Schema::table('tbl_billing_info_upload', function (Blueprint $table) {
            // Make customer_code nullable so uploads without a customer_code don't fail
            $table->string('customer_code', 50)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_billing_info_upload', function (Blueprint $table) {
            // Revert customer_code back to NOT NULL (original definition)
            $table->string('customer_code', 50)->nullable(false)->change();
        });
    }
};
