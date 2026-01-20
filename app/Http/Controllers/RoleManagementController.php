<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\Permission;
use App\Models\Module;
use App\Models\ModuleCategory;
use App\Services\RolePermissionService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoleManagementController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }

    /**
     * Display the role management page.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $statusFilter = $request->get('status', 'all');
        
        // Build query with filters
        $query = Role::with(['permissions.module.moduleCategory']);
        
        // Apply search filter
        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('rolename', 'like', "%{$search}%")
                  ->orWhere('roledescription', 'like', "%{$search}%");
            });
        }
        
        // Apply status filter
        if ($statusFilter !== 'all') {
            $statId = $statusFilter === 'active' ? 1 : 0;
            $query->where('statid', $statId);
        }
        
        // Get paginated results
        $rolesPaginated = $query->paginate($perPage);
        
        // Get user counts for each role
        $userCounts = \DB::table('sys_userroletb')
            ->select('roleid', \DB::raw('COUNT(*) as user_count'))
            ->whereIn('roleid', $rolesPaginated->pluck('id'))
            ->groupBy('roleid')
            ->pluck('user_count', 'roleid');
        
        foreach ($rolesPaginated as $role) {
            $role->user_count = $userCounts->get($role->id, 0);
        }
        
        $permissions = $this->rolePermissionService->getAllPermissions();
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

        return inertia('RoleManagement/Index', [
            'roles' => $rolesPaginated->items(),
            'rolesPagination' => $rolesPaginated,
            'permissions' => $permissions,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
            'filters' => [
                'search' => $search,
                'status' => $statusFilter,
                'per_page' => $perPage
            ]
        ]);
    }

    /**
     * Show the form for creating a new role.
     */
    public function create()
    {
        // Use optimized service methods with caching
        $permissions = $this->rolePermissionService->getAllPermissions();
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

        // Debug logging
        \Log::info('RoleManagement Create - Permissions count: ' . $permissions->count());
        \Log::info('RoleManagement Create - Modules count: ' . $modules->count());
        \Log::info('RoleManagement Create - Categories count: ' . $moduleCategories->count());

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

        // Clear relevant caches - new role affects role lists
        $this->rolePermissionService->clearCaches('roles');

        return redirect()->route('role-management.index')
            ->with('success', 'Role created successfully.');
    }

    /**
     * Display the specified role.
     */
    public function show(Role $role)
    {
        $role = $this->rolePermissionService->getRoleWithUsers($role->id);
        
        // Debug logging
        \Log::info('RoleManagement Show - Role permissions count: ' . $role->permissions->count());
        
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
        
        // Use optimized service methods with caching
        $permissions = $this->rolePermissionService->getAllPermissions();
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

        // Debug logging
        \Log::info('RoleManagement Edit - Permissions count: ' . $permissions->count());
        \Log::info('RoleManagement Edit - Modules count: ' . $modules->count());
        \Log::info('RoleManagement Edit - Categories count: ' . $moduleCategories->count());
        \Log::info('RoleManagement Edit - Role permissions count: ' . $role->permissions->count());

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

        // Clear relevant caches - role permissions affect all users with this role
        $this->rolePermissionService->clearCaches('roles');
        // Also clear all user caches since role permissions changed
        $this->rolePermissionService->clearCaches('users');

        return redirect()->route('role-management.index')
            ->with('success', 'Role updated successfully.')
            ->with('permissions_updated', true);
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

        // Clear relevant caches - role deletion affects all users who had this role
        $this->rolePermissionService->clearCaches('roles');
        $this->rolePermissionService->clearCaches('users');

        return redirect()->route('role-management.index')
            ->with('success', 'Role deleted successfully.')
            ->with('permissions_updated', true);
    }

    /**
     * Activate the specified role.
     */
    public function activate(Role $role)
    {
        $role->update(['statid' => 1]);

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('roles');

        return redirect()->route('role-management.index')
            ->with('success', 'Role activated successfully.');
    }

    /**
     * Deactivate the specified role.
     */
    public function deactivate(Role $role)
    {
        $role->update(['statid' => 0]);

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('roles');

        return redirect()->route('role-management.index')
            ->with('success', 'Role deactivated successfully.');
    }
}
