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
        Schema::create('tbl_agent_bp', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->comment('Foreign key to sys_usertb.id');
            $table->string('username', 50)->comment('Username from sys_usertb');
            $table->string('bp_code', 50)->comment('BP Code');
            $table->timestamps();
            
            $table->index('user_id');
            $table->index('bp_code');
            $table->unique(['user_id', 'bp_code'], 'unique_user_bp');
            
            // Note: Foreign key constraint removed due to potential engine mismatch
            // Can be added manually if needed: ALTER TABLE tbl_agent_bp ADD CONSTRAINT fk_agent_bp_user_id FOREIGN KEY (user_id) REFERENCES sys_usertb(id) ON DELETE CASCADE;
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_agent_bp');
    }
};
