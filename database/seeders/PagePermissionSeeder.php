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

        // 0) Ensure core module categories exist
        $categoryOrder = 1;
        $categories = [
            'Dashboard',
            'Customer Portal',
            'User Management',
            'Disbursement',
            'Reports',
            'Settings',
        ];
        $categoryByName = [];
        foreach ($categories as $catName) {
            $cat = ModuleCategory::firstOrCreate(
                ['modulecategory' => $catName],
                [
                    'statid' => 1,
                    'modulecategoryorderno' => $categoryOrder++,
                    'datecreated' => $now,
                    'createdby_userid' => 1,
                    'modulecategorylogo' => '',
                ]
            );
            $categoryByName[$catName] = $cat;
        }

        // 1) Ensure required modules exist and are grouped into categories
        $desiredModules = [
            // Dashboard
            ['name' => 'Dashboard', 'path' => '/dashboard', 'category' => 'Dashboard', 'order' => 1],
            // Customers
            ['name' => 'Customers', 'path' => '/customers', 'category' => 'Customer Portal', 'order' => 10],
            // Disbursement
            ['name' => 'Disbursements', 'path' => '/disbursements', 'category' => 'Disbursement', 'order' => 20],
            // User Management
            ['name' => 'User Management', 'path' => '/user-management', 'category' => 'User Management', 'order' => 30],
            // Role Management
            ['name' => 'Role Management', 'path' => '/role-management', 'category' => 'User Management', 'order' => 31],
            // Permission Management
            ['name' => 'Permission Management', 'path' => '/permission-management', 'category' => 'Settings', 'order' => 90],
            // User Roles
            ['name' => 'User Roles', 'path' => '/user-role', 'category' => 'User Management', 'order' => 32],
        ];

        foreach ($desiredModules as $dm) {
            $cat = $categoryByName[$dm['category']];
            Module::firstOrCreate(
                ['modulename' => $dm['name']],
                [
                    'modulecategoryid' => $cat->id,
                    'statid' => 1,
                    'modulepath' => $dm['path'],
                    'moduleorderno' => $dm['order'],
                    'datecreated' => $now,
                    'createdby_userid' => 1,
                    'modulepath_index' => '',
                    'modulepath_module' => '',
                    'secondlevel' => 0,
                    'firstlevel' => 0,
                    'usergroupmasterid' => 0,
                ]
            );
        }

        // Fetch modules (new and existing)
        $modules = Module::with('moduleCategory')->where('statid', 1)->get();

        $standardActions = ['View', 'Create', 'Edit', 'Delete'];

        $createdPermissionIds = [];

        foreach ($modules as $module) {
            foreach ($standardActions as $action) {
                $perm = $this->createPermission([
                    'permissionname' => $module->modulename.' - '.$action,
                    'permissiondescription' => $action.' '.$module->modulename,
                    'moduleid' => $module->id,
                    'statid' => 1,
                    'datecreated' => $now,
                    'createdby_userid' => 1,
                ]);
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


