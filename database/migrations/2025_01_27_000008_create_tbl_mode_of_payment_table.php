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
        Schema::create('tbl_mode_of_payment', function (Blueprint $table) {
            $table->id();
            $table->string('mode_of_payment_code', 20);
            $table->string('mode_of_payment_name', 100);
            $table->timestamps();
        });

        DB::table('tbl_mode_of_payment')->insert([
            ['id' => 1, 'mode_of_payment_code' => 'PYMNT-01', 'mode_of_payment_name' => 'CASH COLLECTION', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'mode_of_payment_code' => 'PYMNT-02', 'mode_of_payment_name' => 'CHEQUE PICK-UP', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'mode_of_payment_code' => 'PYMNT-03', 'mode_of_payment_name' => 'FUND TRANSFER', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_mode_of_payment');
    }
};


