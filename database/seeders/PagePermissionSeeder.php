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

        // Fetch only existing modules from the database
        $modules = Module::with('moduleCategory')->where('statid', 1)->get();

        if ($modules->isEmpty()) {
            $this->command->warn('No modules found in database. Please run ModuleSeeder first.');
            return;
        }

        $standardActions = ['View', 'Create', 'Edit', 'Delete'];

        $createdPermissionIds = [];

        // Create permissions only for existing modules
        $this->command->info('Creating permissions for ' . $modules->count() . ' modules...');
        
        // Special handling for Orders category modules with specific descriptions
        $ordersModulePermissions = [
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
            $hasSpecialPermissions = isset($ordersModulePermissions[$module->modulename]);
            
            foreach ($standardActions as $action) {
                if ($hasSpecialPermissions) {
                    // Use special descriptions and set moduleid to null for Orders modules
                    $perm = $this->createPermission([
                        'permissionname' => $module->modulename.' - '.$action,
                        'permissiondescription' => $ordersModulePermissions[$module->modulename][$action],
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

        // 2) Management pages explicit slugs (UI checks & routes use these)
        $management = [
            // Role Management
            'role-management-view' => 'View role management page',
            'role-management-create' => 'Create new roles',
            'role-management-edit' => 'Edit existing roles',
            'role-management-delete' => 'Delete roles',
            // Permission Management
            'permission-management-view' => 'View permission management page',
            'permission-management-create' => 'Create permissions',
            'permission-management-edit' => 'Edit permissions',
            'permission-management-delete' => 'Delete permissions',
            // User Role Management
            'user-role-view' => 'View user role assignments',
            'user-role-create' => 'Assign roles to users',
            'user-role-edit' => 'Edit user role assignments',
            'user-role-delete' => 'Remove user role assignments',
            // User Management
            'user-management-view' => 'View user management',
            'user-management-create' => 'Create users',
            'user-management-edit' => 'Edit users',
            'user-management-delete' => 'Delete users',
            // Customers (pages exist in repo)
            'customers.view' => 'Customers view shorthand',
            'customers.create' => 'Customers create shorthand',
            // Disbursement shorthand used by routes/guards
            'disbursement.view' => 'Disbursement view shorthand',
            'disbursement.create' => 'Disbursement create shorthand',
            'disbursement.edit' => 'Disbursement edit shorthand',
        ];

        foreach ($management as $name => $desc) {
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

        // 3) Attach all known permissions to Administrator role (idempotent)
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


