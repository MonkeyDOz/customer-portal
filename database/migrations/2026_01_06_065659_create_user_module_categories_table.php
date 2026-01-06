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
        Schema::create('sys_usermodulecategorytb', function (Blueprint $table) {
            $table->id();
            $table->integer('userid');
            $table->integer('modulecategoryid');
            $table->datetime('datecreated')->useCurrent();
            $table->integer('createdby_userid');
            
            // Foreign key constraints
            $table->foreign('userid')->references('id')->on('sys_usertb')->onDelete('cascade');
            $table->foreign('modulecategoryid')->references('id')->on('sys_modulecategorytb')->onDelete('cascade');
            
            // Unique constraint to prevent duplicate assignments
            $table->unique(['userid', 'modulecategoryid'], 'user_category_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sys_usermodulecategorytb');
    }
};
