<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\Module;
use App\Models\ModuleCategory;
use App\Services\RolePermissionService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PermissionManagementController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }

    /**
     * Display the permission management page.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $statusFilter = $request->get('status', 'all');
        $moduleFilter = $request->get('module', 'all');
        
        // Build query with filters
        $query = Permission::with('module.moduleCategory');
        
        // Apply search filter
        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('permissionname', 'like', "%{$search}%")
                  ->orWhere('permissiondescription', 'like', "%{$search}%")
                  ->orWhereHas('module', function($subQ) use ($search) {
                      $subQ->where('modulename', 'like', "%{$search}%");
                  });
            });
        }
        
        // Apply status filter
        if ($statusFilter !== 'all') {
            $statId = $statusFilter === 'active' ? 1 : 0;
            $query->where('statid', $statId);
        }
        
        // Apply module filter
        if ($moduleFilter !== 'all') {
            $query->where('moduleid', $moduleFilter);
        }
        
        // Get paginated results
        $permissionsPaginated = $query->paginate($perPage);
        
        // Use optimized service methods with caching
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

        return inertia('PermissionManagement/Index', [
            'permissions' => $permissionsPaginated->items(),
            'permissionsPagination' => $permissionsPaginated,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
            'filters' => [
                'search' => $search,
                'status' => $statusFilter,
                'module' => $moduleFilter,
                'per_page' => $perPage
            ]
        ]);
    }

    /**
     * Show the form for creating a new permission.
     */
    public function create()
    {
        // Use optimized service methods with caching
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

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

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission created successfully.');
    }

    /**
     * Show the form for editing the specified permission.
     */
    public function edit(Permission $permission)
    {
        // Use optimized service methods with caching
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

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

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission updated successfully.');
    }

    /**
     * Display the specified permission.
     */
    public function show(Permission $permission)
    {
        $permission = $this->rolePermissionService->getPermissionWithRoles($permission->id);
        
        return inertia('PermissionManagement/Show', [
            'permission' => $permission,
        ]);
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

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission deleted successfully.');
    }

    /**
     * Activate the specified permission.
     */
    public function activate(Permission $permission)
    {
        $permission->update(['statid' => 1]);

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission activated successfully.');
    }

    /**
     * Deactivate the specified permission.
     */
    public function deactivate(Permission $permission)
    {
        $permission->update(['statid' => 0]);

        // Clear relevant caches
        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('permission-management.index')
            ->with('success', 'Permission deactivated successfully.');
    }
}
