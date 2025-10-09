<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\Module;
use App\Models\ModuleCategory;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PermissionManagementController extends Controller
{
    /**
     * Display the permission management page.
     */
    public function index()
    {
        $permissions = Permission::with('module.moduleCategory')->get();
        $modules = Module::with('moduleCategory')->get();
        $moduleCategories = ModuleCategory::all();

        return inertia('PermissionManagement/Index', [
            'permissions' => $permissions,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
        ]);
    }

    /**
     * Show the form for creating a new permission.
     */
    public function create()
    {
        $modules = Module::with('moduleCategory')->get();
        $moduleCategories = ModuleCategory::all();

        return inertia('PermissionManagement/Create', [
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
        ]);
    }

    /**
     * Store a newly created permission.
     */
    public function store(Request $request)
    {
        $request->validate([
            'permissionname' => 'required|string|max:100|unique:sys_permissiontb,permissionname',
            'permissiondescription' => 'nullable|string|max:255',
            'moduleid' => 'required|integer|exists:sys_moduletb,id',
        ]);

        Permission::create([
            'permissionname' => $request->permissionname,
            'permissiondescription' => $request->permissiondescription,
            'moduleid' => $request->moduleid,
            'statid' => 1,
            'datecreated' => now(),
            'createdby_userid' => auth()->id(),
        ]);

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission created successfully.');
    }

    /**
     * Show the form for editing the specified permission.
     */
    public function edit(Permission $permission)
    {
        $modules = Module::with('moduleCategory')->get();
        $moduleCategories = ModuleCategory::all();

        return inertia('PermissionManagement/Edit', [
            'permission' => $permission,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
        ]);
    }

    /**
     * Update the specified permission.
     */
    public function update(Request $request, Permission $permission)
    {
        $request->validate([
            'permissionname' => [
                'required',
                'string',
                'max:100',
                Rule::unique('sys_permissiontb', 'permissionname')->ignore($permission->id)
            ],
            'permissiondescription' => 'nullable|string|max:255',
            'moduleid' => 'required|integer|exists:sys_moduletb,id',
        ]);

        $permission->update([
            'permissionname' => $request->permissionname,
            'permissiondescription' => $request->permissiondescription,
            'moduleid' => $request->moduleid,
        ]);

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission updated successfully.');
    }

    /**
     * Remove the specified permission from storage.
     */
    public function destroy(Permission $permission)
    {
        // Check if permission is assigned to any roles
        if ($permission->roles()->count() > 0) {
            return redirect()->route('permission-management.index')
                ->with('error', 'Cannot delete permission that is assigned to roles.');
        }

        $permission->delete();

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission deleted successfully.');
    }

    /**
     * Activate the specified permission.
     */
    public function activate(Permission $permission)
    {
        $permission->update(['statid' => 1]);

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission activated successfully.');
    }

    /**
     * Deactivate the specified permission.
     */
    public function deactivate(Permission $permission)
    {
        $permission->update(['statid' => 0]);

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission deactivated successfully.');
    }
}
