<?php

namespace App\Http\Controllers;

use App\Models\SysUser;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Company;
use App\Models\UserLevel;
use App\Models\UserGroup;
use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\UserPasswordHistory;
use App\Services\RolePermissionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminSettingsController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }

    /**
     * Display the consolidated admin settings page with tabs.
     */
    public function index(Request $request)
    {
        $tab = $request->get('tab', 'overview');
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        
        // Common data needed for all tabs
        $companies = \Cache::remember('companies_list', 3600, function() {
            return Company::select('id', 'clientname')->orderBy('clientname')->get();
        });
        $userLevels = UserLevel::all();
        $userGroups = UserGroup::all();
        $roles = $this->rolePermissionService->getAllRoles();
        // Load permissions with module and moduleCategory relationships
        $permissions = $this->rolePermissionService->getAllPermissions();
        // Ensure relationships are loaded for Inertia serialization
        $permissions->loadMissing(['module.moduleCategory']);
        $modules = $this->rolePermissionService->getAllModules();
        $moduleCategories = $this->rolePermissionService->getAllModuleCategories();

        // Tab-specific data
        $data = [
            'companies' => $companies,
            'userLevels' => $userLevels,
            'userGroups' => $userGroups,
            'roles' => $roles,
            'permissions' => $permissions,
            'modules' => $modules,
            'moduleCategories' => $moduleCategories,
            'activeTab' => $tab,
            'filters' => [
                'search' => $search,
                'per_page' => $perPage,
            ],
        ];

        // Load data based on active tab
        switch ($tab) {
            case 'overview':
            case 'access':
                $data = array_merge($data, $this->getAccessOverviewData($request));
                break;
            case 'users':
                $data = array_merge($data, $this->getUsersData($request));
                break;
            case 'roles':
                $data = array_merge($data, $this->getRolesData($request));
                break;
            case 'permissions':
                $data = array_merge($data, $this->getPermissionsData($request));
                break;
            case 'assignments':
                $data = array_merge($data, $this->getAssignmentsData($request));
                break;
        }

        return Inertia::render('Admin/Settings', $data);
    }

    /**
     * Get access overview data for the overview tab.
     */
    protected function getAccessOverviewData(Request $request)
    {
        // Get statistics
        $totalUsers = SysUser::count();
        $activeUsers = SysUser::where('status', 'available')->count();
        $inactiveUsers = SysUser::where('status', 'unavailable')->count();
        
        $totalRoles = Role::count();
        $activeRoles = Role::where('statid', 1)->count();
        $inactiveRoles = Role::where('statid', 0)->count();
        
        $totalPermissions = Permission::count();
        $activePermissions = Permission::where('statid', 1)->count();
        $inactivePermissions = Permission::where('statid', 0)->count();
        
        $usersWithRoles = DB::table('sys_userroletb')->distinct('userid')->count('userid');
        $usersWithoutRoles = $totalUsers - $usersWithRoles;
        
        // Recent activity (last 10 users, roles, permissions)
        $recentUsers = SysUser::with(['company', 'roles'])
            ->orderBy('datecreated', 'desc')
            ->limit(10)
            ->get();
        
        $recentRoles = Role::withCount('users')
            ->orderBy('datecreated', 'desc')
            ->limit(10)
            ->get();
        
        $recentPermissions = Permission::with('module')
            ->orderBy('datecreated', 'desc')
            ->limit(10)
            ->get();

        return [
            'overview' => [
                'users' => [
                    'total' => $totalUsers,
                    'active' => $activeUsers,
                    'inactive' => $inactiveUsers,
                    'with_roles' => $usersWithRoles,
                    'without_roles' => $usersWithoutRoles,
                ],
                'roles' => [
                    'total' => $totalRoles,
                    'active' => $activeRoles,
                    'inactive' => $inactiveRoles,
                ],
                'permissions' => [
                    'total' => $totalPermissions,
                    'active' => $activePermissions,
                    'inactive' => $inactivePermissions,
                ],
            ],
            'recentUsers' => $recentUsers,
            'recentRoles' => $recentRoles,
            'recentPermissions' => $recentPermissions,
        ];
    }

    /**
     * Get users data for the users tab.
     */
    protected function getUsersData(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $companyFilter = $request->get('company', 'all');
        $statusFilter = $request->get('status', 'all');

        $query = SysUser::with(['company', 'userLevel', 'userGroup', 'roles']);

        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('user_firstname', 'like', "%{$search}%")
                  ->orWhere('user_lastname', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('emailadd', 'like', "%{$search}%");
            });
        }

        if ($companyFilter !== 'all') {
            $query->where('companyid', $companyFilter);
        }

        if ($statusFilter !== 'all') {
            $query->where('status', $statusFilter);
        }

        $usersPaginated = $query->paginate($perPage);

        // Load password history for each user to check default password status
        $users = collect($usersPaginated->items())->map(function($user) {
            $latestPasswordHistory = UserPasswordHistory::where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->first();
            
            // Check if user is using default password (latest password is not used)
            $isDefaultPassword = false;
            if ($latestPasswordHistory && $latestPasswordHistory->is_used == 0) {
                // Verify the password matches
                if (Hash::check($latestPasswordHistory->password, $user->password)) {
                    $isDefaultPassword = true;
                }
            }
            
            $user->is_default_password = $isDefaultPassword;
            $user->latest_password_history = $latestPasswordHistory;
            return $user;
        });

        return [
            'users' => $users->toArray(),
            'usersPagination' => $usersPaginated,
            'filters' => [
                'search' => $search,
                'company' => $companyFilter,
                'status' => $statusFilter,
                'per_page' => $perPage,
            ],
        ];
    }

    /**
     * Get roles data for the roles tab.
     */
    protected function getRolesData(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $statusFilter = $request->get('status', 'all');

        $query = Role::with(['permissions.module.moduleCategory']);

        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('rolename', 'like', "%{$search}%")
                  ->orWhere('roledescription', 'like', "%{$search}%");
            });
        }

        if ($statusFilter !== 'all') {
            $statId = $statusFilter === 'active' ? 1 : 0;
            $query->where('statid', $statId);
        }

        $rolesPaginated = $query->paginate($perPage);

        // Get user counts for each role
        $userCounts = DB::table('sys_userroletb')
            ->select('roleid', DB::raw('COUNT(*) as user_count'))
            ->whereIn('roleid', $rolesPaginated->pluck('id'))
            ->groupBy('roleid')
            ->pluck('user_count', 'roleid');

        foreach ($rolesPaginated as $role) {
            $role->user_count = $userCounts->get($role->id, 0);
        }

        return [
            'roles' => $rolesPaginated->items(),
            'rolesPagination' => $rolesPaginated,
            'filters' => [
                'search' => $search,
                'status' => $statusFilter,
                'per_page' => $perPage,
            ],
        ];
    }

    /**
     * Get permissions data for the permissions tab.
     */
    protected function getPermissionsData(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $statusFilter = $request->get('status', 'all');
        $moduleFilter = $request->get('module', 'all');

        // Exclude permissions from excluded categories
        $excludedCategories = \App\Services\RolePermissionService::getExcludedCategories();
        $excludedCategoryIds = \App\Models\ModuleCategory::whereIn('modulecategory', $excludedCategories)->pluck('id')->toArray();

        $query = Permission::with(['module.moduleCategory', 'moduleCategory'])
            ->where(function($q) use ($excludedCategoryIds) {
                // Exclude permissions from excluded categories
                $q->whereHas('moduleCategory', function($subQ) use ($excludedCategoryIds) {
                    $subQ->whereNotIn('id', $excludedCategoryIds);
                })->orWhereNull('modulecategoryid')->where(function($subQ) use ($excludedCategoryIds) {
                    // Also exclude permissions from modules in excluded categories
                    $subQ->whereHas('module', function($moduleQ) use ($excludedCategoryIds) {
                        $moduleQ->whereNotIn('modulecategoryid', $excludedCategoryIds);
                    })->orWhereNull('moduleid');
                });
            });

        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('permissionname', 'like', "%{$search}%")
                  ->orWhere('permissiondescription', 'like', "%{$search}%")
                  ->orWhereHas('module', function($subQ) use ($search) {
                      $subQ->where('modulename', 'like', "%{$search}%");
                  })
                  ->orWhereHas('moduleCategory', function($subQ) use ($search) {
                      $subQ->where('modulecategory', 'like', "%{$search}%");
                  });
            });
        }

        if ($statusFilter !== 'all') {
            $statId = $statusFilter === 'active' ? 1 : 0;
            $query->where('statid', $statId);
        }

        if ($moduleFilter !== 'all') {
            $query->where('moduleid', $moduleFilter);
        }

        $permissionsPaginated = $query->paginate($perPage);

        return [
            'permissions' => $permissionsPaginated->items(),
            'permissionsPagination' => $permissionsPaginated,
            'filters' => [
                'search' => $search,
                'status' => $statusFilter,
                'module' => $moduleFilter,
                'per_page' => $perPage,
            ],
        ];
    }

    /**
     * Get assignments data for the assignments tab.
     */
    protected function getAssignmentsData(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $companyFilter = $request->get('company', 'all');
        $roleFilter = $request->get('role', 'all');

        $query = SysUser::with(['company', 'userLevel', 'userGroup', 'roles', 'moduleCategories']);

        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('user_firstname', 'like', "%{$search}%")
                  ->orWhere('user_lastname', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('emailadd', 'like', "%{$search}%");
            });
        }

        if ($companyFilter !== 'all') {
            $query->where('companyid', $companyFilter);
        }

        if ($roleFilter !== 'all') {
            $query->whereHas('roles', function($q) use ($roleFilter) {
                $q->where('sys_rolestb.id', $roleFilter);
            });
        }

        $usersPaginated = $query->paginate($perPage);

        return [
            'assignments' => $usersPaginated->items(),
            'assignmentsPagination' => $usersPaginated,
            'filters' => [
                'search' => $search,
                'company' => $companyFilter,
                'role' => $roleFilter,
                'per_page' => $perPage,
            ],
        ];
    }

    // ==================== USER METHODS ====================

    public function storeUser(Request $request)
    {
        $request->validate([
            'user_firstname' => 'required|string|max:50',
            'user_lastname' => 'required|string|max:50',
            'username' => 'required|string|max:50|unique:sys_usertb,username',
            'emailadd' => 'required|email|max:255|unique:sys_usertb,emailadd',
            'password' => 'required|string|min:8',
            'user_levelid' => 'required|integer|exists:sys_userleveltb,id',
            'user_groupid' => 'required|integer|exists:sys_usergrouptb,id',
            'companyid' => 'required|integer|exists:sys_clienttb,id',
            'status' => 'string|in:available,unavailable',
        ]);

        $user = SysUser::create([
            'user_firstname' => $request->user_firstname,
            'user_lastname' => $request->user_lastname,
            'username' => $request->username,
            'emailadd' => $request->emailadd,
            'password' => Hash::make($request->password),
            'user_levelid' => $request->user_levelid,
            'user_groupid' => $request->user_groupid,
            'companyid' => $request->companyid,
            'status' => $request->status ?? 'available',
            'datecreated' => now(),
            'createdbyid' => auth()->id(),
        ]);

        $user->clearPermissionCache();

        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', 'User created successfully.');
    }

    public function updateUser(Request $request, SysUser $user)
    {
        $request->validate([
            'user_firstname' => 'required|string|max:50',
            'user_lastname' => 'required|string|max:50',
            'username' => [
                'required',
                'string',
                'max:50',
                Rule::unique('sys_usertb', 'username')->ignore($user->id)
            ],
            'emailadd' => [
                'required',
                'email',
                'max:255',
                Rule::unique('sys_usertb', 'emailadd')->ignore($user->id)
            ],
            'password' => 'nullable|string|min:8',
            'user_levelid' => 'required|integer|exists:sys_userleveltb,id',
            'user_groupid' => 'required|integer|exists:sys_usergrouptb,id',
            'companyid' => 'required|integer|exists:sys_clienttb,id',
            'status' => 'string|in:available,unavailable',
        ]);

        $updateData = [
            'user_firstname' => $request->user_firstname,
            'user_lastname' => $request->user_lastname,
            'username' => $request->username,
            'emailadd' => $request->emailadd,
            'user_levelid' => $request->user_levelid,
            'user_groupid' => $request->user_groupid,
            'companyid' => $request->companyid,
            'status' => $request->status ?? $user->status,
        ];

        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        $user->update($updateData);

        $user->clearPermissionCache();

        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', 'User updated successfully.');
    }

    public function deleteUser(SysUser $user)
    {
        if ($user->id === auth()->id()) {
            return redirect()->route('admin-settings.index', ['tab' => 'users'])
                ->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', 'User deleted successfully.');
    }

    public function activateUser(SysUser $user)
    {
        $user->update(['status' => 'available']);
        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', 'User activated successfully.');
    }

    public function deactivateUser(SysUser $user)
    {
        $user->update(['status' => 'unavailable']);
        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', 'User deactivated successfully.');
    }

    public function resetUserPassword(SysUser $user)
    {
        // Generate a random password (12 characters)
        $newPassword = Str::random(12);
        
        // Mark previous password history as used (if exists and not used)
        UserPasswordHistory::where('user_id', $user->id)
            ->where('is_used', 0)
            ->update(['is_used' => 1]);
        
        $user->update([
            'password' => Hash::make($newPassword),
        ]);

        // Record password history (update if exists, create if not)
        UserPasswordHistory::updateOrCreate(
            [
                'user_id' => $user->id,
                'password' => $newPassword,
            ],
            [
                'is_used' => 0, // Not used yet
            ]
        );

        $user->clearPermissionCache();

        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', 'Password reset successfully.')
            ->with('newPassword', $newPassword);
    }

    public function bulkUserStatus(Request $request)
    {
        $request->validate([
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'integer|exists:sys_usertb,id',
            'action' => 'required|string|in:activate,deactivate',
        ]);

        $status = $request->action === 'activate' ? 'available' : 'unavailable';
        $count = SysUser::whereIn('id', $request->user_ids)->update(['status' => $status]);

        $message = $request->action === 'activate'
            ? "Successfully activated {$count} user(s)."
            : "Successfully deactivated {$count} user(s).";

        return redirect()->route('admin-settings.index', ['tab' => 'users'])
            ->with('success', $message);
    }

    // ==================== ROLE METHODS ====================

    public function storeRole(Request $request)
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

        $this->rolePermissionService->clearCaches('roles');

        return redirect()->route('admin-settings.index', ['tab' => 'roles'])
            ->with('success', 'Role created successfully.');
    }

    public function updateRole(Request $request, Role $role)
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

        $this->rolePermissionService->clearCaches('roles');

        return redirect()->route('admin-settings.index', ['tab' => 'roles'])
            ->with('success', 'Role updated successfully.');
    }

    public function deleteRole(Role $role)
    {
        if ($role->users()->count() > 0) {
            return redirect()->route('admin-settings.index', ['tab' => 'roles'])
                ->with('error', 'Cannot delete role that is assigned to users.');
        }

        $role->permissions()->detach();
        $role->delete();

        $this->rolePermissionService->clearCaches('roles');

        return redirect()->route('admin-settings.index', ['tab' => 'roles'])
            ->with('success', 'Role deleted successfully.');
    }

    public function activateRole(Role $role)
    {
        $role->update(['statid' => 1]);
        $this->rolePermissionService->clearCaches('roles');
        return redirect()->route('admin-settings.index', ['tab' => 'roles'])
            ->with('success', 'Role activated successfully.');
    }

    public function deactivateRole(Role $role)
    {
        $role->update(['statid' => 0]);
        $this->rolePermissionService->clearCaches('roles');
        return redirect()->route('admin-settings.index', ['tab' => 'roles'])
            ->with('success', 'Role deactivated successfully.');
    }

    // ==================== PERMISSION METHODS ====================

    public function storePermission(Request $request)
    {
        $request->validate([
            'permissionname' => 'required|string|max:100|unique:sys_permissiontb,permissionname',
            'permissiondescription' => 'nullable|string|max:255',
            'moduleid' => 'nullable|integer|exists:sys_moduletb,id',
            'modulecategoryid' => 'nullable|integer|exists:sys_modulecategorytb,id',
        ], [
            'moduleid.required_without' => 'Either Module or Category must be selected.',
            'modulecategoryid.required_without' => 'Either Module or Category must be selected.',
        ]);

        // Ensure at least one of moduleid or modulecategoryid is provided
        if (!$request->moduleid && !$request->modulecategoryid) {
            return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
                ->withErrors(['moduleid' => 'Either Module or Category must be selected.']);
        }

        // If moduleid is provided, ensure the module is active (statid = 1)
        if ($request->moduleid) {
            $module = \App\Models\Module::find($request->moduleid);
            if (!$module || $module->statid != 1) {
                return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
                    ->withErrors(['moduleid' => 'Cannot create permission for inactive module. Only active modules (statid = 1) can have permissions.']);
            }
        }

        Permission::create([
            'permissionname' => $request->permissionname,
            'permissiondescription' => $request->permissiondescription,
            'moduleid' => $request->moduleid,
            'modulecategoryid' => $request->modulecategoryid,
            'statid' => 1,
            'datecreated' => now(),
            'createdby_userid' => auth()->id(),
        ]);

        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', 'Permission created successfully.');
    }

    public function updatePermission(Request $request, Permission $permission)
    {
        $request->validate([
            'permissionname' => [
                'required',
                'string',
                'max:100',
                Rule::unique('sys_permissiontb', 'permissionname')->ignore($permission->id)
            ],
            'permissiondescription' => 'nullable|string|max:255',
            'moduleid' => 'nullable|integer|exists:sys_moduletb,id',
            'modulecategoryid' => 'nullable|integer|exists:sys_modulecategorytb,id',
        ]);

        // Ensure at least one of moduleid or modulecategoryid is provided
        if (!$request->moduleid && !$request->modulecategoryid) {
            return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
                ->withErrors(['moduleid' => 'Either Module or Category must be selected.']);
        }

        // If moduleid is provided, ensure the module is active (statid = 1)
        if ($request->moduleid) {
            $module = \App\Models\Module::find($request->moduleid);
            if (!$module || $module->statid != 1) {
                return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
                    ->withErrors(['moduleid' => 'Cannot update permission for inactive module. Only active modules (statid = 1) can have permissions.']);
            }
        }

        $permission->update([
            'permissionname' => $request->permissionname,
            'permissiondescription' => $request->permissiondescription,
            'moduleid' => $request->moduleid,
            'modulecategoryid' => $request->modulecategoryid,
        ]);

        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', 'Permission updated successfully.');
    }

    public function deletePermission(Permission $permission)
    {
        if ($permission->roles()->count() > 0) {
            return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
                ->with('error', 'Cannot delete permission that is assigned to roles.');
        }

        $permission->delete();

        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', 'Permission deleted successfully.');
    }

    public function activatePermission(Permission $permission)
    {
        $permission->update(['statid' => 1]);
        $this->rolePermissionService->clearCaches('permissions');
        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', 'Permission activated successfully.');
    }

    public function deactivatePermission(Permission $permission)
    {
        $permission->update(['statid' => 0]);
        $this->rolePermissionService->clearCaches('permissions');
        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', 'Permission deactivated successfully.');
    }

    public function bulkPermissionStatus(Request $request)
    {
        $request->validate([
            'permission_ids' => 'required|array|min:1',
            'permission_ids.*' => 'integer|exists:sys_permissiontb,id',
            'action' => 'required|string|in:activate,deactivate',
        ]);

        $statId = $request->action === 'activate' ? 1 : 0;
        $count = Permission::whereIn('id', $request->permission_ids)->update(['statid' => $statId]);

        $this->rolePermissionService->clearCaches('permissions');

        $message = $request->action === 'activate'
            ? "Successfully activated {$count} permission(s)."
            : "Successfully deactivated {$count} permission(s).";

        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', $message);
    }

    public function bulkDeletePermissions(Request $request)
    {
        $request->validate([
            'permission_ids' => 'required|array|min:1',
            'permission_ids.*' => 'integer|exists:sys_permissiontb,id',
        ]);

        $permissions = Permission::whereIn('id', $request->permission_ids)->get();
        
        // Check if any permission is assigned to roles
        $hasRoles = false;
        foreach ($permissions as $permission) {
            if ($permission->roles()->count() > 0) {
                $hasRoles = true;
                break;
            }
        }

        if ($hasRoles) {
            return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
                ->with('error', 'Cannot delete permissions that are assigned to roles.');
        }

        $count = Permission::whereIn('id', $request->permission_ids)->delete();

        $this->rolePermissionService->clearCaches('permissions');

        return redirect()->route('admin-settings.index', ['tab' => 'permissions'])
            ->with('success', "Successfully deleted {$count} permission(s).");
    }

    // ==================== ASSIGNMENT METHODS ====================

    public function storeAssignment(Request $request)
    {
        $request->validate([
            'userids' => 'required|array|min:1',
            'userids.*' => 'integer|exists:sys_usertb,id',
            'roles' => 'required|array|min:1',
            'roles.*' => 'exists:sys_rolestb,id',
        ]);

        $users = SysUser::whereIn('id', $request->userids)->get();
        $assignedCount = 0;
        
        $roleData = [];
        foreach ($request->roles as $roleId) {
            $roleData[$roleId] = [
                'datecreated' => now(),
                'createdby_userid' => auth()->id()
            ];
        }

        foreach ($users as $user) {
            $user->roles()->sync($roleData);
            $user->clearPermissionCache();
            $assignedCount++;
        }

        $this->rolePermissionService->clearCaches('users');

        $message = $assignedCount === 1 
            ? 'Roles assigned successfully to 1 user.'
            : "Roles assigned successfully to {$assignedCount} users.";

        return redirect()->route('admin-settings.index', ['tab' => 'assignments'])
            ->with('success', $message);
    }

    public function updateAssignment(Request $request, SysUser $user)
    {
        $request->validate([
            'roles' => 'required|array|min:1',
            'roles.*' => 'exists:sys_rolestb,id',
        ]);

        $roleData = [];
        foreach ($request->roles as $roleId) {
            $roleData[$roleId] = [
                'datecreated' => now(),
                'createdby_userid' => auth()->id()
            ];
        }
        $user->roles()->sync($roleData);

        $this->rolePermissionService->clearCaches('users');
        $user->clearPermissionCache();

        return redirect()->route('admin-settings.index', ['tab' => 'assignments'])
            ->with('success', 'User roles updated successfully.');
    }

    public function deleteAssignment(SysUser $user)
    {
        $user->roles()->detach();

        $this->rolePermissionService->clearCaches('users');
        $user->clearPermissionCache();

        return redirect()->route('admin-settings.index', ['tab' => 'assignments'])
            ->with('success', 'All roles removed from user successfully.');
    }

    /**
     * Get password history for a user.
     */
    public function getUserPasswordHistory(Request $request, SysUser $user)
    {
        // Verify password
        $providedPassword = $request->input('password');
        $requiredPassword = 'ez111';
        
        if ($providedPassword !== $requiredPassword) {
            return response()->json([
                'error' => 'Invalid password',
                'message' => 'The password you entered is incorrect.',
            ], 403);
        }
        
        $passwordHistory = UserPasswordHistory::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(3)
            ->get();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'full_name' => $user->full_name,
            ],
            'password_history' => $passwordHistory,
        ]);
    }
}

