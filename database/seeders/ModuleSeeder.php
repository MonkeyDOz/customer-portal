<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Module;
use App\Models\ModuleCategory;

class ModuleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        // First, ensure module categories exist (using updated category names)
        // Active categories: Dashboard, Customer, Order, Standard Order, Sales Agent, Account Receivable, Logistic, Purchase Request, Purchase Order, User Settings
        // Inactive categories (excluded but kept in database): Helpdesk, Client Settings, Service Manager, Admin Panel, Inventory, Disbursement
        $categories = [
            // Active categories (statid = 1)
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
            // Inactive categories (statid = 0) - excluded but kept in database
            ['name' => 'Helpdesk', 'order' => 11, 'statid' => 0],
            ['name' => 'Client Settings', 'order' => 12, 'statid' => 0],
            ['name' => 'Service Manager', 'order' => 13, 'statid' => 0],
            ['name' => 'Admin Panel', 'order' => 14, 'statid' => 0],
            ['name' => 'Inventory', 'order' => 15, 'statid' => 0],
            ['name' => 'Disbursement', 'order' => 16, 'statid' => 0],
        ];

        $categoryByName = [];
        foreach ($categories as $cat) {
            $category = ModuleCategory::firstOrCreate(
                ['modulecategory' => $cat['name']],
                [
                    'statid' => $cat['statid'] ?? 1,
                    'modulecategoryorderno' => $cat['order'],
                    'datecreated' => isset($cat['created_date']) ? $cat['created_date'] : $now,
                    'createdby_userid' => 1,
                    'modulecategorylogo' => isset($cat['logo']) ? $cat['logo'] : '',
                ]
            );
            // Update statid if category already exists
            if ($category->wasRecentlyCreated === false && isset($cat['statid'])) {
                $category->update(['statid' => $cat['statid']]);
            }
            $categoryByName[$cat['name']] = $category;
        }

        // Define modules - only the specified modules should be visible
        // Categories mapped to new structure: Dashboard, Customer, User Settings, Order
        $modules = [
            // Helpdesk (inactive category)
            [
                'name' => 'Helpdesk',
                'path' => 'helpdesk.php',
                'category' => 'Helpdesk',
                'order' => 1,
                'index_path' => 'helpdesk/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Client Registration (inactive category)
            [
                'name' => 'Client Registration',
                'path' => 'clientsettings.php',
                'category' => 'Client Settings',
                'order' => 2,
                'index_path' => 'clientsettings/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Project Registration (inactive category)
            [
                'name' => 'Project Registration',
                'path' => 'project-registration.php',
                'category' => 'Client Settings',
                'order' => 3,
                'index_path' => 'project-registration/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Services (inactive category)
            [
                'name' => 'Services',
                'path' => 'services.php',
                'category' => 'Service Manager',
                'order' => 4,
                'index_path' => 'services/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            
            // Reports (inactive category)
            [
                'name' => 'Reports',
                'path' => 'reports.php',
                'category' => 'Admin Panel',
                'order' => 7,
                'index_path' => 'reports/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Inventory (inactive category)
            [
                'name' => 'Inventory',
                'path' => 'inventory.php',
                'category' => 'Inventory',
                'order' => 8,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Disbursement (inactive category)
            [
                'name' => 'Disbursement',
                'path' => 'disbursement.php',
                'category' => 'Disbursement',
                'order' => 9,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Disbursement Approval (inactive category)
            [
                'name' => 'Disbursement Approval',
                'path' => 'disbursement-approval.php',
                'category' => 'Disbursement',
                'order' => 10,
                'index_path' => 'disbursement-approval/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Customer (Customer category)
            [
                'name' => 'Customer',
                'path' => '/customers',
                'category' => 'Customer',
                'order' => 11,
                'index_path' => 'customers/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Billing Info (Customer category)
            [
                'name' => 'Billing Info',
                'path' => '/billing-info',
                'category' => 'Customer',
                'order' => 12,
                'index_path' => 'billing-info/',
                'module_path' => 'billing-info/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Customer Approval (Order category)
            [
                'name' => 'Customer Approval',
                'path' => '/customer-approver',
                'category' => 'Customer',
                'order' => 13,
                'index_path' => 'customer-approver/',
                'module_path' => 'customer-approver/',
                'created_date' => '2025-10-30 10:20:46'
            ],
            
            // Order Slip (Order category)
            [
                'name' => 'Order Slip',
                'path' => '/order-slips',
                'category' => 'Order',
                'order' => 14,
                'index_path' => 'order-slips/',
                'module_path' => 'order-slips/',
                'created_date' => '2025-10-30 10:20:46'
            ],
            
            // Order Approval (Order category)
            [
                'name' => 'Order Approval',
                'path' => '/order-approval',
                'category' => 'Order',
                'order' => 15,
                'index_path' => 'order-approval/',
                'module_path' => 'order-approval/',
                'created_date' => '2025-10-30 10:20:46'
            ],
            
            // Statement of Account (Customer category)
            [
                'name' => 'Statement of Account',
                'path' => '/statement-of-account',
                'category' => 'Customer',
                'order' => 16,
                'index_path' => 'statement-of-account/',
                'module_path' => 'statement-of-account/',
                'created_date' => '2025-10-30 10:20:46'
            ],
            
            // Admin Settings (User Settings category)
            [
                'name' => 'User',
                'path' => '/admin-settings',
                'category' => 'User Settings',
                'order' => 17,
                'index_path' => 'admin-settings/',
                'created_date' => now()->format('Y-m-d H:i:s')
            ],
        ];

        // Get list of allowed module names
        $allowedModuleNames = array_column($modules, 'name');
        
        // Explicitly deactivate modules that should not be visible
        $modulesToDeactivate = [
            'User Account',
            'Authority Panel',
            'Customer Dashboard', // In case it exists
        ];
        
        // Deactivate specific unwanted modules
        Module::whereIn('modulename', $modulesToDeactivate)
            ->update(['statid' => 0]);
        
        // Deactivate all other modules that are not in the allowed list
        Module::whereNotIn('modulename', $allowedModuleNames)
            ->update(['statid' => 0]);
        
        // Define excluded categories
        $excludedCategories = \App\Services\RolePermissionService::getExcludedCategories();
        
        // Create or update modules
        foreach ($modules as $moduleData) {
            $category = $categoryByName[$moduleData['category']];
            
            // Determine if this module should be active based on category
            $isExcludedCategory = in_array($moduleData['category'], $excludedCategories);
            $moduleStatId = $isExcludedCategory ? 0 : 1; // Inactive if excluded category
            
            $module = Module::firstOrCreate(
                ['modulename' => $moduleData['name']],
                [
                    'modulecategoryid' => $category->id,
                    'statid' => $moduleStatId,
                    'modulepath' => $moduleData['path'],
                    'moduleorderno' => $moduleData['order'],
                    'datecreated' => $moduleData['created_date'],
                    'createdby_userid' => 1,
                    'modulepath_index' => $moduleData['index_path'],
                    'modulepath_module' => isset($moduleData['module_path']) ? $moduleData['module_path'] : '',
                    'secondlevel' => 0,
                    'firstlevel' => 0,
                    'usergroupmasterid' => 0,
                ]
            );
            
            // Update existing modules to ensure they have correct category and status
            if (!$module->wasRecentlyCreated) {
                $module->update([
                    'modulecategoryid' => $category->id,
                    'statid' => $moduleStatId, // Set status based on category
                    'modulepath' => $moduleData['path'],
                    'moduleorderno' => $moduleData['order'],
                    'modulepath_index' => $moduleData['index_path'],
                    'modulepath_module' => isset($moduleData['module_path']) ? $moduleData['module_path'] : '',
                ]);
            }
        }
    }
}
