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
        Schema::table('tbl_order_slip_items', function (Blueprint $table) {
            $table->dropForeign(['order_slip_id']);
        });

        // Step 2: Add a temporary column to preserve the old integer relationship
        DB::statement('ALTER TABLE tbl_order_slip_items ADD COLUMN temp_old_order_slip_id BIGINT UNSIGNED');
        DB::statement('UPDATE tbl_order_slip_items SET temp_old_order_slip_id = order_slip_id');

        // Step 3: Drop the old integer column
        DB::statement('ALTER TABLE tbl_order_slip_items DROP COLUMN order_slip_id');

        // Step 4: Create new VARCHAR column
        DB::statement('ALTER TABLE tbl_order_slip_items ADD COLUMN order_slip_id VARCHAR(50) NOT NULL AFTER id');

        // Step 5: Update new column using the temp column to match with parent order slip
        DB::statement('
            UPDATE tbl_order_slip_items osi
            INNER JOIN tbl_order_slip os ON osi.temp_old_order_slip_id = os.id
            SET osi.order_slip_id = os.doc_num
        ');

        // Step 6: Drop the temporary column
        DB::statement('ALTER TABLE tbl_order_slip_items DROP COLUMN temp_old_order_slip_id');

        // Step 7: Add new foreign key constraint referencing doc_num instead of id
        Schema::table('tbl_order_slip_items', function (Blueprint $table) {
            $table->foreign('order_slip_id')
                ->references('doc_num')
                ->on('tbl_order_slip')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop the foreign key constraint
        Schema::table('tbl_order_slip_items', function (Blueprint $table) {
            $table->dropForeign(['order_slip_id']);
        });

        // Add temp column to store id mapping
        DB::statement('ALTER TABLE tbl_order_slip_items ADD COLUMN temp_old_order_slip_id BIGINT UNSIGNED');
        
        // Update temp column with id from parent using doc_num
        DB::statement('
            UPDATE tbl_order_slip_items osi
            INNER JOIN tbl_order_slip os ON osi.order_slip_id = os.doc_num
            SET osi.temp_old_order_slip_id = os.id
        ');

        // Drop the string column
        DB::statement('ALTER TABLE tbl_order_slip_items DROP COLUMN order_slip_id');
        
        // Recreate as unsignedBigInteger
        DB::statement('ALTER TABLE tbl_order_slip_items ADD COLUMN order_slip_id BIGINT UNSIGNED NOT NULL AFTER id');
        
        // Copy back from temp column
        DB::statement('UPDATE tbl_order_slip_items SET order_slip_id = temp_old_order_slip_id');
        
        // Drop temp column
        DB::statement('ALTER TABLE tbl_order_slip_items DROP COLUMN temp_old_order_slip_id');

        // Restore the original foreign key constraint
        Schema::table('tbl_order_slip_items', function (Blueprint $table) {
            $table->foreign('order_slip_id')
                ->references('id')
                ->on('tbl_order_slip')
                ->onDelete('cascade');
        });
    }
};
