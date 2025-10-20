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
        Schema::create('tbl_customer_type', function (Blueprint $table) {
            $table->id();
            $table->string('customer_type_code', 20);
            $table->string('customer_type_name', 100);
            $table->timestamps();
        });

        DB::table('tbl_customer_type')->insert([
            ['id' => 1, 'customer_type_code' => 'CSTMR-01', 'customer_type_name' => 'RESELLER', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'customer_type_code' => 'CSTMR-02', 'customer_type_name' => 'SOLE PROPRIETOR', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'customer_type_code' => 'CSTMR-03', 'customer_type_name' => 'PARTNERSHIP OR CORPORATION', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_customer_type');
    }
};


