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
        Schema::table('work_flow_type', function (Blueprint $table) {
            $table->string('doc_number_prefix', 10)->nullable()->after('type_code');
        });

        // Update or insert workflow types with their doc_number_prefix
        // CSTMR = 0101
        DB::table('work_flow_type')
            ->where('type_code', 'CSTMR')
            ->update(['doc_number_prefix' => '0101']);

        // Add or update OS (Order Slip) - use 0202 if it exists, otherwise insert
        $osExists = DB::table('work_flow_type')->where('type_code', 'OS')->exists();
        if ($osExists) {
            DB::table('work_flow_type')
                ->where('type_code', 'OS')
                ->update(['doc_number_prefix' => '0202']);
        } else {
            DB::table('work_flow_type')->insert([
                'type_code' => 'OS',
                'type_name' => 'Order Slip',
                'description' => 'Order Slip workflow',
                'is_active' => 1,
                'doc_number_prefix' => '0202',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Add or update SO (Standard Order) - use 0303 if it exists, otherwise insert
        $soExists = DB::table('work_flow_type')->where('type_code', 'SO')->exists();
        if ($soExists) {
            DB::table('work_flow_type')
                ->where('type_code', 'SO')
                ->update(['doc_number_prefix' => '0303']);
        } else {
            DB::table('work_flow_type')->insert([
                'type_code' => 'SO',
                'type_name' => 'Standard Order',
                'description' => 'Standard Order workflow',
                'is_active' => 1,
                'doc_number_prefix' => '0303',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Add or update RTV (Return to Vendor) - use 0404 if it exists, otherwise insert
        $rtvExists = DB::table('work_flow_type')->where('type_code', 'RTV')->exists();
        if ($rtvExists) {
            DB::table('work_flow_type')
                ->where('type_code', 'RTV')
                ->update(['doc_number_prefix' => '0404']);
        } else {
            DB::table('work_flow_type')->insert([
                'type_code' => 'RTV',
                'type_name' => 'Return to Vendor',
                'description' => 'Return to Vendor workflow',
                'is_active' => 1,
                'doc_number_prefix' => '0404',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('work_flow_type', function (Blueprint $table) {
            $table->dropColumn('doc_number_prefix');
        });
    }
};
