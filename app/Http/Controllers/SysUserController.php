<?php

namespace App\Http\Controllers;

use App\Models\SysUser;
use Illuminate\Http\Request;

class SysUserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $users = SysUser::paginate(15);
        return response()->json($users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_firstname' => 'required|string|max:50',
            'user_lastname' => 'required|string|max:50',
            'username' => 'required|string|max:50|unique:sys_usertb,username',
            'password' => 'required|string|min:6',
            'emailadd' => 'required|email|max:255|unique:sys_usertb,emailadd',
            'companyid' => 'required|integer',
            'user_statusid' => 'nullable|integer',
            'user_levelid' => 'nullable|integer',
            'user_groupid' => 'nullable|integer',
            'createdbyid' => 'nullable|integer',
        ]);

        $user = SysUser::create($validated);
        return response()->json($user, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(SysUser $sysUser)
    {
        return response()->json($sysUser);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, SysUser $sysUser)
    {
        $validated = $request->validate([
            'user_firstname' => 'sometimes|string|max:50',
            'user_lastname' => 'sometimes|string|max:50',
            'username' => 'sometimes|string|max:50|unique:sys_usertb,username,' . $sysUser->id,
            'password' => 'sometimes|string|min:6',
            'emailadd' => 'sometimes|email|max:255|unique:sys_usertb,emailadd,' . $sysUser->id,
            'user_statusid' => 'nullable|integer',
            'user_levelid' => 'nullable|integer',
            'user_groupid' => 'nullable|integer',
            'status' => 'sometimes|string|max:20',
        ]);

        $sysUser->update($validated);
        return response()->json($sysUser);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(SysUser $sysUser)
    {
        $sysUser->delete();
        return response()->json(['message' => 'User deleted successfully']);
    }

    /**
     * Search users by name or email.
     */
    public function search(Request $request)
    {
        $query = $request->get('q');
        
        $users = SysUser::where('user_firstname', 'like', "%{$query}%")
            ->orWhere('user_lastname', 'like', "%{$query}%")
            ->orWhere('username', 'like', "%{$query}%")
            ->orWhere('emailadd', 'like', "%{$query}%")
            ->paginate(15);

        return response()->json($users);
    }

    /**
     * Get users by company.
     */
    public function byCompany($companyId)
    {
        $users = SysUser::where('companyid', $companyId)->paginate(15);
        return response()->json($users);
    }

    /**
     * Get users by status.
     */
    public function byStatus($status)
    {
        $users = SysUser::where('status', $status)->paginate(15);
        return response()->json($users);
    }
}
