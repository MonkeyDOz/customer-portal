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
        Schema::create('tbl_customer_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 120)->unique();
            $table->string('customer_name', 255)->nullable();
            $table->string('username', 150)->nullable()->unique();
            $table->string('password', 255)->nullable();
            $table->text('temporary_password')->nullable();
            $table->unsignedInteger('status_id')->nullable()->default(1);
            $table->string('session_token_code', 150)->nullable();
            $table->unsignedInteger('user_group_id')->nullable();
            $table->timestamp('date_created')->nullable();
            $table->unsignedBigInteger('company_id')->nullable();
            $table->string('email', 255)->nullable();
            $table->string('bp_code', 100)->nullable();
            $table->string('reset_token', 255)->nullable();
            $table->timestamp('reset_token_expiry')->nullable();
            $table->string('verification_token', 255)->nullable();
            $table->timestamps();

            $table->index('company_id');
            $table->index('email');
            $table->index('bp_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_customer_accounts');
    }
};

