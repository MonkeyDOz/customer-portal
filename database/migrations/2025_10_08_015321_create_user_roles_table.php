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
        Schema::create('sys_userroletb', function (Blueprint $table) {
            $table->id();
            $table->integer('userid');
            $table->integer('roleid');
            $table->datetime('datecreated')->useCurrent();
            $table->integer('createdby_userid');
            $table->timestamps();
            
            $table->unique(['userid', 'roleid']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sys_userroletb');
    }
};