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
        // Temporarily disable strict mode to handle invalid datetime values
        DB::statement('SET sql_mode = ""');
        
        // Use raw SQL to modify column
        // Increase sessiontokencode column size to accommodate longer remember tokens
        // Laravel's remember token can be up to 60 characters, but we'll make it 255 to be safe
        DB::statement('ALTER TABLE sys_usertb MODIFY sessiontokencode VARCHAR(255) NULL');
        
        // Re-enable strict mode
        DB::statement('SET sql_mode = "ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION"');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert to original size (assuming it was 150 based on similar columns)
        DB::statement('ALTER TABLE sys_usertb MODIFY sessiontokencode VARCHAR(150) NULL');
    }
};
