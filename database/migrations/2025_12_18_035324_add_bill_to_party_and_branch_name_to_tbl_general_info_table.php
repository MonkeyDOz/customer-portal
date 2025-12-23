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
            if (!Schema::hasColumn('tbl_general_info', 'bill_to_party')) {
                $table->string('bill_to_party', 255)->nullable()->after('invoice_name');
            }
            if (!Schema::hasColumn('tbl_general_info', 'branch_name')) {
                $table->string('branch_name', 255)->nullable()->after('bill_to_party');
            }
            if (!Schema::hasColumn('tbl_general_info', 'bp_code')) {
                $table->string('bp_code', 100)->nullable()->after('branch_name');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_general_info', function (Blueprint $table) {
            if (Schema::hasColumn('tbl_general_info', 'bill_to_party')) {
                $table->dropColumn('bill_to_party');
            }
            if (Schema::hasColumn('tbl_general_info', 'branch_name')) {
                $table->dropColumn('branch_name');
            }
            if (Schema::hasColumn('tbl_general_info', 'bp_code')) {
                $table->dropColumn('bp_code');
            }
        });
    }
};
