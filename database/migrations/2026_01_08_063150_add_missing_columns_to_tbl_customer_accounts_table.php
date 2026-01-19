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
        Schema::table('tbl_customer_accounts', function (Blueprint $table) {
            if (!Schema::hasColumn('tbl_customer_accounts', 'business_style')) {
                $table->string('business_style', 255)->nullable()->after('bp_code');
            }
            if (!Schema::hasColumn('tbl_customer_accounts', 'tin')) {
                $table->string('tin', 50)->nullable()->after('business_style');
            }
            if (!Schema::hasColumn('tbl_customer_accounts', 'address')) {
                $table->string('address', 500)->nullable()->after('tin');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_customer_accounts', function (Blueprint $table) {
            $table->dropColumn(['business_style', 'tin', 'address']);
        });
    }
};
