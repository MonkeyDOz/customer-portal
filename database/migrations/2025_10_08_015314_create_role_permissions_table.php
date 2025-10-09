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
        Schema::create('sys_rolepermissiontb', function (Blueprint $table) {
            $table->id();
            $table->integer('roleid');
            $table->integer('permissionid');
            $table->datetime('datecreated')->useCurrent();
            $table->integer('createdby_userid');
            $table->timestamps();
            
            $table->unique(['roleid', 'permissionid']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sys_rolepermissiontb');
    }
};