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
        // Create some basic permissions based on existing modules (exclude module IDs 1-11 and category IDs 1-5)
        $modules = Module::whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
            ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5])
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

        // Create specific management permissions
        $managementPermissions = [
            // Role Management
            $createPermission([
                'permissionname' => 'role-management-view',
                'permissiondescription' => 'View role management page',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'role-management-create',
                'permissiondescription' => 'Create new roles',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'role-management-edit',
                'permissiondescription' => 'Edit existing roles',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'role-management-delete',
                'permissiondescription' => 'Delete roles',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            
            // User Role Management
            $createPermission([
                'permissionname' => 'user-role-view',
                'permissiondescription' => 'View user role management page',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'user-role-create',
                'permissiondescription' => 'Assign roles to users',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'user-role-edit',
                'permissiondescription' => 'Edit user role assignments',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'user-role-delete',
                'permissiondescription' => 'Remove user role assignments',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            
            // User Management
            $createPermission([
                'permissionname' => 'user-management-view',
                'permissiondescription' => 'View user management page',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'user-management-create',
                'permissiondescription' => 'Create new users',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'user-management-edit',
                'permissiondescription' => 'Edit existing users',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'user-management-delete',
                'permissiondescription' => 'Delete users',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            
            // Permission Management
            $createPermission([
                'permissionname' => 'permission-management-view',
                'permissiondescription' => 'View permission management page',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'permission-management-create',
                'permissiondescription' => 'Create new permissions',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'permission-management-edit',
                'permissiondescription' => 'Edit existing permissions',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
            $createPermission([
                'permissionname' => 'permission-management-delete',
                'permissiondescription' => 'Delete permissions',
                'moduleid' => null,
                'statid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
            ]),
        ];

        // Add management permissions to the permissions array
        $permissions = array_merge($permissions, $managementPermissions);

        // Ensure disbursement shorthand permissions exist for route checks
        $shorthand = [
            ['permissionname' => 'customers.view', 'permissiondescription' => 'Customers view shorthand'],
            ['permissionname' => 'customers.create', 'permissiondescription' => 'Customers create shorthand'],
            ['permissionname' => 'disbursement.view', 'permissiondescription' => 'Disbursement view shorthand'],
            ['permissionname' => 'disbursement.create', 'permissiondescription' => 'Disbursement create shorthand'],
            ['permissionname' => 'disbursement.edit', 'permissiondescription' => 'Disbursement edit shorthand'],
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