<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
	public function up(): void
	{
		Schema::create('tbl_requested_credit_line', function (Blueprint $table) {
			$table->id();
			$table->string('requested_credit_line_code', 20)->unique();
			$table->string('requested_credit_line_name', 100);
			$table->timestamps();
		});

		DB::table('tbl_requested_credit_line')->insert([
			['id' => 1, 'requested_credit_line_code' => 'RCRDT-01', 'requested_credit_line_name' => 'BELOW 100,000', 'created_at' => now(), 'updated_at' => now()],
			['id' => 2, 'requested_credit_line_code' => 'RCRDT-02', 'requested_credit_line_name' => 'ABOVE 100,000', 'created_at' => now(), 'updated_at' => now()],
		]);
	}

	public function down(): void
	{
		Schema::dropIfExists('tbl_requested_credit_line');
	}
};