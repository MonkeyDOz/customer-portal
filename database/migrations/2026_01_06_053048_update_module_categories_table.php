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
        $defaultUserId = 1; // Assuming admin user ID is 1, adjust if needed

        // Active categories (statid = 1) - should be visible in the system
        $activeCategories = [
            ['name' => 'Dashboard', 'order' => 1, 'statid' => 1],
            ['name' => 'Customer', 'order' => 2, 'statid' => 1], // Will also handle 'Customers' variant
            ['name' => 'User Settings', 'order' => 3, 'statid' => 1],
            ['name' => 'Order', 'order' => 4, 'statid' => 1], // Will also handle 'Orders' variant
        ];

        // Inactive categories (statid = 0) - should be in database but not visible
        $inactiveCategories = [
            ['name' => 'Helpdesk', 'order' => 5, 'statid' => 0],
            ['name' => 'Client Settings', 'order' => 6, 'statid' => 0],
            ['name' => 'Service Manager', 'order' => 7, 'statid' => 0],
            ['name' => 'Admin Panel', 'order' => 8, 'statid' => 0],
            ['name' => 'Inventory', 'order' => 9, 'statid' => 0],
            ['name' => 'Disbursement', 'order' => 10, 'statid' => 0],
        ];

        // Process active categories
        foreach ($activeCategories as $category) {
            // Update or create the category with exact name match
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

        // Handle 'Customers' -> 'Customer' mapping (update existing 'Customers' to 'Customer' if exists)
        $customersCategory = DB::table('sys_modulecategorytb')
            ->where('modulecategory', 'Customers')
            ->first();
        
        if ($customersCategory) {
            // Check if 'Customer' already exists
            $customerExists = DB::table('sys_modulecategorytb')
                ->where('modulecategory', 'Customer')
                ->exists();
            
            if (!$customerExists) {
                // Rename 'Customers' to 'Customer'
                DB::table('sys_modulecategorytb')
                    ->where('id', $customersCategory->id)
                    ->update([
                        'modulecategory' => 'Customer',
                        'statid' => 1,
                        'modulecategoryorderno' => 2,
                    ]);
            } else {
                // Update 'Customers' to inactive if 'Customer' exists
                DB::table('sys_modulecategorytb')
                    ->where('id', $customersCategory->id)
                    ->update([
                        'statid' => 0,
                    ]);
            }
        }

        // Handle 'Orders' -> 'Order' mapping (update existing 'Orders' to 'Order' if exists)
        $ordersCategory = DB::table('sys_modulecategorytb')
            ->where('modulecategory', 'Orders')
            ->first();
        
        if ($ordersCategory) {
            // Check if 'Order' already exists
            $orderExists = DB::table('sys_modulecategorytb')
                ->where('modulecategory', 'Order')
                ->exists();
            
            if (!$orderExists) {
                // Rename 'Orders' to 'Order'
                DB::table('sys_modulecategorytb')
                    ->where('id', $ordersCategory->id)
                    ->update([
                        'modulecategory' => 'Order',
                        'statid' => 1,
                        'modulecategoryorderno' => 4,
                    ]);
            } else {
                // Update 'Orders' to inactive if 'Order' exists
                DB::table('sys_modulecategorytb')
                    ->where('id', $ordersCategory->id)
                    ->update([
                        'statid' => 0,
                    ]);
            }
        }

        // Handle 'User Account' -> 'User Settings' mapping
        $userAccountCategory = DB::table('sys_modulecategorytb')
            ->where('modulecategory', 'User Account')
            ->first();
        
        if ($userAccountCategory) {
            // Check if 'User Settings' already exists
            $userSettingsExists = DB::table('sys_modulecategorytb')
                ->where('modulecategory', 'User Settings')
                ->exists();
            
            if (!$userSettingsExists) {
                // Rename 'User Account' to 'User Settings'
                DB::table('sys_modulecategorytb')
                    ->where('id', $userAccountCategory->id)
                    ->update([
                        'modulecategory' => 'User Settings',
                        'statid' => 1,
                        'modulecategoryorderno' => 3,
                    ]);
            } else {
                // Update 'User Account' to inactive if 'User Settings' exists
                DB::table('sys_modulecategorytb')
                    ->where('id', $userAccountCategory->id)
                    ->update([
                        'statid' => 0,
                    ]);
            }
        }

        // Handle 'Client' -> 'Client Settings' mapping (set 'Client' to inactive)
        $clientCategory = DB::table('sys_modulecategorytb')
            ->where('modulecategory', 'Client')
            ->first();
        
        if ($clientCategory) {
            // Check if 'Client Settings' already exists
            $clientSettingsExists = DB::table('sys_modulecategorytb')
                ->where('modulecategory', 'Client Settings')
                ->exists();
            
            if (!$clientSettingsExists) {
                // Rename 'Client' to 'Client Settings' and set inactive
                DB::table('sys_modulecategorytb')
                    ->where('id', $clientCategory->id)
                    ->update([
                        'modulecategory' => 'Client Settings',
                        'statid' => 0,
                        'modulecategoryorderno' => 6,
                    ]);
            } else {
                // Update 'Client' to inactive if 'Client Settings' exists
                DB::table('sys_modulecategorytb')
                    ->where('id', $clientCategory->id)
                    ->update([
                        'statid' => 0,
                    ]);
            }
        }

        // Process inactive categories
        foreach ($inactiveCategories as $category) {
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

        // Set any other existing categories to inactive if they're not in our list
        $allCategoryNames = array_merge(
            array_column($activeCategories, 'name'),
            array_column($inactiveCategories, 'name'),
            ['Customers', 'Orders', 'User Account', 'Client'] // Handle variants
        );
        
        DB::table('sys_modulecategorytb')
            ->whereNotIn('modulecategory', $allCategoryNames)
            ->where('statid', 1)
            ->update(['statid' => 0]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert status changes - set all back to active (or you can customize this)
        DB::table('sys_modulecategorytb')
            ->update(['statid' => 1]);
    }
};
