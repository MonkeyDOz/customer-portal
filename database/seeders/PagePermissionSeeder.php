<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Module;
use App\Models\ModuleCategory;

class PagePermissionSeeder extends Seeder
{
    /**
     * Idempotently create a permission record.
     */
    protected function createPermission(array $attrs): Permission
    {
        $key = ['permissionname' => $attrs['permissionname']];
        return Permission::firstOrCreate($key, $attrs);
    }

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

                // Get active module categories, excluding excluded ones
                $excludedCategories = \App\Services\RolePermissionService::getExcludedCategories();
                $activeCategories = ModuleCategory::where('statid', 1)
                    ->whereNotIn('modulecategory', $excludedCategories)
                    ->pluck('id')
                    ->toArray();

        // Fetch only existing modules from active categories
        $modules = Module::with('moduleCategory')
            ->where('statid', 1)
            ->whereIn('modulecategoryid', $activeCategories)
            ->get();

        if ($modules->isEmpty()) {
            $this->command->warn('No modules found in database. Please run ModuleSeeder first.');
            return;
        }

        $standardActions = ['View', 'Create', 'Edit', 'Delete'];

        $createdPermissionIds = [];

        // Create permissions only for existing modules
        $this->command->info('Creating permissions for ' . $modules->count() . ' modules...');
        
        // Special handling for Order category modules with specific descriptions
        $orderModulePermissions = [
            'Customer Approval' => [
                'Create' => 'Approval of Customer Request',
                'View' => 'Display of Customer Request',
                'Edit' => 'Edit of Customer Request',
                'Delete' => 'Delete of Customer Request',
            ],
            'Order Slip' => [
                'Create' => 'Create of Order Slip',
                'View' => 'Display of Order Slip',
                'Edit' => 'Edit of Order Slip',
                'Delete' => 'Delete of Order Slip',
            ],
            'Order Approval' => [
                'Create' => 'Create of Order Approval',
                'View' => 'Display of Order Approval',
                'Edit' => 'Edit of Order Approval',
                'Delete' => 'Delete of Order Approval',
            ],
        ];

        foreach ($modules as $module) {
            $this->command->info("Creating permissions for module: {$module->modulename}");
            
            // Check if this module needs special permission descriptions
            // Check if module belongs to Order category
            $isOrderCategory = $module->moduleCategory && 
                               in_array($module->moduleCategory->modulecategory, ['Order', 'Orders']);
            $hasSpecialPermissions = isset($orderModulePermissions[$module->modulename]);
            
            foreach ($standardActions as $action) {
                if ($hasSpecialPermissions) {
                    // Use special descriptions and set moduleid to null for Order category modules
                    $perm = $this->createPermission([
                        'permissionname' => $module->modulename.' - '.$action,
                        'permissiondescription' => $orderModulePermissions[$module->modulename][$action],
                        'moduleid' => null,
                        'statid' => 1,
                        'datecreated' => '2025-10-30 02:26:40',
                        'createdby_userid' => 1,
                    ]);
                } else {
                    // Use standard pattern for other modules
                    $perm = $this->createPermission([
                        'permissionname' => $module->modulename.' - '.$action,
                        'permissiondescription' => $action.' '.$module->modulename,
                        'moduleid' => $module->id,
                        'statid' => 1,
                        'datecreated' => $now,
                        'createdby_userid' => 1,
                    ]);
                }
                $createdPermissionIds[$perm->id] = true;
            }
        }

        // 2) Create shorthand permissions for modules that use dot-notation in routes
        $shorthand = [
            'customers.view' => 'Customers view shorthand',
            'customers.create' => 'Customers create shorthand',
            'billing-info.view' => 'Billing Info view shorthand',
            'billing-info.create' => 'Billing Info create shorthand',
            'billing-info.edit' => 'Billing Info edit shorthand',
            'billing-info.delete' => 'Billing Info delete shorthand',
            'statement-of-account.view' => 'Statement of Account view shorthand',
            'statement-of-account.create' => 'Statement of Account create shorthand',
            'statement-of-account.edit' => 'Statement of Account edit shorthand',
            'statement-of-account.delete' => 'Statement of Account delete shorthand',
        ];

        foreach ($shorthand as $name => $desc) {
            $perm = $this->createPermission([
                'permissionname' => $name,
                'permissiondescription' => $desc,
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => $now,
                'createdby_userid' => 1,
            ]);
            $createdPermissionIds[$perm->id] = true;
        }

        // 3) Create .all permissions for SOA, SO, OS, and RTV
        $allPermissions = [
            // Statement of Account (SOA) .all permissions
            'statement-of-account.view.all' => 'Statement of Account view all shorthand',
            'statement-of-account.create.all' => 'Statement of Account create all shorthand',
            'statement-of-account.edit.all' => 'Statement of Account edit all shorthand',
            'statement-of-account.delete.all' => 'Statement of Account delete all shorthand',
            
            // Sales Order (SO) .all permissions
            'so.view.all' => 'Sales Order view all shorthand',
            'so.create.all' => 'Sales Order create all shorthand',
            'so.edit.all' => 'Sales Order edit all shorthand',
            'so.delete.all' => 'Sales Order delete all shorthand',
            
            // Order Slip (OS) .all permissions
            'order-slip.view.all' => 'Order Slip view all shorthand',
            'order-slip.create.all' => 'Order Slip create all shorthand',
            'order-slip.edit.all' => 'Order Slip edit all shorthand',
            'order-slip.delete.all' => 'Order Slip delete all shorthand',
            
            // RTV (Return to Vendor) .all permissions
            'rtv.view.all' => 'RTV view all shorthand',
            'rtv.create.all' => 'RTV create all shorthand',
            'rtv.edit.all' => 'RTV edit all shorthand',
            'rtv.delete.all' => 'RTV delete all shorthand',
        ];

        foreach ($allPermissions as $name => $desc) {
            $perm = $this->createPermission([
                'permissionname' => $name,
                'permissiondescription' => $desc,
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => $now,
                'createdby_userid' => 1,
            ]);
            $createdPermissionIds[$perm->id] = true;
        }

        // 4) Attach all known permissions to Administrator role (idempotent)
        $adminRole = Role::firstOrCreate(
            ['rolename' => 'Administrator'],
            [
                'roledescription' => 'Full system access with all permissions',
                'statid' => 1,
                'datecreated' => $now,
                'createdby_userid' => 1,
            ]
        );

        $attach = [];
        foreach (array_keys($createdPermissionIds) as $pid) {
            $attach[$pid] = [
                'datecreated' => $now,
                'createdby_userid' => 1,
            ];
        }
        if (!empty($attach)) {
            $adminRole->permissions()->syncWithoutDetaching($attach);
        }
    }
}