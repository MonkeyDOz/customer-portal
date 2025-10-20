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
        Schema::create('tbl_price_group', function (Blueprint $table) {
            $table->id();
            $table->string('price_group_name', 255);
            $table->string('price_group_code', 10);
            $table->timestamps();
        });

        DB::table('tbl_price_group')->insert([
            ['id' => 1, 'price_group_name' => 'ABOVE PRICE LIST', 'price_group_code' => '01', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'price_group_name' => 'Occasional buyer', 'price_group_code' => '02', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'price_group_name' => 'METRO MANILA', 'price_group_code' => '03', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 4, 'price_group_name' => 'PROVINCIAL', 'price_group_code' => '04', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 5, 'price_group_name' => 'VISMIN', 'price_group_code' => '05', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 6, 'price_group_name' => 'OTHERS', 'price_group_code' => '06', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 7, 'price_group_name' => 'GRAB', 'price_group_code' => '07', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_price_group');
    }
};


