<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tbl_materials', function (Blueprint $table) {
            $table->id();
            $table->string('material_code', 50)->unique()->comment('Material code (e.g., 10000000207)');
            $table->string('material_name', 500)->comment('Material name/description');
            $table->string('type', 100)->nullable()->comment('Material type');
            $table->string('company', 50)->nullable()->comment('Company code (e.g., B100, B101)');
            $table->timestamps();
            
            // Indexes for better query performance
            $table->index('material_code');
            $table->index('company');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_materials');
    }
};
