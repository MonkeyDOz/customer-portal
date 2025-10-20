<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
	/**
	 * Run the migrations.
	 */
	public function up(): void
	{
		Schema::create('tbl_customer_documents', function (Blueprint $table) {
			$table->id(); // BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY

			$table->string('doc_id', 50)->nullable();
			$table->string('doc_id_parent', 50)->nullable();
			$table->string('batch_id', 50)->nullable();

			$table->string('attachment_name', 255)->nullable();
			$table->string('attachment_type', 100)->nullable();

			$table->dateTime('date_created')->nullable();

			$table->text('file_path')->nullable();
			$table->bigInteger('file_size')->nullable();

			$table->string('uploaded_by', 100)->nullable();

			$table->dateTime('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));
			$table->dateTime('uploaded_at')->nullable();

			$table->integer('status_id')->nullable();

			// Optional indexes for common lookups
			$table->index('doc_id');
			$table->index('doc_id_parent');
			$table->index('batch_id');
			$table->index('status_id');
		});
	}

	/**
	 * Reverse the migrations.
	 */
	public function down(): void
	{
		Schema::dropIfExists('tbl_customer_documents');
	}
};