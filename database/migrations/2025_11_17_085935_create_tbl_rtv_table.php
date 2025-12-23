<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tbl_rtv', function (Blueprint $table) {
            $table->bigIncrements('id');

            $table->string('doc_num', 50);
            $table->string('branch');
            $table->string('vendor_code', 50);
            $table->string('vendor_name')->nullable();
            $table->string('rtv_reference_num', 100)->nullable();
            $table->string('attachment_path')->nullable();

            $table->unsignedInteger('status_id')->nullable();
            $table->dateTime('date_created')->useCurrent();
            $table->unsignedBigInteger('created_by')->nullable();

            $table->timestamps();

            $table->index('doc_num');
            $table->index('branch');
            $table->index('vendor_code');
            $table->index('rtv_reference_num');
            $table->index('status_id');
            $table->index('created_by');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbl_rtv');
    }
};