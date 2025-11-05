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
        Schema::table('tbl_general_info', function (Blueprint $table) {
            $table->string('bp_code', 50)->nullable()->after('bill_to_party');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_general_info', function (Blueprint $table) {
            $table->dropColumn('bp_code');
        });
    }
};
