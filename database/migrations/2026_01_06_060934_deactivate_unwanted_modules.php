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
        // Deactivate modules that should not be visible in the sidebar
        $modulesToDeactivate = [
            'User Account',
            'Authority Panel',
            'Customer Dashboard', // In case it exists
        ];
        
        DB::table('sys_moduletb')
            ->whereIn('modulename', $modulesToDeactivate)
            ->update(['statid' => 0]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Reactivate if needed (optional - you may not want to reverse this)
        $modulesToReactivate = [
            'User Account',
            'Authority Panel',
            'Customer Dashboard',
        ];
        
        DB::table('sys_moduletb')
            ->whereIn('modulename', $modulesToReactivate)
            ->update(['statid' => 1]);
    }
};
