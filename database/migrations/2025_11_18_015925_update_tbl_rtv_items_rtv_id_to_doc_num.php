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
        // Step 1: Drop the existing foreign key constraint
        Schema::table('tbl_rtv_items', function (Blueprint $table) {
            $table->dropForeign(['rtv_id']);
        });

        // Step 2: Add a temporary column to preserve the old integer relationship
        DB::statement('ALTER TABLE tbl_rtv_items ADD COLUMN temp_old_rtv_id BIGINT UNSIGNED');
        DB::statement('UPDATE tbl_rtv_items SET temp_old_rtv_id = rtv_id');

        // Step 3: Drop the old integer column
        DB::statement('ALTER TABLE tbl_rtv_items DROP COLUMN rtv_id');

        // Step 4: Create new VARCHAR column
        DB::statement('ALTER TABLE tbl_rtv_items ADD COLUMN rtv_id VARCHAR(50) NOT NULL AFTER id');

        // Step 5: Update new column using the temp column to match with parent RTV doc_num
        DB::statement('
            UPDATE tbl_rtv_items rti
            INNER JOIN tbl_rtv r ON rti.temp_old_rtv_id = r.id
            SET rti.rtv_id = r.doc_num
        ');

        // Step 6: Drop the temporary column
        DB::statement('ALTER TABLE tbl_rtv_items DROP COLUMN temp_old_rtv_id');

        // Step 7: Add new foreign key constraint referencing doc_num instead of id
        Schema::table('tbl_rtv_items', function (Blueprint $table) {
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
        // Drop the foreign key constraint
        Schema::table('tbl_rtv_items', function (Blueprint $table) {
            $table->dropForeign(['rtv_id']);
        });

        // Add temp column to store id mapping
        DB::statement('ALTER TABLE tbl_rtv_items ADD COLUMN temp_old_rtv_id BIGINT UNSIGNED');
        
        // Update temp column with id from parent using doc_num
        DB::statement('
            UPDATE tbl_rtv_items rti
            INNER JOIN tbl_rtv r ON rti.rtv_id = r.doc_num
            SET rti.temp_old_rtv_id = r.id
        ');

        // Drop the string column
        DB::statement('ALTER TABLE tbl_rtv_items DROP COLUMN rtv_id');
        
        // Recreate as unsignedBigInteger
        DB::statement('ALTER TABLE tbl_rtv_items ADD COLUMN rtv_id BIGINT UNSIGNED NOT NULL AFTER id');
        
        // Copy back from temp column
        DB::statement('UPDATE tbl_rtv_items SET rtv_id = temp_old_rtv_id');
        
        // Drop temp column
        DB::statement('ALTER TABLE tbl_rtv_items DROP COLUMN temp_old_rtv_id');

        // Restore the original foreign key constraint
        Schema::table('tbl_rtv_items', function (Blueprint $table) {
            $table->foreign('rtv_id')
                ->references('id')
                ->on('tbl_rtv')
                ->onDelete('cascade');
        });
    }
};
