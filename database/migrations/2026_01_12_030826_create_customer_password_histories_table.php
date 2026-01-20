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
        if (!Schema::hasTable('customer_password_history')) {
            Schema::create('customer_password_history', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('customer_account_id'); // Reference to tbl_customer_accounts.id
                $table->string('customer_id', 20); // The customer_id from tbl_customer_accounts (e.g., "26011200")
                $table->string('password'); // Plain text password
                $table->tinyInteger('is_used')->default(0); // 1 if customer has used this password, 0 if not
                $table->timestamps();
                
                $table->foreign('customer_account_id')->references('id')->on('tbl_customer_accounts')->onDelete('cascade');
                $table->index('customer_account_id');
                $table->index('customer_id');
                $table->unique(['customer_account_id', 'password'], 'customer_password_unique'); // Prevent duplicates per customer
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customer_password_history');
    }
};
