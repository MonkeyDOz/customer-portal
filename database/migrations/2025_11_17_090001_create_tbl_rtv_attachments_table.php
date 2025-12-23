<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tbl_rtv_attachments', function (Blueprint $table) {
            $table->id();
            $table->string('rtv_id', 50);

            $table->string('attachment_path', 500);
            $table->string('attachment_name', 255);
            $table->string('file_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->nullable();

            $table->dateTime('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));

            $table->index('rtv_id');
            $table->index('attachment_name');

            // Note: Foreign key references doc_num to match the relationship pattern used in RTVItem
            // If doc_num is not unique, you may need to add a unique constraint or remove this foreign key
            $table->foreign('rtv_id')
                ->references('doc_num')
                ->on('tbl_rtv')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_rtv_attachments');
    }
};

