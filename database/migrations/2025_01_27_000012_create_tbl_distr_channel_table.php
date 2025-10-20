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
        Schema::create('tbl_distr_channel', function (Blueprint $table) {
            $table->id();
            $table->string('distr_channel_name', 100);
            $table->string('distr_channel_code', 10);
            $table->timestamps();
        });

        // Insert the initial data
        DB::table('tbl_distr_channel')->insert([
            ['id' => 1, 'distr_channel_name' => 'KAS 1', 'distr_channel_code' => '02', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'distr_channel_name' => 'KAS 2', 'distr_channel_code' => '03', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'distr_channel_name' => 'KAS 3', 'distr_channel_code' => '04', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 4, 'distr_channel_name' => 'KAS 4', 'distr_channel_code' => '05', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 5, 'distr_channel_name' => 'KAS 5', 'distr_channel_code' => '06', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 6, 'distr_channel_name' => 'CORPORATE', 'distr_channel_code' => '07', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 7, 'distr_channel_name' => 'DISTRIBUTOR', 'distr_channel_code' => '08', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 8, 'distr_channel_name' => 'REGIONAL KEY ACCOUNT', 'distr_channel_code' => '09', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 9, 'distr_channel_name' => 'SSG', 'distr_channel_code' => '10', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 10, 'distr_channel_name' => 'CONVENIENT STORE', 'distr_channel_code' => '11', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 11, 'distr_channel_name' => 'HORECA', 'distr_channel_code' => '12', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 12, 'distr_channel_name' => 'COMMUNITY RESELLER', 'distr_channel_code' => '13', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 13, 'distr_channel_name' => 'E-COMMERCE', 'distr_channel_code' => '14', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 14, 'distr_channel_name' => 'RETAIL', 'distr_channel_code' => '15', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 15, 'distr_channel_name' => 'SUBSCRIPTION', 'distr_channel_code' => '16', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 16, 'distr_channel_name' => 'PRIVATE COMPANY', 'distr_channel_code' => '17', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 17, 'distr_channel_name' => 'MILK SUBSCRIPTION', 'distr_channel_code' => '18', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_distr_channel');
    }
};