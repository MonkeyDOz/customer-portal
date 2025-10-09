<?php

namespace App\Http\Controllers;

use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\Permission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MenuController extends Controller
{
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

        // Get user's permissions fresh each request to avoid stale caches after role changes
        $userPermissions = $user->getPermissions()->pluck('permissionname')->toArray();

        // Stable signature to key menu cache by current permissions state
        $sortedNames = $userPermissions;
        sort($sortedNames);
        $permissionSignature = md5(implode('|', $sortedNames));
        $cacheKey = "user_menu_{$userId}_{$permissionSignature}";
        if ($cached = cache()->get($cacheKey)) {
            return response()->json($cached);
        }
        
        // Get modules with their categories (exclude module IDs 1-11 and category IDs 1-5)
        // Use caching for modules as they don't change often
        $modules = cache()->remember('menu_modules', 600, function() {
            return Module::with('moduleCategory')
                ->where('statid', 1)
                ->whereNotIn('id', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
                ->whereNotIn('modulecategoryid', [1, 2, 3, 4, 5])
                ->orderBy('moduleorderno')
                ->get();
        });

        $dynamicMenuItems = [];

        foreach ($modules as $module) {
            // Check if user has view permission for this module (supports slug/variants via hasPermission)
            $viewPermission = $module->modulename . ' - View';
            
            if ($user->hasPermission($viewPermission) || $user->hasRole('Administrator')) {
                // Normalize path to absolute
                $path = $module->modulepath ?? '/';
                if ($path && str_starts_with($path, '/') === false) {
                    $path = '/'.$path;
                }

                $dynamicMenuItems[] = [
                    'name' => $module->modulename,
                    'href' => $path,
                    'icon' => $this->getModuleIcon($module->modulename),
                    'permission' => $viewPermission,
                    'always_visible' => false,
                    'category' => $module->moduleCategory->modulecategory ?? 'General'
                ];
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
