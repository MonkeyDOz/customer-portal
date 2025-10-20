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
        Schema::create('tbl_customer_status', function (Blueprint $table) {
            $table->id();
            $table->string('status_name', 50);
            $table->timestamps();
        });

        DB::table('tbl_customer_status')->insert([
            ['id' => 1, 'status_name' => 'NEW', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'status_name' => 'ONGOING', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'status_name' => 'APPROVED', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 4, 'status_name' => 'REJECTED', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 5, 'status_name' => 'CANCELLED', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_customer_status');
    }
};
