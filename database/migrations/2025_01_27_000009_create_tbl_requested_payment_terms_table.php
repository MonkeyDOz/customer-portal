<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
	public function up(): void
	{
		Schema::create('tbl_requested_payment_terms', function (Blueprint $table) {
			$table->id();
			$table->string('requested_payment_terms_code', 20)->unique();
			$table->string('requested_payment_terms_name', 100);
			$table->timestamps();
		});

		DB::table('tbl_requested_payment_terms')->insert([
			['id' => 1, 'requested_payment_terms_code' => 'RPYMNTT-01', 'requested_payment_terms_name' => 'NET30', 'created_at' => now(), 'updated_at' => now()],
			['id' => 2, 'requested_payment_terms_code' => 'RPYMNTT-02', 'requested_payment_terms_name' => 'NET15', 'created_at' => now(), 'updated_at' => now()],
			['id' => 3, 'requested_payment_terms_code' => 'RPYMNTT-03', 'requested_payment_terms_name' => 'NET7', 'created_at' => now(), 'updated_at' => now()],
			['id' => 4, 'requested_payment_terms_code' => 'RPYMNTT-04', 'requested_payment_terms_name' => 'CASH ON DELIVERY (COD)', 'created_at' => now(), 'updated_at' => now()],
			['id' => 5, 'requested_payment_terms_code' => 'RPYMNTT-05', 'requested_payment_terms_name' => 'OTHER', 'created_at' => now(), 'updated_at' => now()],
		]);
	}

	public function down(): void
	{
		Schema::dropIfExists('tbl_requested_payment_terms');
	}
};