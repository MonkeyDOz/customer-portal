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
        // Check if the table exists first
        if (!Schema::hasTable('user_password_history')) {
            return;
        }

        // Check if the unique constraint already exists
        $indexes = DB::select("SHOW INDEX FROM user_password_history WHERE Key_name = 'user_password_unique'");
        if (count($indexes) > 0) {
            // Constraint already exists, no need to create it again
            return;
        }

        // If we get here, the constraint doesn't exist, so we can safely create it
        Schema::table('user_password_history', function (Blueprint $table) {
            $table->unique(['user_id', 'password'], 'user_password_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No need to reverse
    }
};
