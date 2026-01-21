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
        Schema::table('tbl_payment_proofs', function (Blueprint $table) {
            $table->string('payment_currency', 10)->nullable()->after('payment_amount')->comment('Currency code (PHP, JPY, USD, etc.)');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_payment_proofs', function (Blueprint $table) {
            $table->dropColumn('payment_currency');
        });
    }
};
