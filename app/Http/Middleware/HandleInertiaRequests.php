<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Illuminate\Support\Facades\Auth;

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
        // Explicitly fetch users from their respective guards so we don't
        // accidentally call role/permission methods on CustomerAccount.
        $webUser = Auth::guard('web')->user();
        $customer = Auth::guard('customer')->user();
        
        return [
            ...parent::share($request),
            'auth' => [
                // Backoffice / web user
                'user' => $webUser ? $this->getUserData($webUser) : null,
                // Customer portal user
                'customer' => $customer ? [
                    'id' => $customer->id,
                    'customer_name' => $customer->customer_name,
                    'email' => $customer->email,
                    'username' => $customer->username,
                    'reference_number' => $customer->reference_number,
                    'status_id' => $customer->status_id,
                    'company_id' => $customer->company_id,
                    'bp_code' => $customer->bp_code,
                ] : null,
            ],
            'flash' => [
                'message' => fn () => $request->session()->get('message'),
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'errors' => fn () => $request->session()->get('errors'),
                'newPassword' => fn () => $request->session()->pull('newPassword'),
                'email_results' => fn () => $request->session()->get('email_results'),
            ],
            'clear_sidebar_cache' => fn () => $request->session()->pull('clear_sidebar_cache', false),
            'permissions_updated' => fn () => $request->session()->pull('permissions_updated', false),
            'url' => $request->url(),
        ];
    }

    /**
     * Get optimized user data with cached roles and permissions.
     * This prevents N+1 queries on every page load.
     */
    protected function getUserData($webUser): array
    {
        // Cache key for user roles and permissions (reduced TTL for faster updates)
        $cacheKey = "inertia_user_data_{$webUser->id}";
        
        return \Cache::remember($cacheKey, 60, function () use ($webUser) {
            // Eager load roles to prevent N+1 queries
            $webUser->loadMissing('roles');
            
            // Get permissions (already cached in getPermissions method)
            $permissions = $webUser->getPermissions();
            
            return [
                'id' => $webUser->id,
                'name' => $webUser->display_name,
                'email' => $webUser->email,
                'username' => $webUser->username,
                'user_firstname' => $webUser->user_firstname,
                'user_lastname' => $webUser->user_lastname,
                'full_name' => $webUser->full_name,
                'display_name' => $webUser->display_name,
                'emailadd' => $webUser->emailadd,
                'photo' => $webUser->photo,
                'status' => $webUser->status,
                'user_status' => $webUser->user_status,
                'user_levelid' => $webUser->user_levelid,
                'user_groupid' => $webUser->user_groupid,
                'companyid' => $webUser->companyid,
                'roles' => $webUser->roles->map(function($role) {
                    return [
                        'id' => $role->id,
                        'name' => $role->rolename,
                        'rolename' => $role->rolename,
                    ];
                })->values(),
                'permissions' => $permissions->map(function($permission) {
                    return [
                        'id' => $permission->id,
                        'permissionname' => $permission->permissionname,
                        'permissiondescription' => $permission->permissiondescription,
                    ];
                })->values(),
            ];
        });
    }

    /**
     * Inertia asset versioning tied to the user's permission state.
     * When permissions change, Inertia will automatically re-resolve
     * shared props on the next navigation without a full reload.
     */
    public function version(Request $request): ?string
    {
        $webUser = Auth::guard('web')->user();
        $customer = Auth::guard('customer')->user();

        if (!$webUser && !$customer) {
            return parent::version($request);
        }

        $versionString = '';

        if ($webUser) {
            $names = $webUser->getPermissions()->pluck('permissionname')->toArray();
            sort($names);
            $versionString .= 'user:' . implode('|', $names);
        }

        if ($customer) {
            // Customer accounts don't have complex permissions; include id so
            // their auth state still affects cache-busting.
            $versionString .= '|customer:' . $customer->id;
        }

        return md5($versionString);
    }
}
