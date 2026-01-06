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
        Schema::create('sys_permissiontb', function (Blueprint $table) {
            $table->id();
            $table->string('permissionname', 100)->unique();
            $table->string('permissiondescription', 255)->nullable();
            $table->integer('moduleid')->nullable();
            $table->integer('statid')->default(1);
            $table->datetime('datecreated')->useCurrent();
            $table->integer('createdby_userid');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sys_permissiontb');
    }
};