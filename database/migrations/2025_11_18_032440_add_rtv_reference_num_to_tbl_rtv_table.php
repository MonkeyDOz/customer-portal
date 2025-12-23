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
        Schema::table('tbl_rtv', function (Blueprint $table) {
            $table->string('rtv_reference_num', 100)->nullable()->after('vendor_name');
            $table->index('rtv_reference_num');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tbl_rtv', function (Blueprint $table) {
            $table->dropIndex(['rtv_reference_num']);
            $table->dropColumn('rtv_reference_num');
        });
    }
};
