<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Update existing records
        DB::table('tbl_customer_status')->where('id', 2)->update(['status_name' => 'ONGOING']);
        
        // Add the new CANCELLED status if it doesn't exist
        if (!DB::table('tbl_customer_status')->where('id', 5)->exists()) {
            DB::table('tbl_customer_status')->insert([
                ['id' => 5, 'status_name' => 'CANCELLED', 'created_at' => now(), 'updated_at' => now()],
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert changes
        DB::table('tbl_customer_status')->where('id', 2)->update(['status_name' => 'FOR-APPROVAL']);
        DB::table('tbl_customer_status')->where('id', 5)->delete();
    }
};
