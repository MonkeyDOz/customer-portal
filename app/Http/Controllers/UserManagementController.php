<?php

namespace App\Http\Controllers;

use App\Models\SysUser;
use App\Models\Company;
use App\Models\UserLevel;
use App\Models\UserGroup;
use App\Models\Role;
use App\Services\RolePermissionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }
    /**
     * Display the user management page.
     */
    public function index()
    {
        $users = SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])->get();
        $companies = Company::select('id', 'clientname')->orderBy('clientname')->get();
        $userLevels = UserLevel::all();
        $userGroups = UserGroup::all();
        $roles = $this->rolePermissionService->getAllRoles();

        // Debug: Log the data being sent
        \Log::info('Companies data:', $companies->toArray());
        \Log::info('User levels data:', $userLevels->toArray());
        \Log::info('User groups data:', $userGroups->toArray());
        \Log::info('Roles data:', $roles->toArray());
        \Log::info('Users with company data:', $users->map(function($user) {
            return [
                'id' => $user->id,
                'companyid' => $user->companyid,
                'company' => $user->company,
                'user_levelid' => $user->user_levelid,
                'user_level' => $user->userLevel,
                'user_groupid' => $user->user_groupid,
                'user_group' => $user->userGroup,
                'roles' => $user->roles
            ];
        })->toArray());

        return inertia('UserManagement/Index', [
            'users' => $users,
            'companies' => $companies,
            'userLevels' => $userLevels,
            'userGroups' => $userGroups,
            'roles' => $roles,
        ]);
    }

    /**
     * Show the form for creating a new user as a page.
     */
    public function create()
    {
        $companies = Company::select('id', 'clientname')->orderBy('clientname')->get();
        $userLevels = UserLevel::all();
        $userGroups = UserGroup::all();

        return inertia('UserManagement/Create', [
            'companies' => $companies,
            'userLevels' => $userLevels,
            'userGroups' => $userGroups,
        ]);
    }

    /**
     * Show the form for editing the specified user as a page.
     */
    public function edit(SysUser $user)
    {
        $user->load(['company', 'userLevel', 'userGroup', 'roles']);
        $companies = Company::select('id', 'clientname')->orderBy('clientname')->get();
        $userLevels = UserLevel::all();
        $userGroups = UserGroup::all();

        return inertia('UserManagement/Edit', [
            'user' => $user,
            'companies' => $companies,
            'userLevels' => $userLevels,
            'userGroups' => $userGroups,
        ]);
    }

    /**
     * Display the specified user in a read-only view.
     */
    public function show(SysUser $user)
    {
        $user->load(['company', 'userLevel', 'userGroup', 'roles']);

        return inertia('UserManagement/Show', [
            'user' => $user,
        ]);
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request)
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

        SysUser::create([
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

        return redirect()->route('user-management.index')
            ->with('success', 'User created successfully.');
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, SysUser $user)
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

        // Only update password if provided
        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        $user->update($updateData);

        return redirect()->route('user-management.index')
            ->with('success', 'User updated successfully.');
    }

    /**
     * Activate the specified user.
     */
    public function activate(SysUser $user)
    {
        $user->update(['status' => 'available']);

        return redirect()->route('user-management.index')
            ->with('success', 'User activated successfully.');
    }

    /**
     * Deactivate the specified user.
     */
    public function deactivate(SysUser $user)
    {
        $user->update(['status' => 'unavailable']);

        return redirect()->route('user-management.index')
            ->with('success', 'User deactivated successfully.');
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(SysUser $user)
    {
        // Prevent deletion of the current user
        if ($user->id === auth()->id()) {
            return redirect()->route('user-management.index')
                ->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()->route('user-management.index')
            ->with('success', 'User deleted successfully.');
    }
}
