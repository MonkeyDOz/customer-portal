<?php

namespace App\Http\Controllers;

use App\Models\SysUser;
use App\Models\Role;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserRoleController extends Controller
{
    /**
     * Display the user role assignment page.
     */
    public function index()
    {
        $users = SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])->get();
        $roles = Role::all();
        $companies = Company::select('id', 'clientname')->orderBy('clientname')->get();

        return inertia('UserRoleManagement/Index', [
            'users' => $users,
            'roles' => $roles,
            'companies' => $companies,
        ]);
    }

    /**
     * Show the form for assigning roles to a user.
     */
    public function create()
    {
        $users = SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])->get();
        $roles = Role::all();
        $companies = Company::select('id', 'clientname')->orderBy('clientname')->get();

        return inertia('UserRoleManagement/Assign', [
            'users' => $users,
            'roles' => $roles,
            'companies' => $companies,
        ]);
    }

    /**
     * Assign roles to a user.
     */
    public function store(Request $request)
    {
        $request->validate([
            'userid' => 'required|integer|exists:sys_usertb,id',
            'roles' => 'required|array|min:1',
            'roles.*' => 'exists:sys_rolestb,id',
        ]);

        $user = SysUser::findOrFail($request->userid);
        
        // Sync roles for the user
        $roleData = [];
        foreach ($request->roles as $roleId) {
            $roleData[$roleId] = [
                'datecreated' => now(),
                'createdby_userid' => auth()->id()
            ];
        }
        $user->roles()->sync($roleData);

        return redirect()->route('user-role.index')
            ->with('success', 'Roles assigned successfully.');
    }

    /**
     * Show the form for editing user role assignments.
     */
    public function edit(SysUser $user)
    {
        $user->load(['company', 'userLevel', 'userGroup', 'roles']);
        $roles = Role::all();
        $companies = Company::select('id', 'clientname')->orderBy('clientname')->get();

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

        return redirect()->route('user-role.index')
            ->with('success', 'User roles updated successfully.');
    }

    /**
     * Remove all roles from a user.
     */
    public function destroy(SysUser $user)
    {
        $user->roles()->detach();

        return redirect()->route('user-role.index')
            ->with('success', 'All roles removed from user successfully.');
    }

    /**
     * Get users by company for role assignment.
     */
    public function getUsersByCompany($companyId)
    {
        $users = SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])
            ->where('companyid', $companyId)
            ->get();

        return response()->json($users);
    }

    /**
     * Get user's current roles and available roles.
     */
    public function getUserRoles(SysUser $user)
    {
        $user->load(['roles', 'company', 'userLevel', 'userGroup']);
        $allRoles = Role::all();

        return response()->json([
            'user' => $user,
            'currentRoles' => $user->roles,
            'availableRoles' => $allRoles,
        ]);
    }
}
