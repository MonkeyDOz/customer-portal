<?php

namespace App\Http\Controllers;

use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\Permission;
use App\Services\RolePermissionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MenuController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }

    /**
     * Get menu items based on user permissions
     */
    public function getUserMenu(Request $request)
    {
        $user = $request->user();
        $userId = $user->id;
        
        // Always include Role Management and User Roles
        // No static items; everything comes from modules + permissions
        $staticMenuItems = [];

        // Clear user permission cache to ensure fresh data after migrations/seeders
        $user->clearPermissionCache();

        // Get user's permissions fresh each request to avoid stale caches after role changes
        $userPermissions = $user->getPermissions()->pluck('permissionname')->toArray();

        // Stable signature to key menu cache by current permissions state
        $sortedNames = $userPermissions;
        sort($sortedNames);
        $permissionSignature = md5(implode('|', $sortedNames));
        $cacheKey = "user_menu_{$userId}_{$permissionSignature}";
        
        // Clear cache to ensure fresh data after migrations/seeders
        cache()->forget($cacheKey);
        cache()->forget('menu_modules');
        
        // Get modules using optimized service
        $modules = $this->rolePermissionService->getMenuModules();
        
        \Log::info('Menu Controller - Modules found: ' . $modules->count());
        \Log::info('Menu Controller - User: ' . $user->username . ', Has Administrator role: ' . ($user->hasRole('Administrator') ? 'YES' : 'NO'));

        $dynamicMenuItems = [];

        foreach ($modules as $module) {
            // Check if user has view permission for this module (supports slug/variants via hasPermission)
            $viewPermission = $module->modulename . ' - View';
            
            $hasPermission = $user->hasPermission($viewPermission);
            $hasRole = $user->hasRole('Administrator');
            
            \Log::info("Menu Controller - Module: {$module->modulename}, Permission: {$viewPermission}, Has Permission: " . ($hasPermission ? 'YES' : 'NO') . ", Has Role: " . ($hasRole ? 'YES' : 'NO'));
            
            if ($hasPermission || $hasRole) {
                // Normalize path to absolute
                $path = $module->modulepath ?? '/';
                if ($path && str_starts_with($path, '/') === false) {
                    $path = '/'.$path;
                }

                $menuItem = [
                    'name' => $module->modulename,
                    'href' => $path,
                    'icon' => $this->getModuleIcon($module->modulename),
                    'permission' => $viewPermission,
                    'always_visible' => false,
                    'category' => $module->moduleCategory->modulecategory ?? 'General'
                ];
                
                $dynamicMenuItems[] = $menuItem;
                \Log::info("Menu Controller - Added menu item: {$menuItem['name']} -> {$menuItem['href']} (Category: {$menuItem['category']})");
            }
        }

        // Group by category
        $groupedMenuItems = [];
        foreach ($dynamicMenuItems as $item) {
            $category = $item['category'];
            if (!isset($groupedMenuItems[$category])) {
                $groupedMenuItems[$category] = [];
            }
            $groupedMenuItems[$category][] = $item;
        }

        $menuData = [
            'static_items' => $staticMenuItems,
            'dynamic_items' => $groupedMenuItems,
            'user_permissions' => $userPermissions
        ];
        
        \Log::info('Menu Controller - Final menu data: ' . json_encode([
            'static_items_count' => count($menuData['static_items']),
            'dynamic_items_count' => count($menuData['dynamic_items']),
            'categories' => array_keys($menuData['dynamic_items'])
        ]));
        
        // Cache the menu data tied to this permission signature for 5 minutes
        cache()->put($cacheKey, $menuData, 300);
        
        return response()->json($menuData);
    }

    /**
     * Get appropriate icon for module
     */
    private function getModuleIcon($moduleName)
    {
        $iconMap = [
            'Dashboard' => 'LayoutDashboard',
            'Customers' => 'Users',
            'Disbursements' => 'Receipt',
            'User Management' => 'Users',
            'Settings' => 'Settings',
            'Reports' => 'FileText',
            'Analytics' => 'TrendingUp',
            'Finance' => 'DollarSign',
            'Inventory' => 'Package',
            'Orders' => 'ShoppingCart',
            'Products' => 'Box',
            'Sales' => 'TrendingUp',
            'Marketing' => 'Megaphone',
            'Support' => 'HelpCircle',
            'Helpdesk' => 'Headphones',
        ];

        return $iconMap[$moduleName] ?? 'Circle';
    }
}
