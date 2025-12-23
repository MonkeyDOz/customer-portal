<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbl_order_slip', function (Blueprint $table) {
            $table->string('signature')->nullable()->after('vendor_name');
            $table->timestamp('approved_date')->nullable()->after('signature');
        });
    }

    public function down(): void
    {
        Schema::table('tbl_order_slip', function (Blueprint $table) {
            $table->dropColumn(['signature', 'approved_date']);
        });
    }
};

