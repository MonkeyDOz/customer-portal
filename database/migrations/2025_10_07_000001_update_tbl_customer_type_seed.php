<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Clear existing and insert revised values
        DB::table('tbl_customer_type')->truncate();

        DB::table('tbl_customer_type')->insert([
            ['id' => 1, 'customer_type_code' => 'CSTMR-01', 'customer_type_name' => 'OUTRIGHT', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'customer_type_code' => 'CSTMR-02', 'customer_type_name' => 'CONSIGNMENT', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        // Optionally, restore to previous three values if needed
        DB::table('tbl_customer_type')->truncate();
        DB::table('tbl_customer_type')->insert([
            ['id' => 1, 'customer_type_code' => 'CSTMR-01', 'customer_type_name' => 'RESELLER', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'customer_type_code' => 'CSTMR-02', 'customer_type_name' => 'SOLE PROPRIETOR', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'customer_type_code' => 'CSTMR-03', 'customer_type_name' => 'PARTNERSHIP OR CORPORATION', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
};


