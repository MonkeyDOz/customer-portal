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
        if (!Schema::hasTable('user_password_history')) {
            Schema::create('user_password_history', function (Blueprint $table) {
                $table->id();
                $table->integer('user_id');
                $table->string('password'); // Plain text password
                $table->tinyInteger('is_used')->default(0); // 1 if user has used this password, 0 if not
                $table->timestamps();
                
                $table->foreign('user_id')->references('id')->on('sys_usertb')->onDelete('cascade');
                $table->index('user_id');
                $table->unique(['user_id', 'password'], 'user_password_unique'); // Prevent duplicates per user
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_password_history');
    }
};
