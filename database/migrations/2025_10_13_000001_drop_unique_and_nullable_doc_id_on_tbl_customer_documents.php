<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('tbl_customer_documents', function (Blueprint $table) {
            // Drop unique index if it exists
            $table->dropUnique(['doc_id']);
        });

        Schema::table('tbl_customer_documents', function (Blueprint $table) {
            // Make doc_id nullable again
            $table->string('doc_id', 50)->nullable()->change();
            // Ensure it’s indexed (non-unique) for lookups
            $table->index('doc_id');
        });
    }

    public function down(): void
    {
        Schema::table('tbl_customer_documents', function (Blueprint $table) {
            // Revert to NOT NULL + unique if you ever need to roll back
            $table->dropIndex(['doc_id']);
            $table->string('doc_id', 50)->nullable(false)->change();
            $table->unique('doc_id');
        });
    }
};