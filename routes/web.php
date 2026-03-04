<?php

/**
 * ============================================================================
 * ROUTES FILE STRUCTURE GUIDE
 * ============================================================================
 * 
 * This file is organized into clear sections. Follow these guidelines when
 * adding new routes:
 * 
 * STEP 1: IMPORT YOUR CONTROLLER
 *    - Add your controller import at the top with other use statements
 *    - Example: use App\Http\Controllers\YourController;
 * 
 * STEP 2: DECIDE WHERE YOUR ROUTE BELONGS
 * 
 *    A) API ROUTES (Lines 50-200)
 *       - Use for AJAX calls, data fetching, API endpoints
 *       - All routes are prefixed with '/api'
 *       - Place inside: Route::middleware(['auth'])->prefix('api')->group()
 *       - Example: GET /api/your-module/data
 * 
 *    B) MODULE ROUTES (Lines 200-760)
 *       - Use for full page views, Inertia.js pages
 *       - These render React/Vue components
 *       - Place inside: Route::middleware(['auth'])->group()
 *       - Example: GET /your-module
 * 
 * STEP 3: ADD YOUR ROUTE
 * 
 *    FOR API ROUTES:
 *    1. Find the appropriate section (or create a new one)
 *    2. Group related routes with Route::prefix('your-module')
 *    3. Add middleware for permissions
 *    4. Use RESTful naming: index, store, show, update, destroy
 * 
 *    FOR MODULE ROUTES:
 *    1. Find the appropriate section (or create a new one)
 *    2. Group routes with Route::prefix('your-module')
 *    3. Add permission middleware
 *    4. Use Inertia::render() for page routes
 *    5. Use controller methods for complex logic
 * 
 * STEP 4: ADD PERMISSIONS
 *    - Always add permission middleware
 *    - Format: ->middleware('permission:module.action')
 *    - Example: ->middleware('permission:customers.view')
 * 
 * STEP 5: NAME YOUR ROUTES
 *    - Use descriptive names: 'module.action'
 *    - Example: ->name('customers.index')
 * 
 * ============================================================================
 * QUICK REFERENCE: WHERE TO ADD ROUTES
 * ============================================================================
 * 
 * API Routes Location: Lines 50-200
 *    - Dropdown APIs: Lines 50-70
 *    - Document APIs: Lines 70-90
 *    - General Info APIs: Lines 90-110
 *    - Workflow APIs: Lines 110-120
 *    - Menu APIs: Lines 120-130
 *    - Order Slip APIs: Lines 130-140
 *    - Financial Request APIs: Lines 140-150
 *    - SysUser APIs: Lines 150-170
 *    - ADD NEW API ROUTES HERE: After line 170
 * 
 * Module Routes Location: Lines 200-760
 *    - Dashboard: Lines 200-210
 *    - Profile: Lines 210-220
 *    - Settings: Lines 220-230
 *    - Customers: Lines 230-280
 *    - Order Slips: Lines 280-350
 *    - Disbursements: Lines 350-380
 *    - Statement of Account: Lines 380-400
 *    - Billing Info: Lines 400-420
 *    - Admin Settings: Lines 420-500
 *    - ADD NEW MODULE ROUTES HERE: After line 500
 * 
 * NOTE: User Management, Role Management, Permission Management, and User Role
 *       Management are consolidated into Admin Settings. Only admin-settings
 *       routes are used.
 * 
 * ============================================================================
 */

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SysUserController;
use App\Http\Controllers\AdminSettingsController;
use App\Http\Controllers\DropdownController;
use App\Http\Controllers\FinancialRequestController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\BillingInfoController;
use App\Http\Controllers\PaymentProofController;
use App\Http\Controllers\StatementOfAccountController;
use App\Http\Controllers\CustomerDocumentController;
use App\Http\Controllers\GeneralInfoController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\OrderSlipController;
use App\Http\Controllers\RTVController;
use App\Http\Controllers\SOController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Models\OrderSlip;

// Redirect root to login
Route::get('/', fn() => redirect()->route('login'));

// ============================================================================
// API ROUTES SECTION - FOR AXIOS CALLS
// ============================================================================
// 
// PURPOSE: All API endpoints for AJAX calls, data fetching, and backend operations
// LOCATION: Lines 50-200
// USAGE: These routes are called using Axios from the frontend
// 
// HOW TO USE WITH AXIOS:
//   Frontend (React/Vue):
//     import axios from 'axios';
//     const response = await axios.get('/api/your-module');
//     const data = response.data;
// 
//   Or use the configured API instance:
//     import api from '@/lib/api';
//     const response = await api.get('/api/your-module');
// 
// HOW TO ADD NEW API ROUTES:
//   1. Import your controller at the top of this file
//   2. Add your routes inside the Route::middleware(['auth'])->prefix('api')->group() block below
//   3. Group related routes using Route::prefix('your-module-name')
//   4. Add permission middleware to each route
//   5. Use RESTful naming conventions (index, store, show, update, destroy)
//   6. Return JSON responses (Laravel automatically converts arrays to JSON)
// 
// EXAMPLE:
//   Route::prefix('your-module')->group(function () {
//       Route::get('/', [YourController::class, 'index'])
//           ->middleware('permission:your-module.view')
//           ->name('your-module.index');
//       Route::post('/', [YourController::class, 'store'])
//           ->middleware('permission:your-module.create')
//           ->name('your-module.store');
//   });
// 
// CONTROLLER EXAMPLE (returns JSON):
//   public function index() {
//       $data = YourModel::all();
//       return response()->json($data);
//       // Or simply: return $data; (Laravel auto-converts to JSON)
//   }
// 
// ============================================================================

Route::middleware(['auth'])->prefix('api')->group(function () {
    // ========================================================================
    // DROPDOWN API ROUTES
    // ========================================================================
    // Purpose: API endpoints for dropdown/select data
    // Usage: GET /api/companies, GET /api/divisions, etc.
    // Permission: dropdowns.view
    Route::middleware('permission:dropdowns.view')->group(function () {
        Route::get('/companies', [DropdownController::class, 'companies']);
        Route::get('/divisions', [DropdownController::class, 'divisions']);
        Route::get('/customer-groups', [DropdownController::class, 'customerGroups']);
        Route::get('/sales-offices', [DropdownController::class, 'salesOffices']);
        Route::get('/sales-groups', [DropdownController::class, 'salesGroups']);
        Route::get('/departments', [DropdownController::class, 'departments']);
        Route::get('/departments/by-company', [DropdownController::class, 'departmentsByCompany']);
        Route::get('/categories', [DropdownController::class, 'categories']);
        Route::get('/customer-types', [DropdownController::class, 'customerTypes']);
        Route::get('/mode-of-payments', [DropdownController::class, 'modeOfPayments']);
        Route::get('/requested-payment-terms', [DropdownController::class, 'requestedPaymentTerms']);
        Route::get('/requested-credit-lines', [DropdownController::class, 'requestedCreditLines']);
        Route::get('/price-groups', [DropdownController::class, 'priceGroups']);
        Route::get('/sales-agents', [DropdownController::class, 'salesAgents']);
        Route::get('/distribution-channels', [DropdownController::class, 'distributionChannels']);
        Route::get('/customer-statuses', [DropdownController::class, 'customerStatuses']);
        Route::get('/materials', [DropdownController::class, 'materials']);
        Route::get('/general-infos', [DropdownController::class, 'generalInfos']);
        Route::get('/branches', [DropdownController::class, 'branches']);
        Route::get('/dropdowns', [DropdownController::class, 'all']);
    });

    // ========================================================================
    // CUSTOMER DOCUMENTS API ROUTES
    // ========================================================================
    // Purpose: API endpoints for customer document operations (upload, view, download)
    // Usage: POST /api/customer-documents/upload, GET /api/customer-documents/{id}/view
    // Permissions: customer-documents.create, customer-documents.view, customer-documents.download
    Route::prefix('customer-documents')->group(function () {
        Route::post('/upload', [CustomerDocumentController::class, 'store'])
        ->middleware('permission:customer-documents.create')
        ->name('customer-documents.upload');
        Route::get('/{id}/view', [CustomerDocumentController::class, 'view'])
        ->middleware('permission:customer-documents.view')
        ->name('customer-documents.view');
        Route::get('/{id}/download', [CustomerDocumentController::class, 'download'])
        ->middleware('permission:customer-documents.download')
        ->name('customer-documents.download');
        Route::get('/by-doc', [CustomerDocumentController::class, 'listByDocId'])
        ->middleware('permission:customer-documents.view')
        ->name('customer-documents.by-doc');
        Route::get('/find', [CustomerDocumentController::class, 'findByDocAndType'])
        ->middleware('permission:customer-documents.view')
        ->name('customer-documents.find');
});

    // ========================================================================
    // GENERAL INFO API ROUTES
    // ========================================================================
    // Purpose: API endpoints for general customer information CRUD operations
    // Usage: GET /api/general-info, POST /api/general-info, etc.
    // Permissions: general-info.view, general-info.create, general-info.edit, general-info.delete
    Route::prefix('general-info')->group(function () {
        Route::get('/', [GeneralInfoController::class, 'index'])
            ->middleware('permission:general-info.view')
            ->name('general-info.index');
        Route::post('/', [GeneralInfoController::class, 'store'])
            ->middleware('permission:general-info.create')
            ->name('general-info.store');
        Route::get('/search', [GeneralInfoController::class, 'search'])
            ->middleware('permission:general-info.view')
            ->name('general-info.search');
        Route::get('/doc/{docId}', [GeneralInfoController::class, 'getByDocId'])
            ->middleware('permission:general-info.view')
            ->name('general-info.by-doc-id');
        Route::get('/tin/{tin}', [GeneralInfoController::class, 'getByTin'])
            ->middleware('permission:general-info.view')
            ->name('general-info.by-tin');
        Route::get('/{generalInfo}', [GeneralInfoController::class, 'show'])
            ->middleware('permission:general-info.view')
            ->name('general-info.show');
        Route::put('/{generalInfo}', [GeneralInfoController::class, 'update'])
            ->middleware('permission:general-info.edit')
            ->name('general-info.update');
        Route::delete('/{generalInfo}', [GeneralInfoController::class, 'destroy'])
            ->middleware('permission:general-info.delete')
            ->name('general-info.destroy');
    });

    // ========================================================================
    // WORKFLOW API ROUTES
    // ========================================================================
    // Purpose: API endpoints for workflow/approval processes
    // Usage: GET /api/customer-workflow/{docId}, POST /api/workflow/action
    // Permission: customers.view
    Route::middleware('permission:customers.view')->group(function () {
        Route::get('/customer-workflow/{docId}', [WorkflowController::class, 'customerHistory'])
        ->name('customer-workflow.history');
        Route::post('/workflow/action', [WorkflowController::class, 'action'])
        ->name('workflow.action');
        Route::get('/order-workflow/{docNum}', [WorkflowController::class, 'orderHistory'])
        ->name('order-workflow.history');
});

    // ========================================================================
    // MENU API ROUTES
    // ========================================================================
    // Purpose: API endpoint for user menu/sidebar data
    // Usage: GET /api/user-menu
    // Note: Accessible to all authenticated users - menu items are filtered by user permissions in the controller
    Route::get('/user-menu', [MenuController::class, 'getUserMenu'])
        ->name('user-menu');

    // ========================================================================
    // ORDER SLIPS API ROUTES
    // ========================================================================
    // Purpose: API endpoints for order slip operations (update, cancel)
    // Usage: PUT /api/order-slips/{orderSlip}, PUT /api/order-slips/{orderSlip}/cancel
    // Permissions: Order Slip - Edit, Order Slip - Delete
    Route::prefix('order-slips')->group(function () {
        Route::put('/{id}', [OrderSlipController::class, 'update'])
            ->middleware('permission:Order Slip - Edit')
            ->name('order-slips.update');
        Route::put('/{id}/cancel', [OrderSlipController::class, 'cancel'])
            ->middleware('permission:Order Slip - Delete')
            ->name('order-slips.cancel');
    });

    // ========================================================================
    // RTV API ROUTES
    // ========================================================================
    // Purpose: API endpoints for RTV (Return to Vendor) operations
    // Usage: PUT /api/rtv/{id}, PUT /api/rtv/{id}/cancel
    // Permissions: RTV - Edit, RTV - Delete
    Route::prefix('rtv')->group(function () {
        Route::put('/{id}', [RTVController::class, 'update'])
            ->name('rtv.update');
        Route::put('/{id}/cancel', [RTVController::class, 'cancel'])
            ->name('rtv.cancel');
    });

    // ========================================================================
    // SO (SALES ORDER) API ROUTES
    // ========================================================================
    // Purpose: API endpoints for Sales Order operations
    // Usage: POST /api/so/calculate-net-value
    Route::prefix('so')->group(function () {
        Route::post('/calculate-net-value', [SOController::class, 'calculateNetValue'])
            ->name('api.so.calculate-net-value');
    });

    // ========================================================================
    // FINANCIAL REQUESTS API ROUTES
    // ========================================================================
    // Purpose: API endpoints for financial request print/download operations
    // Usage: GET /api/financial-requests/print, GET /api/financial-requests/download
    // Permission: disbursement.view
    Route::prefix('financial-requests')->middleware('permission:disbursement.view')->group(function () {
        Route::get('/print', [FinancialRequestController::class, 'print'])
            ->name('financial-requests.print');
        Route::get('/download', [FinancialRequestController::class, 'download'])
            ->name('financial-requests.download');
    });

    // ========================================================================
    // SYSUSER API ROUTES
    // ========================================================================
    // Purpose: API endpoints for system user management operations
    // Usage: GET /api/sys-users, POST /api/sys-users, etc.
    // Permissions: sys-users.view, sys-users.create, sys-users.edit, sys-users.delete
    Route::prefix('sys-users')->group(function () {
        Route::get('/', [SysUserController::class, 'index'])
            ->middleware('permission:sys-users.view')
            ->name('sys-users.index');
        Route::post('/', [SysUserController::class, 'store'])
            ->middleware('permission:sys-users.create')
            ->name('sys-users.store');
        Route::get('/search', [SysUserController::class, 'search'])
            ->middleware('permission:sys-users.view')
            ->name('sys-users.search');
        Route::get('/company/{companyId}', [SysUserController::class, 'byCompany'])
            ->middleware('permission:sys-users.view')
            ->name('sys-users.by-company');
        Route::get('/status/{status}', [SysUserController::class, 'byStatus'])
            ->middleware('permission:sys-users.view')
            ->name('sys-users.by-status');
        Route::get('/{sysUser}', [SysUserController::class, 'show'])
            ->middleware('permission:sys-users.view')
            ->name('sys-users.show');
        Route::put('/{sysUser}', [SysUserController::class, 'update'])
            ->middleware('permission:sys-users.edit')
            ->name('sys-users.update');
        Route::delete('/{sysUser}', [SysUserController::class, 'destroy'])
            ->middleware('permission:sys-users.delete')
            ->name('sys-users.destroy');
    });

    // ========================================================================
    // ADD NEW API ROUTES HERE
    // ========================================================================
    // 
    // STEP-BY-STEP GUIDE TO ADD NEW API ROUTES:
    // 
    // 1. Import your controller at the top of this file:
    //    use App\Http\Controllers\YourModuleController;
    // 
    // 2. Add your routes inside this API group (before the closing brace above):
    // 
    //    Route::prefix('your-module')->group(function () {
    //        Route::get('/', [YourModuleController::class, 'index'])
    //            ->middleware('permission:your-module.view')
    //            ->name('your-module.index');
    //        Route::post('/', [YourModuleController::class, 'store'])
    //            ->middleware('permission:your-module.create')
    //            ->name('your-module.store');
    //        Route::get('/{id}', [YourModuleController::class, 'show'])
    //            ->middleware('permission:your-module.view')
    //            ->name('your-module.show');
    //        Route::put('/{id}', [YourModuleController::class, 'update'])
    //            ->middleware('permission:your-module.edit')
    //            ->name('your-module.update');
    //        Route::delete('/{id}', [YourModuleController::class, 'destroy'])
    //            ->middleware('permission:your-module.delete')
    //            ->name('your-module.destroy');
    //    });
    // 
    // 3. Make sure to add permission middleware to each route
    // 4. Use descriptive route names following the pattern: 'module.action'
    // 5. Follow RESTful conventions when possible
    // 
});

// Temporary route for testing - remove auth requirement
Route::post('/disbursements/comprehensive', [FinancialRequestController::class, 'storeComprehensive'])
    ->name('disbursements.store.comprehensive');

// ============================================================================
// AUTHENTICATED WEB ROUTES SECTION - FOR INERTIA.JS
// ============================================================================
// 
// PURPOSE: All page routes that render Inertia.js React/Vue components
// LOCATION: Lines 200-900
// USAGE: These routes are used for full page navigation with Inertia.js
// 
// HOW TO USE WITH INERTIA:
//   Frontend (React/Vue):
//     import { router } from '@inertiajs/react';
//     
//     // Navigate to a page
//     router.visit('/your-module');
//     
//     // Or use Link component
//     import { Link } from '@inertiajs/react';
//     <Link href="/your-module">Go to Module</Link>
//     
//     // Access props in component
//     export default function YourModule({ data }) {
//         return <div>{data}</div>;
//     }
// 
// HOW TO ADD NEW MODULE ROUTES:
//   1. Import your controller at the top of this file
//   2. Add your routes inside the Route::middleware(['auth'])->group() block below
//   3. Group routes by module using Route::prefix('your-module-name')
//   4. Add permission middleware to each route
//   5. Use Inertia::render() for simple page routes
//   6. Use controller methods for complex logic
// 
// EXAMPLE - Simple Page Route:
//   Route::get('/your-module', fn() => Inertia::render('YourModule/Index'))
//       ->middleware('permission:your-module.view')
//       ->name('your-module.index');
// 
// EXAMPLE - Controller Route:
//   Route::prefix('your-module')->group(function () {
//       Route::get('/', [YourModuleController::class, 'index'])
//           ->middleware('permission:your-module.view')
//           ->name('your-module.index');
//       Route::get('/new', [YourModuleController::class, 'create'])
//           ->middleware('permission:your-module.create')
//           ->name('your-module.create');
//       Route::post('/', [YourModuleController::class, 'store'])
//           ->middleware('permission:your-module.create')
//           ->name('your-module.store');
//   });
// 
// CONTROLLER EXAMPLE (returns Inertia page):
//   public function index() {
//       $data = YourModel::all();
//       return Inertia::render('YourModule/Index', [
//           'data' => $data
//       ]);
//   }
// 
// ============================================================================
// COMBINING INERTIA AND AXIOS
// ============================================================================
// 
// You can use BOTH Inertia and Axios in the same application:
// 
// - INERTIA: Use for full page navigation (SPA-like experience)
//   - Route: GET /your-module (no /api prefix)
//   - Returns: Inertia::render() with page component
//   - Frontend: router.visit() or <Link>
// 
// - AXIOS: Use for AJAX calls (data fetching, form submissions without page reload)
//   - Route: GET /api/your-module (with /api prefix)
//   - Returns: JSON response
//   - Frontend: axios.get() or api.get()
// 
// EXAMPLE - Using Both:
//   // Inertia route for page navigation
//   Route::get('/customers', [CustomerController::class, 'index'])
//       ->middleware('permission:customers.view')
//       ->name('customers.index');
//   
//   // Axios route for AJAX data fetching
//   Route::get('/api/customers/search', [CustomerController::class, 'search'])
//       ->middleware('permission:customers.view')
//       ->name('customers.search');
// 
//   // Frontend usage:
//   // Navigate to page (Inertia)
//   router.visit('/customers');
//   
//   // Fetch data without reloading (Axios)
//   const results = await axios.get('/api/customers/search?q=test');
// 
// ============================================================================

// Public Customer Registration Route (accessible without authentication)
Route::get('/customers/public/new', fn() => \Inertia\Inertia::render('Customers/PublicNew'))
    ->name('customers.public.new');

Route::middleware(['auth'])->group(function () {
    // ========================================================================
    // DASHBOARD ROUTE
    // ========================================================================
    // Purpose: Main dashboard page
    // Usage: GET /dashboard
    // Permission: None (all authenticated users can access)
    Route::get('/dashboard', fn() => Inertia::render('Dashboard'))->name('dashboard');

    // ========================================================================
    // PROFILE ROUTES
    // ========================================================================
    // Purpose: User profile management pages
    // Usage: GET /profile, PATCH /profile, DELETE /profile
    // Permission: None (users manage their own profile)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // ========================================================================
    // SETTINGS ROUTE
    // ========================================================================
    // Purpose: General settings page
    // Usage: GET /settings
    // Permission: None (all authenticated users can access)
    Route::get('/settings', fn() => Inertia::render('Settings'))->name('settings');

    // ========================================================================
    // CUSTOMER MODULE ROUTES
    // ========================================================================
    // Purpose: Customer management pages (list, create, view)
    // Usage: GET /customers, GET /customers/new, GET /customers/{docId}
    // Permissions: customers.view, customers.create
    // 
    // NOTE: Customer list route contains inline logic. Consider moving to
    //       GeneralInfoController::index() method for better organization.
    // ========================================================================
    Route::prefix('customers')->group(function () {
        Route::get('/new', fn() => Inertia::render('Customers/New'))
            ->middleware('permission:customers.create')
            ->name('customers.new');
        
        Route::get('/', function () {
        $user = auth()->user();
        
        // Check if user has permission to view all filed forms
        // Support both singular (customer.view.all) and plural (customers.view.all) formats
        $canViewAll = $user->hasPermission('customer.view.all') || 
                      $user->hasPermission('customers.view.all') || 
                      $user->hasRole('Administrator');
        
        $query = \App\Models\GeneralInfo::select('*');
        
        // Only filter by created_by if user doesn't have permission to view all
        // Users without .all permission can only see records they created themselves
        // Note: created_by is set to auth()->user()->display_name when creating records
        if (!$canViewAll) {
            // Get the exact display_name that would have been used when creating the record
            // This is what gets stored in created_by field (see GeneralInfoController line 38)
            $userDisplayName = $user->display_name ?? $user->username ?? '';
            
            \Log::info('Customers route - Filtering by created_by', [
                'user_id' => $user->id,
                'username' => $user->username,
                'display_name' => $userDisplayName,
                'can_view_all' => false
            ]);
            
            if (!empty($userDisplayName)) {
                // Only show records where created_by exactly matches the user's display_name
                // This ensures users only see records they created themselves
                $query->where('created_by', $userDisplayName);
            } else {
                // User has no display_name, return empty result
                $query->whereRaw('1 = 0'); // Force empty result
            }
        } else {
            \Log::info('Customers route - Showing all records', [
                'user_id' => $user->id,
                'username' => $user->username,
                'can_view_all' => true
            ]);
        }

        $generalInfos = $query
            ->with([
                'statusRelation',
                'divisionRelation',
                'customerGroupRelation', 
                'salesOfficeRelation',
                'salesGroupRelation',
                'salesAgentRelation',
                'priceGroupRelation',
                'customerTypeRelation',
                'modeOfPaymentRelation',
                'requestedPaymentTermRelation',
                'requestedCreditLineRelation'
            ])
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return Inertia::render('Customers', [
            'customers' => $generalInfos->items(),
            'pagination' => [
                'current_page' => $generalInfos->currentPage(),
                'last_page' => $generalInfos->lastPage(),
                'per_page' => $generalInfos->perPage(),
                'total' => $generalInfos->total(),
            ],
        ]);
    })->middleware('permission:Customer - View,customer.view.all,customers.view.all')->name('customers');

        Route::get('/{docId}', function ($docId) {
            $customer = \App\Models\GeneralInfo::where('doc_id', $docId)
                ->with('statusRelation')
                ->firstOrFail();
        
            return Inertia::render('Customers/View', [
                'customer' => $customer,
            ]);
        })->middleware('permission:customers.view')->name('customers.view');
    });

    // ========================================================================
    // CUSTOMER APPROVAL MODULE ROUTES
    // ========================================================================
    // Purpose: Customer approval workflow pages
    // Usage: GET /customer-approver, GET /approval/{docId}
    // Permission: Customer Approval - View
    // 
    // NOTE: These routes contain inline logic. Consider moving to a dedicated
    //       CustomerApprovalController for better organization.
    // ========================================================================
    Route::get('/customer-approver', function () {
        $user = auth()->user();
        $currentUsername = trim((string)($user->username ?? ''));
        
        if (empty($currentUsername)) {
            $generalInfos = \App\Models\GeneralInfo::whereRaw('1 = 0')
                ->with([
                    'statusRelation',
                    'divisionRelation',
                    'customerGroupRelation', 
                    'salesOfficeRelation',
                    'salesGroupRelation',
                    'salesAgentRelation',
                    'priceGroupRelation',
                    'customerTypeRelation',
                    'modeOfPaymentRelation',
                    'requestedPaymentTermRelation',
                    'requestedCreditLineRelation'
                ])
                ->paginate(15);
        } else {
            $workflowType = \Illuminate\Support\Facades\DB::table('work_flow_type')
                ->where('type_code', 'CSTMR')
                ->where('is_active', 1)
                ->first();
            
            $workflowDocs = \Illuminate\Support\Facades\DB::table('work_flow_process')
                ->select('doc_number', 'status')
                ->where(function ($q) use ($workflowType) {
                    $q->where('doc_type', 'CSTMR');
                    if ($workflowType) {
                        $q->orWhere('work_flow_type_id', $workflowType->id);
                    }
                })
                ->where('actor_id', $currentUsername)
                ->where('sequence', '>=', 2)
                ->get();

            $docStatusMap = [];
            foreach ($workflowDocs as $doc) {
                $docNumber = $doc->doc_number;
                $status = strtoupper(trim($doc->status ?? ''));
                
                if (strpos($status, 'APPROVED') !== false || $status === 'DONE') {
                    $docStatusMap[$docNumber] = 'approved';
                } elseif (strpos($status, 'DECLINED') !== false || strpos($status, 'REJECTED') !== false) {
                    $docStatusMap[$docNumber] = 'rejected';
                } elseif (strpos($status, 'WAITING') !== false) {
                    if (!isset($docStatusMap[$docNumber])) {
                        $docStatusMap[$docNumber] = 'pending';
                    }
                }
            }

            $allDocNumbers = array_keys($docStatusMap);

            if (empty($allDocNumbers)) {
                $generalInfos = \App\Models\GeneralInfo::whereRaw('1 = 0')
                    ->with([
                        'statusRelation',
                        'divisionRelation',
                        'customerGroupRelation', 
                        'salesOfficeRelation',
                        'salesGroupRelation',
                        'salesAgentRelation',
                        'priceGroupRelation',
                        'customerTypeRelation',
                        'modeOfPaymentRelation',
                        'requestedPaymentTermRelation',
                        'requestedCreditLineRelation'
                    ])
                    ->paginate(15);
            } else {
                $generalInfos = \App\Models\GeneralInfo::select('*')
                    ->whereIn('doc_id', $allDocNumbers)
                    ->with([
                        'statusRelation',
                        'divisionRelation',
                        'customerGroupRelation', 
                        'salesOfficeRelation',
                        'salesGroupRelation',
                        'salesAgentRelation',
                        'priceGroupRelation',
                        'customerTypeRelation',
                        'modeOfPaymentRelation',
                        'requestedPaymentTermRelation',
                        'requestedCreditLineRelation'
                    ])
                    ->orderBy('created_at', 'desc')
                    ->get();

                $generalInfos = $generalInfos->map(function ($customer) use ($docStatusMap) {
                    $customer->workflow_status = $docStatusMap[$customer->doc_id] ?? 'pending';
                    return $customer;
                });

                $perPage = 15;
                $currentPage = request()->get('page', 1);
                $total = $generalInfos->count();
                $items = $generalInfos->slice(($currentPage - 1) * $perPage, $perPage)->values();
                
                $generalInfos = new \Illuminate\Pagination\LengthAwarePaginator(
                    $items,
                    $total,
                    $perPage,
                    $currentPage,
                    ['path' => request()->url(), 'query' => request()->query()]
                );
            }
        }

        return Inertia::render('Approval', [
            'customers' => $generalInfos->items(),
            'pagination' => [
                'current_page' => $generalInfos->currentPage(),
                'last_page' => $generalInfos->lastPage(),
                'per_page' => $generalInfos->perPage(),
                'total' => $generalInfos->total(),
            ],
        ]);
    })->middleware('permission:Customer Approval - View')->name('approver');

    Route::get('/approval/{docId}', function ($docId) {
        $customer = \App\Models\GeneralInfo::where('doc_id', $docId)
            ->with('statusRelation')
            ->firstOrFail();

        return Inertia::render('Approver/View', [
            'customer' => $customer,
        ]);
    })->middleware('permission:Customer Approval - View')->name('approver.view');

    // ========================================================================
    // ADMIN CUSTOMER ACCOUNTS MODULE ROUTES
    // ========================================================================
    // Purpose: Admin management of customer accounts
    // Usage: GET /admin/customer-accounts, POST /admin/customer-accounts/{account}/reset-password
    // Permissions: customers.view, customers.edit
    // ========================================================================
    Route::prefix('admin/customer-accounts')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\CustomerAccountController::class, 'index'])
            ->middleware('permission:customers.view')
            ->name('admin.customer-accounts');
        Route::post('/{account}/reset-password', [\App\Http\Controllers\Admin\CustomerAccountController::class, 'resetPassword'])
            ->middleware('permission:customers.edit')
            ->name('admin.customer-accounts.reset-password');
        Route::post('/{account}/update-status', [\App\Http\Controllers\Admin\CustomerAccountController::class, 'updateStatus'])
            ->middleware('permission:customers.edit')
            ->name('admin.customer-accounts.update-status');
    });

    // ========================================================================
    // ORDER SLIP MODULE ROUTES
    // ========================================================================
    // Purpose: Order slip management pages (list, create, view, edit)
    // Usage: GET /order-slips, GET /order-slips/new, GET /order-slips/{id}
    // Permissions: Order Slip - View, Order Slip - Create, Order Slip - Edit
    // 
    // LEGACY ROUTE: Redirect old /OrderSlip route to new /order-slips route
    // ========================================================================
    Route::get('/OrderSlip', fn() => redirect()->route('order-slips.index'))
        ->middleware('permission:Order Slip - View');
    
    Route::prefix('order-slips')->group(function () {
        Route::get('/', [OrderSlipController::class, 'index'])
            ->middleware('permission:Order Slip - View')
            ->name('order-slips');
        Route::get('/index', [OrderSlipController::class, 'index'])
            ->middleware('permission:Order Slip - View')
            ->name('order-slips.index');

        // Specific routes must come before wildcard routes
        Route::get('/approval', fn() => redirect()->route('order-approval.index'))
            ->middleware('permission:Order Approval - View');
        Route::get('/approval/{docNum}', fn($docNum) => redirect()->route('order-approval.view', $docNum))
            ->middleware('permission:Order Approval - View');

        Route::get('/new', function () {
        $materials = \App\Models\Material::select('material_name')
            ->distinct()
            ->orderBy('material_name')
            ->pluck('material_name')
            ->toArray();

        return Inertia::render('OrderSlip/New', [
                'branches' => [],
                'vendors' => [],
                'articleDescriptions' => $materials,
        ]);
    })->middleware('permission:Order Slip - Create')->name('order-slips.new');
        Route::post('/', [OrderSlipController::class, 'store'])
            ->middleware('permission:Order Slip - Create')
            ->name('order-slips.store');
        Route::get('/{id}', [OrderSlipController::class, 'show'])
            ->middleware('permission:Order Slip - View')
            ->name('order-slips.view');
    });

    // ========================================================================
    // ORDER APPROVAL MODULE ROUTES
    // ========================================================================
    // Purpose: Order slip approval workflow pages
    // Usage: GET /order-approval, GET /order-approval/{docNum}
    // Permission: Order Approval - View
    // ========================================================================
    Route::prefix('order-approval')->middleware('permission:Order Approval - View')->group(function () {
        Route::get('/', function () {
            $perPage = request()->input('per_page', 15);
            
            $query = OrderSlip::with(['items', 'creator', 'status'])
                ->orderBy('date_created', 'desc');
            
            $orderSlips = $query->paginate($perPage > 0 ? $perPage : 15);
            
            $transformedOrderSlips = $orderSlips->getCollection()->map(function ($orderSlip) {
                $creator = $orderSlip->creator;
                $preparedBy = null;
                if ($creator) {
                    $firstName = trim($creator->user_firstname ?? '');
                    $lastName = trim($creator->user_lastname ?? '');
                    $preparedBy = trim($firstName . ' ' . $lastName);
                }
                
                return [
                    'id' => $orderSlip->id,
                    'doc_num' => $orderSlip->doc_num,
                    'seriesNumber' => $orderSlip->doc_num,
                    'branch' => $orderSlip->branch,
                    'vendorCode' => $orderSlip->vendor_code,
                    'vendorName' => $orderSlip->vendor_name,
                    'deliveryDate' => null,
                    'datePrepared' => $orderSlip->date_created ? $orderSlip->date_created->format('Y-m-d') : null,
                    'itemsCount' => $orderSlip->items ? $orderSlip->items->count() : 0,
                    'status' => $orderSlip->status ? $orderSlip->status->status_name : 'Pending',
                    'preparedBy' => $preparedBy ?: null,
                    'checkedBy' => null,
                    'approvedBy' => null,
                    'createdAt' => $orderSlip->date_created ? $orderSlip->date_created->format('Y-m-d') : null,
                ];
            });
            
            return Inertia::render('OrderSlipApproval', [
                'orderSlips' => $transformedOrderSlips,
            'pagination' => [
                    'current_page' => $orderSlips->currentPage(),
                    'last_page' => $orderSlips->lastPage(),
                    'per_page' => $orderSlips->perPage(),
                    'total' => $orderSlips->total(),
            ],
        ]);
        })->name('order-approval.index');

        Route::get('/{docNum}', function ($docNum) {
            $docNum = urldecode($docNum);
            
            $orderSlip = OrderSlip::with(['items', 'creator', 'status'])
                ->where('doc_num', $docNum)
                ->firstOrFail();
            
            $articles = $orderSlip->items->map(function ($item) {
                return [
                    'articleNo' => $item->article_num,
                    'articleDescription' => $item->article_description,
                    'endingInvtyQty' => $item->ending_inv_qty ? (string) $item->ending_inv_qty : '',
                    'endingInvtyUom' => $item->ending_inv_uom,
                    'salesOrderQty' => $item->sales_order_qty ? (string) $item->sales_order_qty : '',
                    'salesOrderUom' => $item->sales_order_uom,
                ];
            })->toArray();
            
            $seriesNumber = $orderSlip->doc_num;
            if (stripos($seriesNumber, 'OS:') === 0) {
                $seriesNumber = substr($seriesNumber, 3);
            }
            
            $transformedOrderSlip = [
                'id' => $orderSlip->id,
                'branch' => $orderSlip->branch,
                'seriesNumber' => $seriesNumber,
                'doc_num' => $orderSlip->doc_num,
                'vendorCode' => $orderSlip->vendor_code,
                'vendorName' => $orderSlip->vendor_name,
                'deliveryDate' => null,
                'datePrepared' => $orderSlip->date_created ? $orderSlip->date_created->format('Y-m-d') : null,
                'articles' => $articles,
                'preparedByName' => $orderSlip->creator ? (trim(($orderSlip->creator->user_firstname ?? '') . ' ' . ($orderSlip->creator->user_lastname ?? ''))) : null,
                'created_by_user' => $orderSlip->creator ? [
                    'user_firstname' => $orderSlip->creator->user_firstname,
                    'user_lastname' => $orderSlip->creator->user_lastname,
                ] : null,
            'preparedByRole' => 'SC/Merchandiser',
                'checkedByName' => null,
            'checkedByRole' => 'Selling Supervisor',
                'approvedByName' => null,
            'approvedByRole' => 'Store Manager /ASM',
            'receivedByRole' => 'RDU Checker',
                'status' => $orderSlip->status ? $orderSlip->status->status_name : 'Pending',
                'status_id' => $orderSlip->status_id,
                'created_at' => $orderSlip->date_created ? $orderSlip->date_created->toISOString() : null,
                'approved_date' => $orderSlip->approved_date ? $orderSlip->approved_date->toISOString() : null,
                'signature' => $orderSlip->signature ? Storage::disk('public')->url($orderSlip->signature) : null,
                'items' => $orderSlip->items->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'article_num' => $item->article_num,
                        'article_description' => $item->article_description,
                        'ending_inv_qty' => $item->ending_inv_qty,
                        'ending_inv_uom' => $item->ending_inv_uom,
                        'sales_order_qty' => $item->sales_order_qty,
                        'sales_order_uom' => $item->sales_order_uom,
                    ];
                }),
        ];

        return Inertia::render('OrderSlipApproval/View', [
                'orderSlip' => $transformedOrderSlip,
            ]);
        })->name('order-approval.view');
    });

    // Legacy order approval routes - redirect to new routes
    Route::get('/OrderSlipApproval', fn() => redirect()->route('order-approval.index'))
        ->middleware('permission:Order Approval - View');

    // ========================================================================
    // DISBURSEMENT MODULE ROUTES
    // ========================================================================
    // Purpose: Financial request/disbursement management pages
    // Usage: GET /disbursements, GET /disbursements/new, GET /disbursements/view/{token}
    // Permissions: disbursement.view, disbursement.create, disbursement.edit
    // ========================================================================
    Route::prefix('disbursements')->group(function () {
        Route::get('/', [FinancialRequestController::class, 'index'])
            ->middleware('permission:disbursement.view')
            ->name('disbursements');
        Route::get('/new', fn() => Inertia::render('Disbursement/New'))
            ->middleware('permission:disbursement.create')
            ->name('disbursements.new');
        Route::post('/', [FinancialRequestController::class, 'store'])
            ->middleware('permission:disbursement.create')
            ->name('disbursements.store');
        Route::get('/view/{token}', [FinancialRequestController::class, 'showByToken'])
            ->middleware('permission:disbursement.view')
            ->name('disbursements.show.token');
        Route::get('/edit/{token}', [FinancialRequestController::class, 'editByToken'])
            ->middleware('permission:disbursement.edit')
            ->name('disbursements.edit.token');
        Route::put('/update/{token}', [FinancialRequestController::class, 'updateByToken'])
            ->middleware('permission:disbursement.edit')
            ->name('disbursements.update.token');
    });

    // ========================================================================
    // STATEMENT OF ACCOUNT MODULE ROUTES
    // ========================================================================
    // Purpose: Statement of account management pages
    // Usage: GET /statement-of-account, GET /statement-of-account/{id}
    // Permissions: statement-of-account.view, statement-of-account.edit, billing-info.view
    // ========================================================================
    Route::prefix('statement-of-account')
        ->middleware('permission:statement-of-account.view,billing-info.view')
        ->group(function () {
            Route::get('/', [StatementOfAccountController::class, 'index'])->name('statement-of-account.index');
            Route::get('/archived', [StatementOfAccountController::class, 'archived'])->name('statement-of-account.archived');
            Route::get('/print', [StatementOfAccountController::class, 'print'])->name('statement-of-account.print');
            Route::get('/{id}/print', [StatementOfAccountController::class, 'print'])->name('statement-of-account.print.id');
            Route::get('/{id}', [StatementOfAccountController::class, 'show'])->name('statement-of-account.show');
            Route::post('/send', [StatementOfAccountController::class, 'send'])
                ->middleware('permission:statement-of-account.edit,billing-info.edit')
                ->name('statement-of-account.send');
            Route::post('/{id}/mark-paid', [StatementOfAccountController::class, 'markAsPaid'])
        ->middleware('permission:statement-of-account.edit,billing-info.edit')
        ->name('statement-of-account.mark-paid');
            Route::post('/{id}/archive', [StatementOfAccountController::class, 'archive'])
        ->middleware('permission:statement-of-account.edit,billing-info.edit')
        ->name('statement-of-account.archive');
        });

    // ========================================================================
    // BILLING INFO MODULE ROUTES
    // ========================================================================
    // Purpose: Billing information management pages
    // Usage: GET /billing-info, POST /billing-info/upload, GET /billing-info/{id}
    // Permissions: billing-info.view, billing-info.create
    // ========================================================================
    Route::prefix('billing-info')->group(function () {
        Route::get('/', [BillingInfoController::class, 'index'])
            ->middleware('permission:billing-info.view')
            ->name('billing-info.index');
        Route::post('/upload', [BillingInfoController::class, 'upload'])
            ->middleware('permission:billing-info.create')
            ->name('billing-info.upload');
        Route::get('/{id}', [BillingInfoController::class, 'show'])
            ->middleware('permission:billing-info.view')
            ->name('billing-info.show');
        Route::get('/{id}/print', [BillingInfoController::class, 'print'])
            ->middleware('permission:billing-info.view')
            ->name('billing-info.print');
        Route::get('/{id}/download', [BillingInfoController::class, 'download'])
            ->middleware('permission:billing-info.view')
            ->name('billing-info.download');
    });

    // ========================================================================
    // PAYMENT PROOF MODULE ROUTES
    // Purpose: Payment proof upload and management pages
    // Usage: GET /payment-proof, POST /payment-proof/upload-batch, GET /payment-proof/{id}
    // Permissions: payment-proof.view, payment-proof.create, payment-proof.edit
    // ========================================================================
    Route::prefix('payment-proof')->group(function () {
        Route::get('/', [PaymentProofController::class, 'index'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.index');
        Route::get('/reports', function () {
            return \Inertia\Inertia::render('PaymentProof/Reports', [
                'auth' => [
                    'user' => auth()->user(),
                ],
            ]);
        })
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.reports');
        Route::post('/upload-batch', [PaymentProofController::class, 'uploadBatch'])
            ->middleware('permission:payment-proof.create')
            ->name('payment-proof.upload-batch');
        // Specific routes must come before parameterized routes
        Route::get('/overdue', [PaymentProofController::class, 'getOverdueInvoices'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.overdue');
        Route::get('/delinquent', [PaymentProofController::class, 'getDelinquentInvoices'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.delinquent');
        Route::get('/payment-frequency', [PaymentProofController::class, 'getPaymentFrequencyStats'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.payment-frequency');
        Route::get('/payment-statuses', [PaymentProofController::class, 'getAllPaymentStatuses'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.payment-statuses');
        Route::post('/recalculate-all', [PaymentProofController::class, 'recalculateAllPaymentStatuses'])
            ->middleware('permission:payment-proof.edit')
            ->name('payment-proof.recalculate-all');
        Route::post('/si/{siNumber}/recalculate', [PaymentProofController::class, 'recalculatePaymentStatus'])
            ->middleware('permission:payment-proof.edit')
            ->name('payment-proof.recalculate-si');
        Route::get('/customer/{customerCode}/summary', [PaymentProofController::class, 'getCustomerPaymentSummary'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.customer-summary');
        Route::get('/file/{id}/download', [PaymentProofController::class, 'download'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.download');
        Route::get('/file/{id}/view', [PaymentProofController::class, 'view'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.view');
        Route::get('/file/{id}/potential-matches', [PaymentProofController::class, 'getPotentialMatches'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.potential-matches');
        Route::post('/file/{id}/manual-map', [PaymentProofController::class, 'manualMap'])
            ->middleware('permission:payment-proof.edit')
            ->name('payment-proof.manual-map');
        // Parameterized routes must come after all specific routes
        Route::get('/{id}', [PaymentProofController::class, 'show'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.show');
        Route::get('/{id}/status', [PaymentProofController::class, 'getStatus'])
            ->middleware('permission:payment-proof.view')
            ->name('payment-proof.status');
        Route::post('/{id}/batch-rematch', [PaymentProofController::class, 'batchRematch'])
            ->middleware('permission:payment-proof.edit')
            ->name('payment-proof.batch-rematch');
    });

    // ========================================================================
    // ADMIN SETTINGS MODULE ROUTES
    // ========================================================================
    // Purpose: Consolidated admin settings for Users, Roles, Permissions, and Assignments
    // Usage: GET /admin-settings
    // Permissions: user-management-view, role-management-view, permission-management-view, user-role-view
    // 
    // NOTE: This is the ONLY module used for admin management. The separate
    //       User Management, Role Management, Permission Management, and User Role
    //       Management routes have been removed as they are redundant.
    // ========================================================================
    Route::prefix('admin-settings')->name('admin-settings.')->group(function () {
        Route::get('/', [AdminSettingsController::class, 'index'])
            ->middleware('permission:user-management-view,role-management-view,permission-management-view,user-role-view')
            ->name('index');
        
        // User routes
        Route::prefix('users')->group(function () {
            Route::post('/', [AdminSettingsController::class, 'storeUser'])
                ->middleware('permission:user-management-create')
                ->name('store-user');
            Route::put('/{user}', [AdminSettingsController::class, 'updateUser'])
                ->middleware('permission:user-management-edit')
                ->name('update-user');
            Route::delete('/{user}', [AdminSettingsController::class, 'deleteUser'])
                ->middleware('permission:user-management-delete')
                ->name('delete-user');
            Route::put('/{user}/activate', [AdminSettingsController::class, 'activateUser'])
                ->middleware('permission:user-management-edit')
                ->name('activate-user');
            Route::put('/{user}/deactivate', [AdminSettingsController::class, 'deactivateUser'])
                ->middleware('permission:user-management-edit')
                ->name('deactivate-user');
            Route::post('/bulk-status', [AdminSettingsController::class, 'bulkUserStatus'])
                ->middleware('permission:user-management-edit')
                ->name('bulk-user-status');
            Route::post('/{user}/reset-password', [AdminSettingsController::class, 'resetUserPassword'])
                ->middleware('permission:user-management-edit')
                ->name('reset-user-password');
            Route::post('/{user}/password-history', [AdminSettingsController::class, 'getUserPasswordHistory'])
                ->middleware('permission:user-management-view')
                ->name('user-password-history');
        });
        
        // Role routes
        Route::prefix('roles')->group(function () {
            Route::post('/', [AdminSettingsController::class, 'storeRole'])
                ->middleware('permission:role-management-create')
                ->name('store-role');
            Route::put('/{role}', [AdminSettingsController::class, 'updateRole'])
                ->middleware('permission:role-management-edit')
                ->name('update-role');
            Route::delete('/{role}', [AdminSettingsController::class, 'deleteRole'])
                ->middleware('permission:role-management-delete')
                ->name('delete-role');
            Route::put('/{role}/activate', [AdminSettingsController::class, 'activateRole'])
                ->middleware('permission:role-management-edit')
                ->name('activate-role');
            Route::put('/{role}/deactivate', [AdminSettingsController::class, 'deactivateRole'])
                ->middleware('permission:role-management-edit')
                ->name('deactivate-role');
        });
        
        // Permission routes
        Route::prefix('permissions')->group(function () {
            Route::post('/', [AdminSettingsController::class, 'storePermission'])
                ->middleware('permission:permission-management-create')
                ->name('store-permission');
            Route::put('/{permission}', [AdminSettingsController::class, 'updatePermission'])
                ->middleware('permission:permission-management-edit')
                ->name('update-permission');
            Route::delete('/{permission}', [AdminSettingsController::class, 'deletePermission'])
                ->middleware('permission:permission-management-delete')
                ->name('delete-permission');
            Route::put('/{permission}/activate', [AdminSettingsController::class, 'activatePermission'])
                ->middleware('permission:permission-management-edit')
                ->name('activate-permission');
            Route::put('/{permission}/deactivate', [AdminSettingsController::class, 'deactivatePermission'])
                ->middleware('permission:permission-management-edit')
                ->name('deactivate-permission');
            Route::post('/bulk-status', [AdminSettingsController::class, 'bulkPermissionStatus'])
                ->middleware('permission:permission-management-edit')
                ->name('bulk-permission-status');
            Route::post('/bulk-delete', [AdminSettingsController::class, 'bulkDeletePermissions'])
                ->middleware('permission:permission-management-delete')
                ->name('bulk-delete-permissions');
        });
        
        // Assignment routes
        Route::prefix('assignments')->group(function () {
            Route::post('/', [AdminSettingsController::class, 'storeAssignment'])
                ->middleware('permission:user-role-create')
                ->name('store-assignment');
            Route::put('/{user}', [AdminSettingsController::class, 'updateAssignment'])
                ->middleware('permission:user-role-edit')
                ->name('update-assignment');
            Route::delete('/{user}', [AdminSettingsController::class, 'deleteAssignment'])
                ->middleware('permission:user-role-delete')
                ->name('delete-assignment');
        });
        
        // Customer routes
        Route::prefix('customers')->group(function () {
            Route::post('/', [AdminSettingsController::class, 'storeCustomer'])
                ->middleware('permission:user-management-create')
                ->name('store-customer');
            Route::put('/{customer}', [AdminSettingsController::class, 'updateCustomer'])
                ->middleware('permission:user-management-edit')
                ->name('update-customer');
            Route::delete('/{customer}', [AdminSettingsController::class, 'deleteCustomer'])
                ->middleware('permission:user-management-delete')
                ->name('delete-customer');
            Route::put('/{customer}/activate', [AdminSettingsController::class, 'activateCustomer'])
                ->middleware('permission:user-management-edit')
                ->name('activate-customer');
            Route::put('/{customer}/deactivate', [AdminSettingsController::class, 'deactivateCustomer'])
                ->middleware('permission:user-management-edit')
                ->name('deactivate-customer');
            Route::post('/bulk-status', [AdminSettingsController::class, 'bulkCustomerStatus'])
                ->middleware('permission:user-management-edit')
                ->name('bulk-customer-status');
            Route::post('/{customer}/reset-password', [AdminSettingsController::class, 'resetCustomerPassword'])
                ->middleware('permission:user-management-edit')
                ->name('reset-customer-password');
            Route::post('/{customer}/password-history', [AdminSettingsController::class, 'getCustomerPasswordHistory'])
                ->middleware('permission:user-management-view')
                ->name('customer-password-history');
        });
        });

    // ========================================================================
    // RTV (RETURN TO VENDOR) MODULE ROUTES
    // ========================================================================
    // Purpose: RTV management pages
    // Usage: GET /RTV, GET /rtv/new, GET /rtv/{id}
    // Permissions: RTV - View, RTV - Create, RTV - Edit
    // ========================================================================
    Route::get('/RTV', [RTVController::class, 'index'])->name('rtv.index');
    
    Route::prefix('rtv')->group(function () {
        Route::get('/new', function () {
            $branches = [];
            $vendors = [];
            $materials = \App\Models\Material::select('material_name')
                ->distinct()
                ->orderBy('material_name')
                ->pluck('material_name')
                ->toArray();

            return Inertia::render('rtv/New', [
                'branches' => $branches,
                'vendors' => $vendors,
                'articleDescriptions' => $materials,
            ]);
        })->name('rtv.new');
        Route::post('/', [RTVController::class, 'store'])->name('rtv.store');
        Route::get('/{id}', [RTVController::class, 'show'])->name('rtv.view');
    });

    // ========================================================================
    // SO (SALES ORDER) MODULE ROUTES
    // ========================================================================
    // Purpose: Sales Order management pages
    // Usage: GET /SO, GET /SO/new, GET /SO/view/{id}
    // Permissions: SO - View, SO - Create, SO - Edit
    // ========================================================================
    Route::prefix('SO')->group(function () {
        Route::get('/', [SOController::class, 'index'])->name('so.index');
        Route::get('/new', function () {
            $customers = [];
            $paymentTerms = ['NET 30', 'NET 45', 'NET 60', 'NET 90'];
            
            return Inertia::render('so/New', [
                'customers' => $customers,
                'paymentTerms' => $paymentTerms,
            ]);
        })->name('so.new');
        Route::post('/', [SOController::class, 'store'])->name('so.store');
        Route::get('/view/{id}', [SOController::class, 'showConversionView'])->name('so.view-os');
        Route::get('/view-standard-order/{id}', [SOController::class, 'viewStandardOrder'])->name('so.view-standard-order');
        Route::post('/convert', [SOController::class, 'convert'])->name('so.convert');
    });

    // ========================================================================
    // ADD NEW MODULE ROUTES HERE
    // ========================================================================
    // 
    // STEP-BY-STEP GUIDE TO ADD NEW MODULE ROUTES:
    // 
    // 1. Import your controller at the top of this file:
    //    use App\Http\Controllers\YourModuleController;
    // 
    // 2. Add your routes inside this authenticated group (before the closing brace above):
    // 
    //    Route::prefix('your-module')->group(function () {
    //        // List page
    //        Route::get('/', [YourModuleController::class, 'index'])
    //            ->middleware('permission:your-module.view')
    //            ->name('your-module.index');
    //        
    //        // Create page
    //        Route::get('/new', [YourModuleController::class, 'create'])
    //            ->middleware('permission:your-module.create')
    //            ->name('your-module.create');
    //        
    //        // Store action
    //        Route::post('/', [YourModuleController::class, 'store'])
    //            ->middleware('permission:your-module.create')
    //            ->name('your-module.store');
    //        
    //        // View page
    //        Route::get('/{id}', [YourModuleController::class, 'show'])
    //            ->middleware('permission:your-module.view')
    //            ->name('your-module.show');
    //        
    //        // Edit page
    //        Route::get('/{id}/edit', [YourModuleController::class, 'edit'])
    //            ->middleware('permission:your-module.edit')
    //            ->name('your-module.edit');
    //        
    //        // Update action
    //        Route::put('/{id}', [YourModuleController::class, 'update'])
    //            ->middleware('permission:your-module.edit')
    //            ->name('your-module.update');
    //        
    //        // Delete action
    //        Route::delete('/{id}', [YourModuleController::class, 'destroy'])
    //            ->middleware('permission:your-module.delete')
    //            ->name('your-module.destroy');
    //    });
    // 
    // 3. For simple pages that just render a component, you can use:
    //    Route::get('/your-module', fn() => Inertia::render('YourModule/Index'))
    //        ->middleware('permission:your-module.view')
    //        ->name('your-module.index');
    // 
    // 4. Always add permission middleware to protect routes
    // 5. Use descriptive route names following the pattern: 'module.action'
    // 6. Follow RESTful conventions when possible
    // 7. Group related routes using Route::prefix()
    // 
    // IMPORTANT NOTES:
    // - Place specific routes BEFORE parameterized routes to avoid route conflicts
    //   Example: Route::get('/create') should come before Route::get('/{id}')
    // - Use Inertia::render() for page routes that render React/Vue components
    // - Use controller methods for routes with complex logic or data fetching
    // - Keep inline closures simple; move complex logic to controllers
    // 
});

require __DIR__.'/auth.php';
