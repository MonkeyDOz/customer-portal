<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Module;
use App\Models\ModuleCategory;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Helper closures for idempotent create operations
        $createPermission = function(array $attributes) {
            $key = ['permissionname' => $attributes['permissionname']];
            return Permission::firstOrCreate($key, $attributes);
        };

        $createRole = function(array $attributes) {
            $key = ['rolename' => $attributes['rolename']];
            return Role::firstOrCreate($key, $attributes);
        };
        
        // Get active module categories, excluding excluded ones
        $excludedCategories = \App\Services\RolePermissionService::getExcludedCategories();
        $activeCategories = ModuleCategory::where('statid', 1)
            ->whereNotIn('modulecategory', $excludedCategories)
            ->pluck('id')
            ->toArray();
        
        // Create some basic permissions based on existing modules in active categories
        $modules = Module::where('statid', 1)
            ->whereIn('modulecategoryid', $activeCategories)
            ->get();
        
        $permissions = [];
        
        foreach ($modules as $module) {
            // Create basic CRUD permissions for each module
            $permissions[] = $createPermission([
                'permissionname' => $module->modulename . ' - View',
                'permissiondescription' => 'View ' . $module->modulename,
                'moduleid' => $module->id,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]);
            
            $permissions[] = $createPermission([
                'permissionname' => $module->modulename . ' - Create',
                'permissiondescription' => 'Create ' . $module->modulename,
                'moduleid' => $module->id,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]);
            
            $permissions[] = $createPermission([
                'permissionname' => $module->modulename . ' - Edit',
                'permissiondescription' => 'Edit ' . $module->modulename,
                'moduleid' => $module->id,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]);
            
            $permissions[] = $createPermission([
                'permissionname' => $module->modulename . ' - Delete',
                'permissiondescription' => 'Delete ' . $module->modulename,
                'moduleid' => $module->id,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]);
        }

        // Only create shorthand permissions for customers (disbursement is excluded)
        $shorthand = [
            ['permissionname' => 'customers.view', 'permissiondescription' => 'Customers view shorthand'],
            ['permissionname' => 'customers.create', 'permissiondescription' => 'Customers create shorthand'],
        ];

        foreach ($shorthand as $perm) {
            $permissions[] = $createPermission([
                'permissionname' => $perm['permissionname'],
                'permissiondescription' => $perm['permissiondescription'],
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]);
        }

        // Create some basic roles
        $adminRole = $createRole([
            'rolename' => 'Administrator',
            'roledescription' => 'Full system access with all permissions',
            'statid' => 1,
            'datecreated' => now(),
            'createdby_userid' => 1,
        ]);

        $managerRole = $createRole([
            'rolename' => 'Manager',
            'roledescription' => 'Manager role with limited administrative access',
            'statid' => 1,
            'datecreated' => now(),
            'createdby_userid' => 1,
        ]);

        $userRole = $createRole([
            'rolename' => 'User',
            'roledescription' => 'Basic user role with limited access',
            'statid' => 1,
            'datecreated' => now(),
            'createdby_userid' => 1,
        ]);

        // Assign all permissions to admin role
        $adminPivotData = collect($permissions)
            ->pluck('id')
            ->mapWithKeys(function ($id) {
                return [
                    $id => [
                        'datecreated' => now(),
                        'createdby_userid' => 1,
                    ],
                ];
            })->toArray();
        $adminRole->permissions()->syncWithoutDetaching($adminPivotData);

        // Assign limited permissions to manager role (exclude delete permissions)
        $managerPermissions = collect($permissions)->filter(function($permission) {
            return !str_contains($permission->permissionname, 'Delete');
        });
        $managerPivotData = $managerPermissions
            ->pluck('id')
            ->mapWithKeys(function ($id) {
                return [
                    $id => [
                        'datecreated' => now(),
                        'createdby_userid' => 1,
                    ],
                ];
            })->toArray();
        $managerRole->permissions()->syncWithoutDetaching($managerPivotData);

        // Assign view permissions to user role
        $userPermissions = collect($permissions)->filter(function($permission) {
            return str_contains($permission->permissionname, 'View');
        });
        $userPivotData = $userPermissions
            ->pluck('id')
            ->mapWithKeys(function ($id) {
                return [
                    $id => [
                        'datecreated' => now(),
                        'createdby_userid' => 1,
                    ],
                ];
            })->toArray();
        $userRole->permissions()->syncWithoutDetaching($userPivotData);
    }
}