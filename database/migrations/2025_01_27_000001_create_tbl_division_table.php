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
        Schema::create('tbl_division', function (Blueprint $table) {
            $table->id();
            $table->string('divisionref_id', 50);
            $table->string('division_name', 255);
            $table->string('division_code', 10);
            $table->timestamps();
        });

        // Insert the initial data
        DB::table('tbl_division')->insert([
            [
                'id' => 1,
                'divisionref_id' => 'DIV-01',
                'division_name' => 'MODERN TRADE',
                'division_code' => '02',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 2,
                'divisionref_id' => 'DIV-02',
                'division_name' => 'GENERAL TRADE',
                'division_code' => '03',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 3,
                'divisionref_id' => 'DIV-03',
                'division_name' => 'OMNI-CHANNEL',
                'division_code' => '04',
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
        Schema::dropIfExists('tbl_division');
    }
};
