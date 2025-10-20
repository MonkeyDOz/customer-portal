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
        Schema::create('tbl_company', function (Blueprint $table) {
            $table->id();
            $table->string('company_name', 255);
            $table->string('company_code', 50)->nullable();
            $table->integer('status_id')->nullable();
            $table->timestamps();
        });

        // Insert the initial data with company codes
        DB::table('tbl_company')->insert([
            [
                'id' => 1,
                'company_name' => 'THE LAGUNA CREAMERY INC.',
                'company_code' => 'CMPNY-01',
                'status_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 2,
                'company_name' => 'UNIVERSAL HARVESTER DAIRY FARMS, INC.',
                'company_code' => 'CMPNY-02',
                'status_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 3,
                'company_name' => 'METRO PACIFIC FRESH FARMS',
                'company_code' => 'CMPNY-03',
                'status_id' => null,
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
        Schema::dropIfExists('tbl_company');
    }
};
