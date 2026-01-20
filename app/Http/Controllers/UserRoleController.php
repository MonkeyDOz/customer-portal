<?php

namespace App\Http\Controllers;

use App\Models\SysUser;
use App\Models\Role;
use App\Models\Company;
use App\Services\RolePermissionService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserRoleController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }

    /**
     * Display the user role assignment page.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $search = $request->get('search', '');
        $companyFilter = $request->get('company', 'all');
        $roleFilter = $request->get('role', 'all');
        
        // Build query with filters
        $query = SysUser::with(['company', 'userLevel', 'userGroup', 'roles']);
        
        // Apply search filter
        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->where('user_firstname', 'like', "%{$search}%")
                  ->orWhere('user_lastname', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('emailadd', 'like', "%{$search}%");
            });
        }
        
        // Apply company filter
        if ($companyFilter !== 'all') {
            $query->where('companyid', $companyFilter);
        }
        
        // Apply role filter
        if ($roleFilter !== 'all') {
            $query->whereHas('roles', function($q) use ($roleFilter) {
                $q->where('id', $roleFilter);
            });
        }
        
        // Get paginated results
        $usersPaginated = $query->paginate($perPage);
        $roles = $this->rolePermissionService->getAllRoles();
        
        // Cache companies as they don't change often
        $companies = \Cache::remember('companies_list', 3600, function() {
            return Company::select('id', 'clientname')->orderBy('clientname')->get();
        });

        return inertia('UserRoleManagement/Index', [
            'users' => $usersPaginated->items(), // Extract the actual user data array
            'usersPagination' => $usersPaginated, // Include pagination info for future use
            'roles' => $roles,
            'companies' => $companies,
            'filters' => [
                'search' => $search,
                'company' => $companyFilter,
                'role' => $roleFilter,
                'per_page' => $perPage
            ]
        ]);
    }

    /**
     * Show the form for assigning roles to a user.
     */
    public function create()
    {
        // Get all users for dropdown selection
        $users = SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])
            ->orderBy('user_firstname')
            ->orderBy('user_lastname')
            ->get();
            
        $roles = $this->rolePermissionService->getAllRoles();
        
        // Cache companies as they don't change often
        $companies = \Cache::remember('companies_list', 3600, function() {
            return Company::select('id', 'clientname')->orderBy('clientname')->get();
        });

        return inertia('UserRoleManagement/Assign', [
            'users' => $users,
            'roles' => $roles,
            'companies' => $companies,
        ]);
    }

    /**
     * Assign roles to multiple users.
     */
    public function store(Request $request)
    {
        $request->validate([
            'userids' => 'required|array|min:1',
            'userids.*' => 'integer|exists:sys_usertb,id',
            'roles' => 'required|array|min:1',
            'roles.*' => 'exists:sys_rolestb,id',
        ]);

        $users = SysUser::whereIn('id', $request->userids)->get();
        $assignedCount = 0;
        
        // Prepare role data with timestamps
        $roleData = [];
        foreach ($request->roles as $roleId) {
            $roleData[$roleId] = [
                'datecreated' => now(),
                'createdby_userid' => auth()->id()
            ];
        }

        $affectedUserIds = [];
        // Assign roles to each user
        foreach ($users as $user) {
            $user->roles()->sync($roleData);
            $user->clearPermissionCache();
            $affectedUserIds[] = $user->id;
            $assignedCount++;
        }

        // Clear caches for affected users only (more efficient and immediate)
        $this->rolePermissionService->clearCaches('users', $affectedUserIds);
        
        // Trigger frontend refresh for affected users
        foreach ($affectedUserIds as $userId) {
            \Cache::put("permission_updated_{$userId}", now()->timestamp, 60);
        }

        $message = $assignedCount === 1 
            ? 'Roles assigned successfully to 1 user.'
            : "Roles assigned successfully to {$assignedCount} users.";

        // Check if this is an AJAX request or if redirect is specified
        if ($request->ajax() || $request->has('redirect_to')) {
            $redirectTo = $request->get('redirect_to', 'user-role.index');
            return redirect()->route($redirectTo)
                ->with('success', $message);
        }

        return redirect()->route('user-role.index')
            ->with('success', $message);
    }

    /**
     * Show the form for editing user role assignments.
     */
    public function edit(SysUser $user)
    {
        $user->load(['company', 'userLevel', 'userGroup', 'roles']);
        $roles = $this->rolePermissionService->getAllRoles();
        
        // Cache companies as they don't change often
        $companies = \Cache::remember('companies_list', 3600, function() {
            return Company::select('id', 'clientname')->orderBy('clientname')->get();
        });

        return inertia('UserRoleManagement/Edit', [
            'user' => $user,
            'roles' => $roles,
            'companies' => $companies,
        ]);
    }

    /**
     * Update user role assignments.
     */
    public function update(Request $request, SysUser $user)
    {
        $request->validate([
            'roles' => 'required|array|min:1',
            'roles.*' => 'exists:sys_rolestb,id',
        ]);

        // Sync roles for the user
        $roleData = [];
        foreach ($request->roles as $roleId) {
            $roleData[$roleId] = [
                'datecreated' => now(),
                'createdby_userid' => auth()->id()
            ];
        }
        $user->roles()->sync($roleData);

        // Clear caches immediately for this specific user
        $user->clearPermissionCache();
        $this->rolePermissionService->clearUserCaches([$user->id]);
        
        // Trigger frontend refresh
        \Cache::put("permission_updated_{$user->id}", now()->timestamp, 60);

        return redirect()->route('user-role.index')
            ->with('success', 'User roles updated successfully.')
            ->with('permissions_updated', true);
    }

    /**
     * Remove all roles from a user.
     */
    public function destroy(SysUser $user)
    {
        $user->roles()->detach();

        // Clear caches immediately for this specific user
        $user->clearPermissionCache();
        $this->rolePermissionService->clearUserCaches([$user->id]);
        
        // Trigger frontend refresh
        \Cache::put("permission_updated_{$user->id}", now()->timestamp, 60);

        return redirect()->route('user-role.index')
            ->with('success', 'All roles removed from user successfully.')
            ->with('permissions_updated', true);
    }

    /**
     * Get users by company for role assignment.
     */
    public function getUsersByCompany($companyId)
    {
        $users = $this->rolePermissionService->getUsersByCompany($companyId);

        return response()->json($users);
    }

    /**
     * Get user's current roles and available roles.
     */
    public function getUserRoles(SysUser $user)
    {
        $data = $this->rolePermissionService->getUserRolesAndPermissions($user->id);

        return response()->json($data);
    }
}
