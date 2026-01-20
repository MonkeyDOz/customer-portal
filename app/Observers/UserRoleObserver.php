<?php

namespace App\Observers;

use App\Models\SysUser;
use App\Services\RolePermissionService;

class UserRoleObserver
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }

    /**
     * Handle the SysUser "updated" event.
     * Clear caches when user is updated (in case roles were changed via direct DB update)
     */
    public function updated(SysUser $user)
    {
        // Only clear if roles relationship was touched
        if ($user->wasChanged() || $user->isDirty()) {
            $user->clearPermissionCache();
            $this->rolePermissionService->clearUserCaches([$user->id]);
        }
    }
}
