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
        Schema::create('tbl_sales_office', function (Blueprint $table) {
            $table->id();
            $table->string('sales_office_name', 255);
            $table->string('sales_office_code', 10);
            $table->timestamps();
        });

        // Insert the initial data
        DB::table('tbl_sales_office')->insert([
            [
                'id' => 1,
                'sales_office_name' => 'SOUTH GMA',
                'sales_office_code' => '0002',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 2,
                'sales_office_name' => 'NORTH GMA',
                'sales_office_code' => '0003',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 3,
                'sales_office_name' => 'SOUTH LUZON',
                'sales_office_code' => '0004',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 4,
                'sales_office_name' => 'NORTH LUZON',
                'sales_office_code' => '0005',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 5,
                'sales_office_name' => 'VISAYAS',
                'sales_office_code' => '0006',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 6,
                'sales_office_name' => 'MINDANAO',
                'sales_office_code' => '0007',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 7,
                'sales_office_name' => 'EXPORT',
                'sales_office_code' => '0008',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_sales_office');
    }
};
