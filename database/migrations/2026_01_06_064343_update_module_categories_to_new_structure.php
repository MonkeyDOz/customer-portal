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
        $now = now();
        $defaultUserId = 1;

        // Active categories (statid = 1) - should be visible in the system
        $activeCategories = [
            ['name' => 'Dashboard', 'order' => 1, 'statid' => 1],
            ['name' => 'Customer', 'order' => 2, 'statid' => 1],
            ['name' => 'Order', 'order' => 3, 'statid' => 1],
            ['name' => 'Standard Order', 'order' => 4, 'statid' => 1],
            ['name' => 'Sales Agent', 'order' => 5, 'statid' => 1],
            ['name' => 'Account Receivable', 'order' => 6, 'statid' => 1],
            ['name' => 'Logistic', 'order' => 7, 'statid' => 1],
            ['name' => 'Purchase Request', 'order' => 8, 'statid' => 1],
            ['name' => 'Purchase Order', 'order' => 9, 'statid' => 1],
            ['name' => 'User Settings', 'order' => 10, 'statid' => 1],
        ];

        // Process active categories
        foreach ($activeCategories as $category) {
            $existing = DB::table('sys_modulecategorytb')
                ->where('modulecategory', $category['name'])
                ->first();

            if ($existing) {
                DB::table('sys_modulecategorytb')
                    ->where('id', $existing->id)
                    ->update([
                        'statid' => $category['statid'],
                        'modulecategoryorderno' => $category['order'],
                    ]);
            } else {
                DB::table('sys_modulecategorytb')->insert([
                    'modulecategory' => $category['name'],
                    'statid' => $category['statid'],
                    'modulecategoryorderno' => $category['order'],
                    'datecreated' => $now,
                    'createdby_userid' => $defaultUserId,
                    'modulecategorylogo' => '',
                ]);
            }
        }

        // Set all other existing categories to inactive
        $activeCategoryNames = array_column($activeCategories, 'name');
        
        DB::table('sys_modulecategorytb')
            ->whereNotIn('modulecategory', $activeCategoryNames)
            ->where('statid', 1)
            ->update(['statid' => 0]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert to previous structure if needed
        // For now, we'll just set all categories back to active
        DB::table('sys_modulecategorytb')
            ->update(['statid' => 1]);
    }
};
