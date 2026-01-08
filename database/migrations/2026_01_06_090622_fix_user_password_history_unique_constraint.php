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
        Schema::table('user_password_history', function (Blueprint $table) {
            // Try to drop unique constraint on user_id if it exists (MySQL will ignore if it doesn't exist)
            try {
                DB::statement('ALTER TABLE user_password_history DROP INDEX user_id');
            } catch (\Exception $e) {
                // Index might not exist or have different name, ignore
            }
            
            // Ensure the composite unique constraint exists
            try {
                $table->unique(['user_id', 'password'], 'user_password_unique');
            } catch (\Exception $e) {
                // Constraint might already exist, ignore
            }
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
