<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\Permission;
use App\Models\Module;
use App\Models\ModuleCategory;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoleManagementController extends Controller
{
    /**
     * Display the role management page.
     */
    public function index()
    {
        $roles = Role::with(['permissions.module.moduleCategory'])->get();
        
        // Get permissions with modules (exclude module IDs 1-11 and category IDs 1-5)
        $permissions = Permission::with('module.moduleCategory')
            ->whereHas('module', function($query) {
                $query->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
                      ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5]);
            })
            ->get();
            
        // Get modules (exclude IDs 1-11 and category IDs 1-5)
        $modules = Module::with('moduleCategory')
            ->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
            ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5])
            ->get();
            
        // Get module categories (exclude IDs 1-5)
        $moduleCategories = ModuleCategory::whereNotIn('id', [1, 2, 3, 4, 5])->get();

        // Load user counts separately to avoid the large query
        foreach ($roles as $role) {
            $role->user_count = \DB::table('sys_userroletb')->where('roleid', $role->id)->count();
        }

        return inertia('RoleManagement/Index', [
            'roles' => $roles,
            'permissions' => $permissions,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
        ]);
    }

    /**
     * Show the form for creating a new role.
     */
    public function create()
    {
        // Get permissions with modules (exclude module IDs 1-11 and category IDs 1-5)
        $permissions = Permission::with('module.moduleCategory')
            ->whereHas('module', function($query) {
                $query->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
                      ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5]);
            })
            ->get();
            
        // Get modules (exclude IDs 1-11 and category IDs 1-5)
        $modules = Module::with('moduleCategory')
            ->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
            ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5])
            ->get();
            
        // Get module categories (exclude IDs 1-5)
        $moduleCategories = ModuleCategory::whereNotIn('id', [1, 2, 3, 4, 5])->get();

        return inertia('RoleManagement/Create', [
            'permissions' => $permissions,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
        ]);
    }

    /**
     * Store a newly created role.
     */
    public function store(Request $request)
    {
        $request->validate([
            'rolename' => 'required|string|max:100|unique:sys_rolestb,rolename',
            'roledescription' => 'nullable|string|max:255',
            'permissions' => 'array',
            'permissions.*' => 'exists:sys_permissiontb,id',
        ]);

        $role = Role::create([
            'rolename' => $request->rolename,
            'roledescription' => $request->roledescription,
            'statid' => 1,
            'datecreated' => now(),
            'createdby_userid' => auth()->id(),
        ]);

        // Attach permissions to the role
        if ($request->has('permissions')) {
            $permissionData = [];
            foreach ($request->permissions as $permissionId) {
                $permissionData[$permissionId] = [
                    'datecreated' => now(),
                    'createdby_userid' => auth()->id()
                ];
            }
            $role->permissions()->attach($permissionData);
        }

        return redirect()->route('role-management.index')
            ->with('success', 'Role created successfully.');
    }

    /**
     * Display the specified role.
     */
    public function show(Role $role)
    {
        $role->load(['permissions.module.moduleCategory']);
        
        // Load users separately to avoid large query
        $users = \DB::table('sys_userroletb')
            ->join('sys_usertb', 'sys_userroletb.userid', '=', 'sys_usertb.id')
            ->join('sys_clienttb', 'sys_usertb.companyid', '=', 'sys_clienttb.id')
            ->where('sys_userroletb.roleid', $role->id)
            ->select('sys_usertb.*', 'sys_clienttb.clientname as company_name')
            ->get();
        
        $role->users = $users;
        
        return inertia('RoleManagement/Show', [
            'role' => $role,
        ]);
    }

    /**
     * Show the form for editing the specified role.
     */
    public function edit(Role $role)
    {
        $role->load('permissions');
        
        // Get permissions with modules (exclude module IDs 1-11 and category IDs 1-5)
        $permissions = Permission::with('module.moduleCategory')
            ->whereHas('module', function($query) {
                $query->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
                      ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5]);
            })
            ->get();
            
        // Get modules (exclude IDs 1-11 and category IDs 1-5)
        $modules = Module::with('moduleCategory')
            ->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
            ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5])
            ->get();
            
        // Get module categories (exclude IDs 1-5)
        $moduleCategories = ModuleCategory::whereNotIn('id', [1, 2, 3, 4, 5])->get();

        return inertia('RoleManagement/Edit', [
            'role' => $role,
            'permissions' => $permissions,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
        ]);
    }

    /**
     * Update the specified role.
     */
    public function update(Request $request, Role $role)
    {
        $request->validate([
            'rolename' => [
                'required',
                'string',
                'max:100',
                Rule::unique('sys_rolestb', 'rolename')->ignore($role->id)
            ],
            'roledescription' => 'nullable|string|max:255',
            'permissions' => 'array',
            'permissions.*' => 'exists:sys_permissiontb,id',
        ]);

        $role->update([
            'rolename' => $request->rolename,
            'roledescription' => $request->roledescription,
        ]);

        // Sync permissions for the role
        if ($request->has('permissions')) {
            $permissionData = [];
            foreach ($request->permissions as $permissionId) {
                $permissionData[$permissionId] = [
                    'datecreated' => now(),
                    'createdby_userid' => auth()->id()
                ];
            }
            $role->permissions()->sync($permissionData);
        } else {
            $role->permissions()->detach();
        }

        return redirect()->route('role-management.index')
            ->with('success', 'Role updated successfully.');
    }

    /**
     * Remove the specified role from storage.
     */
    public function destroy(Role $role)
    {
        // Check if role is assigned to any users
        if ($role->users()->count() > 0) {
            return redirect()->route('role-management.index')
                ->with('error', 'Cannot delete role that is assigned to users.');
        }

        $role->permissions()->detach();
        $role->delete();

        return redirect()->route('role-management.index')
            ->with('success', 'Role deleted successfully.');
    }

    /**
     * Activate the specified role.
     */
    public function activate(Role $role)
    {
        $role->update(['statid' => 1]);

        return redirect()->route('role-management.index')
            ->with('success', 'Role activated successfully.');
    }

    /**
     * Deactivate the specified role.
     */
    public function deactivate(Role $role)
    {
        $role->update(['statid' => 0]);

        return redirect()->route('role-management.index')
            ->with('success', 'Role deactivated successfully.');
    }
}
