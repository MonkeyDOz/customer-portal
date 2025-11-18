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

        // First, ensure module categories exist
        $categories = [
            ['name' => 'Helpdesk', 'order' => 1],
            ['name' => 'Client', 'order' => 2],
            ['name' => 'Services', 'order' => 3],
            ['name' => 'User Account', 'order' => 4],
            ['name' => 'Inventory', 'order' => 5],
            ['name' => 'Disbursement', 'order' => 6],
            ['name' => 'Customers', 'order' => 7],
            ['name' => 'User Access Management', 'order' => 8],
            ['name' => 'Dashboard', 'order' => 9],
            ['name' => 'Permission Management', 'order' => 11],
            ['name' => 'Orders', 'order' => 12, 'logo' => 'menu-icon fa fa-desktop', 'created_date' => '2025-10-20 06:39:12'],
        ];

        $categoryByName = [];
        foreach ($categories as $cat) {
            $category = ModuleCategory::firstOrCreate(
                ['modulecategory' => $cat['name']],
                [
                    'statid' => 1,
                    'modulecategoryorderno' => $cat['order'],
                    'datecreated' => isset($cat['created_date']) ? $cat['created_date'] : $now,
                    'createdby_userid' => 1,
                    'modulecategorylogo' => isset($cat['logo']) ? $cat['logo'] : '',
                ]
            );
            $categoryByName[$cat['name']] = $category;
        }

        // Define modules based on the database structure
        $modules = [
            // Helpdesk
            [
                'name' => 'Helpdesk',
                'path' => 'helpdesk.php',
                'category' => 'Helpdesk',
                'order' => 1,
                'index_path' => 'helpdesk/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Client/Project Registration
            [
                'name' => 'Client Registration',
                'path' => 'clientsettings.php',
                'category' => 'Client',
                'order' => 2,
                'index_path' => 'clientsettings/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // User Account/Authority Panel
            [
                'name' => 'User Account',
                'path' => 'userpanel.php',
                'category' => 'User Account',
                'order' => 6,
                'index_path' => 'admin/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Inventory
            [
                'name' => 'Inventory',
                'path' => 'inventory.php',
                'category' => 'Inventory',
                'order' => 10,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Disbursement
            [
                'name' => 'Disbursement',
                'path' => 'disbursement.php',
                'category' => 'Disbursement',
                'order' => 20,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Customer Dashboard
            [
                'name' => 'Customer Dashboard',
                'path' => '/customers',
                'category' => 'Customers',
                'order' => 31,
                'index_path' => 'customers/',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // User Access Management
            [
                'name' => 'User Access Management',
                'path' => '/user-management',
                'category' => 'User Access Management',
                'order' => 32,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Role Management
            [
                'name' => 'Role Management',
                'path' => '/role-management',
                'category' => 'User Access Management',
                'order' => 32,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // User Roles
            [
                'name' => 'User Roles',
                'path' => '/user-role',
                'category' => 'User Access Management',
                'order' => 32,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Dashboard
            [
                'name' => 'Dashboard',
                'path' => '/dashboard',
                'category' => 'Dashboard',
                'order' => 90,
                'index_path' => '',
                'created_date' => '2016-11-25 00:00:00'
            ],
            
            // Permission Management
            [
                'name' => 'Permission Management',
                'path' => '/permission-management',
                'category' => 'Permission Management',
                'order' => 90,
                'index_path' => '',
                'created_date' => '2025-10-08 00:00:00'
            ],
            
            // Orders Category Modules
            [
                'name' => 'Customer Approval',
                'path' => '/customer-approver',
                'category' => 'Orders',
                'order' => 7,
                'index_path' => 'customer-approver/',
                'module_path' => 'customer-approver/',
                'created_date' => '2025-10-30 10:20:46'
            ],
            [
                'name' => 'Order Slip',
                'path' => '/order-slips',
                'category' => 'Orders',
                'order' => 7,
                'index_path' => 'order-slips/',
                'module_path' => 'order-slips/',
                'created_date' => '2025-10-30 10:20:46'
            ],
            [
                'name' => 'Order Approval',
                'path' => '/order-approval',
                'category' => 'Orders',
                'order' => 7,
                'index_path' => 'order-approval/',
                'module_path' => 'order-approval/',
                'created_date' => '2025-10-30 10:20:46'
            ],

            [
                'name' => 'Statement of Account',
                'path' => '/statement-of-account',
                'category' => 'Customers',
                'order' => 7,
                'index_path' => 'statement-of-account/',
                'module_path' => 'statement-of-account/',
                'created_date' => '2025-10-30 10:20:46'
            ],
        ];

        // Create modules
        foreach ($modules as $moduleData) {
            $category = $categoryByName[$moduleData['category']];
            
            Module::firstOrCreate(
                ['modulename' => $moduleData['name']],
                [
                    'modulecategoryid' => $category->id,
                    'statid' => 1,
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
        }
    }
}
