<?php

namespace App\Services;

use App\Models\Role;
use App\Models\Permission;
use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\SysUser;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class RolePermissionService
{
    /**
     * Cache duration in seconds
     */
    const CACHE_DURATION = 3600; // 1 hour
    const SHORT_CACHE_DURATION = 300; // 5 minutes

    /**
     * Get list of excluded categories that should never be shown
     */
    public static function getExcludedCategories(): array
    {
        return [
            'Helpdesk',
            'Client Settings',
            'Service Manager',
            'Admin Panel',
            'Inventory',
            'Disbursement',
        ];
    }

    /**
     * Get all roles with optimized loading
     */
    public function getAllRoles($withPermissions = false, $withUserCount = false)
    {
        $cacheKey = 'roles_' . ($withPermissions ? 'with_perms_' : '') . ($withUserCount ? 'with_users_' : '');
        
        return Cache::remember($cacheKey, self::CACHE_DURATION, function () use ($withPermissions, $withUserCount) {
            $query = Role::query();
            
            if ($withPermissions) {
                $query->with(['permissions.module.moduleCategory']);
            }
            
            $roles = $query->get();
            
            if ($withUserCount) {
                // Get user counts in a single query
                $userCounts = DB::table('sys_userroletb')
                    ->select('roleid', DB::raw('COUNT(*) as user_count'))
                    ->groupBy('roleid')
                    ->pluck('user_count', 'roleid');
                
                foreach ($roles as $role) {
                    $role->user_count = $userCounts->get($role->id, 0);
                }
            }
            
            return $roles;
        });
    }

    /**
     * Get all permissions with optimized loading
     */
    public function getAllPermissions($excludeModuleIds = [], $excludeCategoryIds = [])
    {
        $cacheKey = 'permissions_' . md5(implode(',', $excludeModuleIds) . '_' . implode(',', $excludeCategoryIds));
        
        return Cache::remember($cacheKey, self::CACHE_DURATION, function () use ($excludeModuleIds, $excludeCategoryIds) {
            $excludedCategories = self::getExcludedCategories();
            $excludedCategoryIds = ModuleCategory::whereIn('modulecategory', $excludedCategories)->pluck('id')->toArray();
            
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
            
            if (!empty($excludeModuleIds)) {
                $query->where(function($q) use ($excludeModuleIds) {
                    $q->whereNotIn('moduleid', $excludeModuleIds)
                      ->orWhereNull('moduleid');
                });
            }
            
            if (!empty($excludeCategoryIds)) {
                $query->where(function($q) use ($excludeCategoryIds) {
                    $q->whereHas('module', function($subQ) use ($excludeCategoryIds) {
                        $subQ->whereNotIn('modulecategoryid', $excludeCategoryIds);
                    })->orWhere(function($subQ) use ($excludeCategoryIds) {
                        $subQ->whereNotIn('modulecategoryid', $excludeCategoryIds)
                             ->whereNull('moduleid');
                    });
                });
            }
            
            return $query->get();
        });
    }

    /**
     * Get all modules with optimized loading
     */
    public function getAllModules($excludeModuleIds = [], $excludeCategoryIds = [])
    {
        $cacheKey = 'modules_' . md5(implode(',', $excludeModuleIds) . '_' . implode(',', $excludeCategoryIds));
        
        return Cache::remember($cacheKey, self::CACHE_DURATION, function () use ($excludeModuleIds, $excludeCategoryIds) {
            $query = Module::with('moduleCategory')
                ->where('statid', 1);
                
            if (!empty($excludeModuleIds)) {
                $query->whereNotIn('id', $excludeModuleIds);
            }
            
            if (!empty($excludeCategoryIds)) {
                $query->whereNotIn('modulecategoryid', $excludeCategoryIds);
            }
            
            return $query->orderBy('moduleorderno')->get();
        });
    }

    /**
     * Get all module categories
     */
    public function getAllModuleCategories($excludeIds = [])
    {
        $cacheKey = 'module_categories_' . md5(implode(',', $excludeIds));
        
        return Cache::remember($cacheKey, self::CACHE_DURATION, function () use ($excludeIds) {
            $excludedCategories = self::getExcludedCategories();
            $query = ModuleCategory::whereNotIn('modulecategory', $excludedCategories);
            
            if (!empty($excludeIds)) {
                $query->whereNotIn('id', $excludeIds);
            }
            
            return $query->get();
        });
    }

    /**
     * Get users with pagination and optimized loading
     */
    public function getUsersPaginated($perPage = 15, $withRelations = ['company', 'userLevel', 'userGroup', 'roles'])
    {
        return SysUser::with($withRelations)
            ->paginate($perPage);
    }

    /**
     * Get users by company with optimized loading
     */
    public function getUsersByCompany($companyId, $withRelations = ['company', 'userLevel', 'userGroup', 'roles'])
    {
        $cacheKey = "users_by_company_{$companyId}";
        
        return Cache::remember($cacheKey, self::SHORT_CACHE_DURATION, function () use ($companyId, $withRelations) {
            return SysUser::with($withRelations)
                ->where('companyid', $companyId)
                ->get();
        });
    }

    /**
     * Get user's roles and permissions efficiently
     */
    public function getUserRolesAndPermissions($userId)
    {
        $cacheKey = "user_roles_permissions_{$userId}";
        
        return Cache::remember($cacheKey, self::SHORT_CACHE_DURATION, function () use ($userId) {
            $user = SysUser::with(['roles.permissions.module.moduleCategory', 'company', 'userLevel', 'userGroup'])
                ->find($userId);
            
            if (!$user) {
                return null;
            }
            
            return [
                'user' => $user,
                'currentRoles' => $user->roles,
                'availableRoles' => $this->getAllRoles(),
                'permissions' => $user->getPermissions()
            ];
        });
    }

    /**
     * Get role with users efficiently
     */
    public function getRoleWithUsers($roleId)
    {
        $cacheKey = "role_with_users_{$roleId}";
        
        return Cache::remember($cacheKey, self::SHORT_CACHE_DURATION, function () use ($roleId) {
            $role = Role::with(['permissions.module.moduleCategory'])->find($roleId);
            
            if (!$role) {
                return null;
            }
            
            // Get users with minimal data
            $users = DB::table('sys_userroletb')
                ->join('sys_usertb', 'sys_userroletb.userid', '=', 'sys_usertb.id')
                ->join('sys_clienttb', 'sys_usertb.companyid', '=', 'sys_clienttb.id')
                ->where('sys_userroletb.roleid', $roleId)
                ->select(
                    'sys_usertb.id',
                    'sys_usertb.firstname',
                    'sys_usertb.lastname',
                    'sys_usertb.email',
                    'sys_clienttb.clientname as company_name'
                )
                ->get();
            
            $role->users = $users;
            
            return $role;
        });
    }

    /**
     * Get permission with roles efficiently
     */
    public function getPermissionWithRoles($permissionId)
    {
        $cacheKey = "permission_with_roles_{$permissionId}";
        
        return Cache::remember($cacheKey, self::SHORT_CACHE_DURATION, function () use ($permissionId) {
            $permission = Permission::with(['module.moduleCategory', 'roles'])->find($permissionId);
            
            if (!$permission) {
                return null;
            }
            
            // Get user counts for each role
            $userCounts = DB::table('sys_userroletb')
                ->select('roleid', DB::raw('COUNT(*) as user_count'))
                ->whereIn('roleid', $permission->roles->pluck('id'))
                ->groupBy('roleid')
                ->pluck('user_count', 'roleid');
            
            foreach ($permission->roles as $role) {
                $role->user_count = $userCounts->get($role->id, 0);
            }
            
            return $permission;
        });
    }

    /**
     * Clear relevant caches when data changes
     */
    public function clearCaches($type = 'all')
    {
        $patterns = [
            'all' => ['roles_*', 'permissions_*', 'modules_*', 'module_categories_*', 'users_by_company_*', 'user_roles_permissions_*', 'role_with_users_*', 'permission_with_roles_*'],
            'roles' => ['roles_*', 'user_roles_permissions_*', 'role_with_users_*'],
            'permissions' => ['permissions_*', 'user_roles_permissions_*', 'permission_with_roles_*'],
            'modules' => ['modules_*', 'permissions_*'],
            'users' => ['users_by_company_*', 'user_roles_permissions_*']
        ];
        
        $patternsToClear = $patterns[$type] ?? $patterns['all'];
        
        foreach ($patternsToClear as $pattern) {
            Cache::forget($pattern);
        }
    }

    /**
     * Get menu modules with caching
     */
    public function getMenuModules()
    {
        return Cache::remember('menu_modules', 600, function() {
            // Get active module categories, excluding the excluded ones
            $excludedCategories = self::getExcludedCategories();
            $activeCategoryIds = ModuleCategory::where('statid', 1)
                ->whereNotIn('modulecategory', $excludedCategories)
                ->pluck('id')
                ->toArray();
            
            // Only return modules from active categories (excluding excluded ones)
            return Module::with('moduleCategory')
                ->where('statid', 1)
                ->whereIn('modulecategoryid', $activeCategoryIds)
                ->orderBy('moduleorderno')
                ->get();
        });
    }
}
