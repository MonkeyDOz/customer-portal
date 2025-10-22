<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    // (version override moved below to incorporate permission signature)

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->display_name,
                    'email' => $request->user()->email,
                    'username' => $request->user()->username,
                    'user_firstname' => $request->user()->user_firstname,
                    'user_lastname' => $request->user()->user_lastname,
                    'full_name' => $request->user()->full_name,
                    'display_name' => $request->user()->display_name,
                    'emailadd' => $request->user()->emailadd,
                    'photo' => $request->user()->photo,
                    'status' => $request->user()->status,
                    'user_status' => $request->user()->user_status,
                    'user_levelid' => $request->user()->user_levelid,
                    'user_groupid' => $request->user()->user_groupid,
                    'companyid' => $request->user()->companyid,
                       'roles' => $request->user()->roles()->select('sys_rolestb.id', 'sys_rolestb.rolename')->get()->map(function($role) {
                           return [
                               'id' => $role->id,
                               'name' => $role->rolename,
                               'rolename' => $role->rolename,
                           ];
                       }),
                       'permissions' => $request->user()->getPermissions()->map(function($permission) {
                           return [
                               'id' => $permission->id,
                               'permissionname' => $permission->permissionname,
                               'permissiondescription' => $permission->permissiondescription,
                           ];
                       }),
                ] : null,
            ],
            'flash' => [
                'message' => fn () => $request->session()->get('message'),
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'clear_sidebar_cache' => fn () => $request->session()->pull('clear_sidebar_cache', false),
            'url' => $request->url(),
        ];
    }

    /**
     * Inertia asset versioning tied to the user's permission state.
     * When permissions change, Inertia will automatically re-resolve
     * shared props on the next navigation without a full reload.
     */
    public function version(Request $request): ?string
    {
        $user = $request->user();
        if (!$user) {
            return parent::version($request);
        }

        $names = $user->getPermissions()->pluck('permissionname')->toArray();
        sort($names);
        return md5(implode('|', $names));
    }
}
