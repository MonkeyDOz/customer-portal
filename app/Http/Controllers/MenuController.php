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
            // Check if user has view permission for this module
            // Support multiple permission formats:
            // 1. "{ModuleName} - View" (e.g., "Customer - View")
            // 2. "{moduleName}.view" (e.g., "customer.view")
            // 3. "{moduleName}.view.all" (e.g., "customer.view.all")
            $moduleNameLower = strtolower($module->modulename);
            $moduleNameNormalized = preg_replace('/[^a-z0-9]+/i', '', $moduleNameLower);
            
            $permissionFormats = [
                $module->modulename . ' - View',  // Standard format
                $moduleNameLower . '.view',        // Dot format
                $moduleNameLower . '.view.all',    // Dot format with .all
                $moduleNameNormalized . '.view',  // Normalized dot format
                $moduleNameNormalized . '.view.all', // Normalized dot format with .all
            ];
            
            $hasPermission = false;
            foreach ($permissionFormats as $format) {
                if ($user->hasPermission($format)) {
                    $hasPermission = true;
                    break;
                }
            }
            
            // Also check if user has any permission that contains the module name and "view"
            if (!$hasPermission) {
                $userPermissions = $user->getPermissions()->pluck('permissionname')->toArray();
                foreach ($userPermissions as $perm) {
                    $permLower = strtolower($perm);
                    // Normalize the permission name (remove spaces, special chars)
                    $permNormalized = preg_replace('/[^a-z0-9]+/i', '', $permLower);
                    
                    // Check if permission contains module name (handles plural/singular)
                    $moduleNameVariants = [
                        $moduleNameLower,
                        $moduleNameNormalized,
                        rtrim($moduleNameLower, 's'), // Remove trailing 's' for plural
                        rtrim($moduleNameNormalized, 's'),
                        $moduleNameLower . 's', // Add 's' for singular
                        $moduleNameNormalized . 's',
                    ];
                    
                    foreach ($moduleNameVariants as $variant) {
                        // Check if permission contains module name and "view"
                        if ((strpos($permLower, $variant) !== false || strpos($permNormalized, preg_replace('/[^a-z0-9]+/i', '', $variant)) !== false) &&
                            strpos($permLower, 'view') !== false) {
                            $hasPermission = true;
                            break 2; // Break both loops
                        }
                    }
                }
            }
            
            $hasRole = $user->hasRole('Administrator');
            
            \Log::info("Menu Controller - Module: {$module->modulename}, Has Permission: " . ($hasPermission ? 'YES' : 'NO') . ", Has Role: " . ($hasRole ? 'YES' : 'NO'));
            
            if ($hasPermission || $hasRole) {
                // Normalize path to absolute
                $path = $module->modulepath ?? '/';
                if ($path && str_starts_with($path, '/') === false) {
                    $path = '/'.$path;
                }

                // Ensure category is loaded and use proper category name
                $categoryName = 'General'; // Default fallback
                if ($module->moduleCategory) {
                    $categoryName = $module->moduleCategory->modulecategory;
                } elseif ($module->modulecategoryid) {
                    // If relationship not loaded, fetch category directly
                    $category = ModuleCategory::find($module->modulecategoryid);
                    if ($category) {
                        $categoryName = $category->modulecategory;
                    }
                }
                
                $menuItem = [
                    'name' => $module->modulename,
                    'href' => $path,
                    'icon' => $this->getModuleIcon($module->modulename),
                    'permission' => $module->modulename . ' - View', // Standard permission format
                    'always_visible' => false,
                    'category' => $categoryName,
                    'sub_items' => []
                ];

                // Add sub-navigation items for Payment Proof module
                if ($module->modulename === 'Payment Proof') {
                    $menuItem['sub_items'] = [
                        [
                            'name' => 'Payment Proof Dashboard',
                            'href' => '/payment-proof',
                            'icon' => 'CreditCard',
                            'permission' => 'payment-proof.view'
                        ],
                        [
                            'name' => 'Payment Proof Reports',
                            'href' => '/payment-proof/reports',
                            'icon' => 'FileText',
                            'permission' => 'payment-proof.view'
                        ],
                        [
                            'name' => 'Overdue Invoices',
                            'href' => '/payment-proof/overdue',
                            'icon' => 'Clock',
                            'permission' => 'payment-proof.view'
                        ],
                        [
                            'name' => 'Delinquent Accounts',
                            'href' => '/payment-proof/delinquent',
                            'icon' => 'AlertTriangle',
                            'permission' => 'payment-proof.view'
                        ],
                        [
                            'name' => 'Payment Frequency',
                            'href' => '/payment-proof/payment-frequency',
                            'icon' => 'TrendingUp',
                            'permission' => 'payment-proof.view'
                        ],
                        [
                            'name' => 'Payment Status',
                            'href' => '/payment-proof/payment-statuses',
                            'icon' => 'BarChart',
                            'permission' => 'payment-proof.view'
                        ]
                    ];
                }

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
        
        // Excluded categories that should never be shown
        $excludedCategories = \App\Services\RolePermissionService::getExcludedCategories();
        
        // Filter out excluded categories from grouped menu items
        $groupedMenuItems = array_filter($groupedMenuItems, function($key) use ($excludedCategories) {
            return !in_array($key, $excludedCategories);
        }, ARRAY_FILTER_USE_KEY);
        
        // Define category display order (active categories first)
        $categoryOrder = [
            'Dashboard' => 1,
            'Customer' => 2,
            'Order' => 3,
            'Standard Order' => 4,
            'Sales Agent' => 5,
            'Account Receivable' => 6,
            'Logistic' => 7,
            'Purchase Request' => 8,
            'Purchase Order' => 9,
            'User Settings' => 10,
        ];
        
        // Sort categories by defined order, then alphabetically for others
        uksort($groupedMenuItems, function($a, $b) use ($categoryOrder) {
            $orderA = $categoryOrder[$a] ?? 999;
            $orderB = $categoryOrder[$b] ?? 999;
            
            if ($orderA !== $orderB) {
                return $orderA <=> $orderB;
            }
            
            return strcasecmp($a, $b);
        });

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
            'Payment Proof' => 'CreditCard',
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
