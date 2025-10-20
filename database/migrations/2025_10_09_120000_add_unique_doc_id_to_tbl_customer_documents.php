<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('tbl_customer_documents', function (Blueprint $table) {
            $table->string('doc_id', 50)->nullable(false)->change();
            $table->unique('doc_id');
        });
    }

    public function down(): void
    {
        Schema::table('tbl_customer_documents', function (Blueprint $table) {
            $table->dropUnique(['doc_id']);
            $table->string('doc_id', 50)->nullable()->change();
        });
    }
};