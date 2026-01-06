<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SysUserController;
use App\Http\Controllers\UserManagementController;
use App\Http\Controllers\AdminSettingsController;
use App\Http\Controllers\DropdownController;
use App\Http\Controllers\FinancialRequestController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\BillingInfoController;
use App\Http\Controllers\StatementOfAccountController;
// ADD MISSING CONTROLLER IMPORTS
use App\Http\Controllers\CustomerDocumentController;
use App\Http\Controllers\GeneralInfoController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\OrderSlipController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Models\GeneralInfo;

Route::get('/', function () {
    return redirect()->route('login');
});


// API routes for dropdown data - ADD AUTHENTICATION AND PERMISSIONS
Route::middleware(['auth'])->group(function () {
    Route::get('/api/companies', [DropdownController::class, 'companies'])->middleware('permission:dropdowns.view');
    Route::get('/api/divisions', [DropdownController::class, 'divisions'])->middleware('permission:dropdowns.view');
    Route::get('/api/customer-groups', [DropdownController::class, 'customerGroups'])->middleware('permission:dropdowns.view');
    Route::get('/api/sales-offices', [DropdownController::class, 'salesOffices'])->middleware('permission:dropdowns.view');
    Route::get('/api/sales-groups', [DropdownController::class, 'salesGroups'])->middleware('permission:dropdowns.view');
    Route::get('/api/departments', [DropdownController::class, 'departments'])->middleware('permission:dropdowns.view');
    Route::get('/api/departments/by-company', [DropdownController::class, 'departmentsByCompany'])->middleware('permission:dropdowns.view');
    Route::get('/api/categories', [DropdownController::class, 'categories'])->middleware('permission:dropdowns.view');
    Route::get('/api/customer-types', [DropdownController::class, 'customerTypes'])->middleware('permission:dropdowns.view');
    Route::get('/api/mode-of-payments', [DropdownController::class, 'modeOfPayments'])->middleware('permission:dropdowns.view');
    Route::get('/api/requested-payment-terms', [DropdownController::class, 'requestedPaymentTerms'])->middleware('permission:dropdowns.view');
    Route::get('/api/requested-credit-lines', [DropdownController::class, 'requestedCreditLines'])->middleware('permission:dropdowns.view');
    Route::get('/api/price-groups', [DropdownController::class, 'priceGroups'])->middleware('permission:dropdowns.view');
    Route::get('/api/sales-agents', [DropdownController::class, 'salesAgents'])->middleware('permission:dropdowns.view');
    Route::get('/api/distribution-channels', [DropdownController::class, 'distributionChannels'])->middleware('permission:dropdowns.view');
    Route::get('/api/customer-statuses', [DropdownController::class, 'customerStatuses'])->middleware('permission:dropdowns.view');
    Route::get('/api/general-infos', [DropdownController::class, 'generalInfos'])->middleware('permission:dropdowns.view');
    Route::get('/api/dropdowns', [DropdownController::class, 'all'])->middleware('permission:dropdowns.view');
});

// ROUTES FOR DOCUMENTS - ADD AUTHENTICATION AND PERMISSIONS
Route::middleware(['auth'])->group(function () {
    Route::post('/api/customer-documents/upload', [CustomerDocumentController::class, 'store'])
        ->middleware('permission:customer-documents.create')
        ->name('customer-documents.upload');
    Route::get('/api/customer-documents/{id}/view', [CustomerDocumentController::class, 'view'])
        ->middleware('permission:customer-documents.view')
        ->name('customer-documents.view');
    Route::get('/api/customer-documents/{id}/download', [CustomerDocumentController::class, 'download'])
        ->middleware('permission:customer-documents.download')
        ->name('customer-documents.download');
    Route::get('/api/customer-documents/by-doc', [CustomerDocumentController::class, 'listByDocId'])
        ->middleware('permission:customer-documents.view')
        ->name('customer-documents.by-doc');
    Route::get('/api/customer-documents/find', [CustomerDocumentController::class, 'findByDocAndType'])
        ->middleware('permission:customer-documents.view')
        ->name('customer-documents.find');
});

// General Info API routes - ADD AUTHENTICATION AND PERMISSIONS
Route::middleware(['auth'])->prefix('api/general-info')->group(function () {
    Route::get('/', [GeneralInfoController::class, 'index'])->middleware('permission:general-info.view')->name('general-info.index');
    Route::post('/', [GeneralInfoController::class, 'store'])->middleware('permission:general-info.create')->name('general-info.store');
    Route::get('/search', [GeneralInfoController::class, 'search'])->middleware('permission:general-info.view')->name('general-info.search');
    Route::get('/doc/{docId}', [GeneralInfoController::class, 'getByDocId'])->middleware('permission:general-info.view')->name('general-info.by-doc-id');
    Route::get('/tin/{tin}', [GeneralInfoController::class, 'getByTin'])->middleware('permission:general-info.view')->name('general-info.by-tin');
    Route::get('/{generalInfo}', [GeneralInfoController::class, 'show'])->middleware('permission:general-info.view')->name('general-info.show');
    Route::put('/{generalInfo}', [GeneralInfoController::class, 'update'])->middleware('permission:general-info.edit')->name('general-info.update');
    Route::delete('/{generalInfo}', [GeneralInfoController::class, 'destroy'])->middleware('permission:general-info.delete')->name('general-info.destroy');
});

// Workflow API routes
Route::middleware(['auth'])->group(function () {
    Route::get('/api/customer-workflow/{docId}', [WorkflowController::class, 'customerHistory'])
        ->middleware('permission:customers.view')
        ->name('customer-workflow.history');
    Route::post('/api/workflow/action', [WorkflowController::class, 'action'])
        ->middleware('permission:customers.view')
        ->name('workflow.action');
});

// API routes for menu data
Route::middleware(['auth'])->group(function () {
    Route::get('/api/user-menu', [MenuController::class, 'getUserMenu'])->middleware('permission:menu.view');
});

// Temporary route for testing - remove auth requirement
Route::post('/disbursements/comprehensive', [FinancialRequestController::class, 'storeComprehensive'])->name('disbursements.store.comprehensive');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');
    
    Route::get('/customers/new', function () {
        return Inertia::render('Customers/New');
    })->middleware('permission:customers.create')->name('customers.new');
    
    Route::get('/customers', function () {
        $user = auth()->user();
        $userIdentifiers = [
            $user->username ?? '',
            $user->display_name ?? '',
            $user->user_firstname ?? '',
            $user->user_lastname ?? '',
            trim(($user->user_firstname ?? '') . ' ' . ($user->user_lastname ?? '')),
        ];
        $userIdentifiers = array_filter($userIdentifiers);

        $generalInfos = GeneralInfo::select('*')
            ->where(function ($query) use ($userIdentifiers) {
                foreach ($userIdentifiers as $identifier) {
                    $query->orWhere('created_by', $identifier);
                }
            })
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
    })->middleware('permission:customers.view')->name('customers');

    // Customer Approval routes
    // Approver list page - show requests where current user is an approver (pending, approved, rejected)
    Route::get('/customer-approver', function () {
        $user = auth()->user();
        $currentUsername = trim((string)($user->username ?? ''));
        
        if (empty($currentUsername)) {
            $generalInfos = GeneralInfo::whereRaw('1 = 0') // Return empty result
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
            // Get workflow type ID for CSTMR
            $workflowType = DB::table('work_flow_type')
                ->where('type_code', 'CSTMR')
                ->where('is_active', 1)
                ->first();
            
            // Find all doc_numbers where current user is an approver (sequence >= 2)
            // This includes pending, approved, and rejected documents
            $workflowDocs = DB::table('work_flow_process')
                ->select('doc_number', 'status')
                ->where(function ($q) use ($workflowType) {
                    $q->where('doc_type', 'CSTMR');
                    if ($workflowType) {
                        $q->orWhere('work_flow_type_id', $workflowType->id);
                    }
                })
                ->where('actor_id', $currentUsername) // Strict match: actor_id must equal username
                ->where('sequence', '>=', 2) // Only approvers, not requestors
                ->get();

            // Group by doc_number and determine the user's action status
            $docStatusMap = [];
            foreach ($workflowDocs as $doc) {
                $docNumber = $doc->doc_number;
                $status = strtoupper(trim($doc->status ?? ''));
                
                // Determine if user approved, rejected, or pending
                if (strpos($status, 'APPROVED') !== false || $status === 'DONE') {
                    $docStatusMap[$docNumber] = 'approved';
                } elseif (strpos($status, 'DECLINED') !== false || strpos($status, 'REJECTED') !== false) {
                    $docStatusMap[$docNumber] = 'rejected';
                } elseif (strpos($status, 'WAITING') !== false) {
                    // Only set as pending if not already set to approved/rejected
                    if (!isset($docStatusMap[$docNumber])) {
                        $docStatusMap[$docNumber] = 'pending';
                    }
                }
            }

            // Get all unique doc_numbers
            $allDocNumbers = array_keys($docStatusMap);

            if (empty($allDocNumbers)) {
                $generalInfos = GeneralInfo::whereRaw('1 = 0')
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
                $generalInfos = GeneralInfo::select('*')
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

                // Add workflow status to each customer
                $generalInfos = $generalInfos->map(function ($customer) use ($docStatusMap) {
                    $customer->workflow_status = $docStatusMap[$customer->doc_id] ?? 'pending';
                    return $customer;
                });

                // Convert to paginated format manually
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

    // Approver detail page by Doc ID
    Route::get('/approval/{docId}', function ($docId) {
        $customer = GeneralInfo::where('doc_id', $docId)
            ->with('statusRelation')
            ->firstOrFail();

        return Inertia::render('Approver/View', [
            'customer' => $customer,
        ]);
    })->middleware('permission:Customer Approval - View')->name('approver.view');

    Route::get('/customers/{docId}', function ($docId) {
        $customer = GeneralInfo::where('doc_id', $docId)
            ->with('statusRelation')
            ->firstOrFail();
    
        return Inertia::render('Customers/View', [
            'customer' => $customer,
        ]);
    })->middleware('permission:customers.view')->name('customers.view');


    // Order Slip routes
    Route::get('/OrderSlip', [OrderSlipController::class, 'index'])->middleware('permission:Order Slip - View')->name('order-slips.index');
    Route::get('/order-slips', [OrderSlipController::class, 'index'])->middleware('permission:Order Slip - View')->name('order-slips');

    Route::get('/order-slips/new', function () {
        // Get branches and vendors for dropdown - replace with actual queries later
        $branches = []; // Replace with: Branch::select('id', 'name')->get();
        $vendors = []; // Replace with: Vendor::select('id', 'code', 'name')->get();
        
        // Fetch materials and get unique material_name values
        $materials = \App\Models\Material::select('material_name')
            ->distinct()
            ->orderBy('material_name')
            ->pluck('material_name')
            ->toArray();
        
        return Inertia::render('OrderSlip/New', [
            'branches' => $branches,
            'vendors' => $vendors,
            'articleDescriptions' => $materials, // Pass materials as articleDescriptions for backward compatibility
        ]);
    })->middleware('permission:Order Slip - Create')->name('order-slips.new');

    Route::post('/order-slips', [OrderSlipController::class, 'store'])->middleware('permission:Order Slip - Create')->name('order-slips.store');

    Route::get('/order-slips/{id}', [OrderSlipController::class, 'show'])->middleware('permission:Order Slip - View')->name('order-slips.view');
    Route::put('/api/order-slips/{orderSlip}', [OrderSlipController::class, 'update'])->middleware('permission:Order Slip - Edit')->name('order-slips.update');
    Route::put('/api/order-slips/{orderSlip}/cancel', [OrderSlipController::class, 'cancel'])->middleware('permission:Order Slip - Delete')->name('order-slips.cancel');
  
    // Order Approval routes
    Route::get('/OrderSlipApproval', function () {
        return Inertia::render('OrderSlipApproval/Index', [
            'orderSlips' => [],
            'pagination' => [
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => 15,
                'total' => 0,
            ],
        ]);
    })->middleware('permission:Order Approval - View')->name('order-slips-approval.index');

    Route::get('/order-approval', function () {
        return Inertia::render('OrderSlipApproval/Index', [
            'orderSlips' => [],
            'pagination' => [
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => 15,
                'total' => 0,
            ],
        ]);
    })->middleware('permission:Order Approval - View')->name('order-approval.index');

    Route::get('/order-slips/approval', function () {
        return Inertia::render('OrderSlipApproval/Index', [
            'orderSlips' => [],
            'pagination' => [
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => 15,
                'total' => 0,
            ],
        ]);
    })->middleware('permission:Order Approval - View')->name('order-slips.approval');

    Route::get('/order-approval/{id}', function ($id) {
        // Dummy order slip matching NewOrderSlip.jsx fields
        $orderSlip = [
            'id' => (int) $id,
            'branch' => 'SVI AURA PREMIERE',
            'seriesNumber' => '08',
            'vendorCode' => '200508',
            'vendorName' => "CARMEN'S BEST",
            'deliveryDate' => date('Y-m-d', strtotime('+2 days')),
            'datePrepared' => date('Y-m-d'),
            'articles' => [
                [
                    'articleNo' => 'IC-001',
                    'articleDescription' => 'Vanilla Ice Cream 1L',
                    'endingInvtyQty' => '5',
                    'endingInvtyUom' => 'pc',
                    'salesOrderQty' => '12',
                    'salesOrderUom' => 'pc',
                ],
                [
                    'articleNo' => 'IC-002',
                    'articleDescription' => 'Chocolate Ice Cream 1L',
                    'endingInvtyQty' => '3',
                    'endingInvtyUom' => 'pc',
                    'salesOrderQty' => '10',
                    'salesOrderUom' => 'pc',
                ],
            ],
            'preparedByName' => 'Antene Pund',
            'preparedByRole' => 'SC/Merchandiser',
            'checkedByName' => 'RELAN B. DIAMANTE',
            'checkedByRole' => 'Selling Supervisor',
            'approvedByName' => 'TERESA EBREO',
            'approvedByRole' => 'Store Manager /ASM',
            'receivedByRole' => 'RDU Checker',
        ];

        return Inertia::render('OrderSlipApproval/View', [
            'orderSlip' => $orderSlip,
        ]);
    })->middleware('permission:Order Approval - View')->name('order-approval.view');

    Route::get('/order-slips/approval/{id}', function ($id) {
        // Dummy order slip matching NewOrderSlip.jsx fields
        $orderSlip = [
            'id' => (int) $id,
            'branch' => 'SVI AURA PREMIERE',
            'seriesNumber' => '08',
            'vendorCode' => '200508',
            'vendorName' => "CARMEN'S BEST",
            'deliveryDate' => date('Y-m-d', strtotime('+2 days')),
            'datePrepared' => date('Y-m-d'),
            'articles' => [
                [
                    'articleNo' => 'IC-001',
                    'articleDescription' => 'Vanilla Ice Cream 1L',
                    'endingInvtyQty' => '5',
                    'endingInvtyUom' => 'pc',
                    'salesOrderQty' => '12',
                    'salesOrderUom' => 'pc',
                ],
                [
                    'articleNo' => 'IC-002',
                    'articleDescription' => 'Chocolate Ice Cream 1L',
                    'endingInvtyQty' => '3',
                    'endingInvtyUom' => 'pc',
                    'salesOrderQty' => '10',
                    'salesOrderUom' => 'pc',
                ],
            ],
            'preparedByName' => 'Antene Pund',
            'preparedByRole' => 'SC/Merchandiser',
            'checkedByName' => 'RELAN B. DIAMANTE',
            'checkedByRole' => 'Selling Supervisor',
            'approvedByName' => 'TERESA EBREO',
            'approvedByRole' => 'Store Manager /ASM',
            'receivedByRole' => 'RDU Checker',
        ];

        return Inertia::render('OrderSlipApproval/View', [
            'orderSlip' => $orderSlip,
        ]);
    })->middleware('permission:Order Approval - View')->name('order-slips.approval.view');

    Route::get('/disbursements', [FinancialRequestController::class, 'index'])->middleware('permission:disbursement.view')->name('disbursements');
    Route::get('/disbursements/new', function () {
        return Inertia::render('Disbursement/New');
    })->middleware('permission:disbursement.create')->name('disbursements.new');
    Route::post('/disbursements', [FinancialRequestController::class, 'store'])->middleware('permission:disbursement.create')->name('disbursements.store');
    Route::get('/disbursements/view/{token}', [FinancialRequestController::class, 'showByToken'])->middleware('permission:disbursement.view')->name('disbursements.show.token');
    Route::get('/disbursements/edit/{token}', [FinancialRequestController::class, 'editByToken'])->middleware('permission:disbursement.edit')->name('disbursements.edit.token');
    Route::put('/disbursements/update/{token}', [FinancialRequestController::class, 'updateByToken'])->middleware('permission:disbursement.edit')->name('disbursements.update.token');

    // Financial Request Print/Download API routes
    Route::get('/api/financial-requests/print', [FinancialRequestController::class, 'print'])->middleware('permission:disbursement.view')->name('financial-requests.print');
    Route::get('/api/financial-requests/download', [FinancialRequestController::class, 'download'])->middleware('permission:disbursement.view')->name('financial-requests.download');

    // statement-of-account routes
    Route::get('/statement-of-account', [StatementOfAccountController::class, 'index'])
        ->middleware('permission:statement-of-account.view,billing-info.view')
        ->name('statement-of-account.index');
    Route::get('/statement-of-account/archived', [StatementOfAccountController::class, 'archived'])
        ->middleware('permission:statement-of-account.view,billing-info.view')
        ->name('statement-of-account.archived');
    Route::get('/statement-of-account/print', [StatementOfAccountController::class, 'print'])
        ->middleware('permission:statement-of-account.view,billing-info.view')
        ->name('statement-of-account.print');
    Route::get('/statement-of-account/{id}/print', [StatementOfAccountController::class, 'print'])
        ->middleware('permission:statement-of-account.view,billing-info.view')
        ->name('statement-of-account.print.id');
    Route::get('/statement-of-account/{id}', [StatementOfAccountController::class, 'show'])
        ->middleware('permission:statement-of-account.view,billing-info.view')
        ->name('statement-of-account.show');
    Route::post('/statement-of-account/{id}/mark-paid', [StatementOfAccountController::class, 'markAsPaid'])
        ->middleware('permission:statement-of-account.edit,billing-info.edit')
        ->name('statement-of-account.mark-paid');
    Route::post('/statement-of-account/{id}/archive', [StatementOfAccountController::class, 'archive'])
        ->middleware('permission:statement-of-account.edit,billing-info.edit')
        ->name('statement-of-account.archive');

    // billing-info routes
    Route::get('/billing-info', [BillingInfoController::class, 'index'])->middleware('permission:billing-info.view')->name('billing-info.index');
    Route::post('/billing-info/upload', [BillingInfoController::class, 'upload'])->middleware('permission:billing-info.create')->name('billing-info.upload');
    Route::get('/billing-info/{id}', [BillingInfoController::class, 'show'])->middleware('permission:billing-info.view')->name('billing-info.show');
    Route::get('/billing-info/{id}/print', [BillingInfoController::class, 'print'])->middleware('permission:billing-info.view')->name('billing-info.print');
    Route::get('/billing-info/{id}/download', [BillingInfoController::class, 'download'])->middleware('permission:billing-info.view')->name('billing-info.download');
    
    Route::get('/settings', function () {
        return Inertia::render('Settings');
    })->name('settings');

    // Admin Settings - Consolidated module for Users, Roles, Permissions, and Assignments
    Route::middleware(['auth', 'web'])->prefix('admin-settings')->name('admin-settings.')->group(function () {
        Route::get('/', [AdminSettingsController::class, 'index'])->middleware('permission:user-management-view,role-management-view,permission-management-view,user-role-view')->name('index');
        
        // User routes
        Route::post('/users', [AdminSettingsController::class, 'storeUser'])->middleware('permission:user-management-create')->name('store-user');
        Route::put('/users/{user}', [AdminSettingsController::class, 'updateUser'])->middleware('permission:user-management-edit')->name('update-user');
        Route::delete('/users/{user}', [AdminSettingsController::class, 'deleteUser'])->middleware('permission:user-management-delete')->name('delete-user');
        Route::put('/users/{user}/activate', [AdminSettingsController::class, 'activateUser'])->middleware('permission:user-management-edit')->name('activate-user');
        Route::put('/users/{user}/deactivate', [AdminSettingsController::class, 'deactivateUser'])->middleware('permission:user-management-edit')->name('deactivate-user');
        Route::post('/users/bulk-status', [AdminSettingsController::class, 'bulkUserStatus'])->middleware('permission:user-management-edit')->name('bulk-user-status');
        
        // Role routes
        Route::post('/roles', [AdminSettingsController::class, 'storeRole'])->middleware('permission:role-management-create')->name('store-role');
        Route::put('/roles/{role}', [AdminSettingsController::class, 'updateRole'])->middleware('permission:role-management-edit')->name('update-role');
        Route::delete('/roles/{role}', [AdminSettingsController::class, 'deleteRole'])->middleware('permission:role-management-delete')->name('delete-role');
        Route::put('/roles/{role}/activate', [AdminSettingsController::class, 'activateRole'])->middleware('permission:role-management-edit')->name('activate-role');
        Route::put('/roles/{role}/deactivate', [AdminSettingsController::class, 'deactivateRole'])->middleware('permission:role-management-edit')->name('deactivate-role');
        
        // Permission routes
        Route::post('/permissions', [AdminSettingsController::class, 'storePermission'])->middleware('permission:permission-management-create')->name('store-permission');
        Route::put('/permissions/{permission}', [AdminSettingsController::class, 'updatePermission'])->middleware('permission:permission-management-edit')->name('update-permission');
        Route::delete('/permissions/{permission}', [AdminSettingsController::class, 'deletePermission'])->middleware('permission:permission-management-delete')->name('delete-permission');
        Route::put('/permissions/{permission}/activate', [AdminSettingsController::class, 'activatePermission'])->middleware('permission:permission-management-edit')->name('activate-permission');
        Route::put('/permissions/{permission}/deactivate', [AdminSettingsController::class, 'deactivatePermission'])->middleware('permission:permission-management-edit')->name('deactivate-permission');
        Route::post('/permissions/bulk-status', [AdminSettingsController::class, 'bulkPermissionStatus'])->middleware('permission:permission-management-edit')->name('bulk-permission-status');
        Route::post('/permissions/bulk-delete', [AdminSettingsController::class, 'bulkDeletePermissions'])->middleware('permission:permission-management-delete')->name('bulk-delete-permissions');
        
        // Assignment routes
        Route::post('/assignments', [AdminSettingsController::class, 'storeAssignment'])->middleware('permission:user-role-create')->name('store-assignment');
        Route::put('/assignments/{user}', [AdminSettingsController::class, 'updateAssignment'])->middleware('permission:user-role-edit')->name('update-assignment');
        Route::delete('/assignments/{user}', [AdminSettingsController::class, 'deleteAssignment'])->middleware('permission:user-role-delete')->name('delete-assignment');
    });

    // User Management routes
    // User Management accepts multiple permission name variants
    Route::get('/user-management', [UserManagementController::class, 'index'])->middleware('permission:user-management-view,user.management.view,user_management.view,User Management - View')->name('user-management.index');
    // Place specific routes BEFORE parameterized routes to avoid collisions
    Route::get('/user-management/create', [UserManagementController::class, 'create'])->middleware('permission:user-management-create,user.management.create,user_management.create,User Management - Create')->name('user-management.create');
    Route::get('/user-management/{user}', [UserManagementController::class, 'show'])->middleware('permission:user-management-view,user.management.view,user_management.view,User Management - View')->name('user-management.show');
    // Page routes for create/edit
    Route::get('/user-management/{user}/edit', [UserManagementController::class, 'edit'])->middleware('permission:user-management-edit,user.management.edit,user_management.edit,User Management - Edit')->name('user-management.edit');
    // Actions
    Route::post('/users', [UserManagementController::class, 'store'])->middleware('permission:user-management-create,user.management.create,user_management.create,User Management - Create')->name('users.store');
    Route::put('/users/{user}', [UserManagementController::class, 'update'])->middleware('permission:user-management-edit,user.management.edit,user_management.edit,User Management - Edit')->name('users.update');
    Route::put('/users/{user}/activate', [UserManagementController::class, 'activate'])->middleware('permission:user-management-edit,user.management.edit,user_management.edit,User Management - Edit')->name('users.activate');
    Route::put('/users/{user}/deactivate', [UserManagementController::class, 'deactivate'])->middleware('permission:user-management-edit,user.management.edit,user_management.edit,User Management - Edit')->name('users.deactivate');
    Route::delete('/users/{user}', [UserManagementController::class, 'destroy'])->middleware('permission:user-management-delete,user.management.delete,user_management.delete,User Management - Delete')->name('users.destroy');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// SysUser API routes - ADD AUTHENTICATION AND PERMISSIONS
Route::middleware(['auth'])->prefix('api/sys-users')->group(function () {
    Route::get('/', [SysUserController::class, 'index'])->middleware('permission:sys-users.view')->name('sys-users.index');
    Route::post('/', [SysUserController::class, 'store'])->middleware('permission:sys-users.create')->name('sys-users.store');
    Route::get('/search', [SysUserController::class, 'search'])->middleware('permission:sys-users.view')->name('sys-users.search');
    Route::get('/company/{companyId}', [SysUserController::class, 'byCompany'])->middleware('permission:sys-users.view')->name('sys-users.by-company');
    Route::get('/status/{status}', [SysUserController::class, 'byStatus'])->middleware('permission:sys-users.view')->name('sys-users.by-status');
    Route::get('/{sysUser}', [SysUserController::class, 'show'])->middleware('permission:sys-users.view')->name('sys-users.show');
    Route::put('/{sysUser}', [SysUserController::class, 'update'])->middleware('permission:sys-users.edit')->name('sys-users.update');
    Route::delete('/{sysUser}', [SysUserController::class, 'destroy'])->middleware('permission:sys-users.delete')->name('sys-users.destroy');
});

// Role Management routes
Route::middleware(['auth', 'web', 'permission:role-management-view'])->prefix('role-management')->name('role-management.')->group(function () {
    Route::get('/', [App\Http\Controllers\RoleManagementController::class, 'index'])->name('index');
    Route::get('/create', [App\Http\Controllers\RoleManagementController::class, 'create'])->middleware('permission:role-management-create')->name('create');
    Route::post('/', [App\Http\Controllers\RoleManagementController::class, 'store'])->middleware('permission:role-management-create')->name('store');
    Route::get('/{role}', [App\Http\Controllers\RoleManagementController::class, 'show'])->name('show');
    Route::get('/{role}/edit', [App\Http\Controllers\RoleManagementController::class, 'edit'])->middleware('permission:role-management-edit')->name('edit');
    Route::put('/{role}', [App\Http\Controllers\RoleManagementController::class, 'update'])->middleware('permission:role-management-edit')->name('update');
    Route::delete('/{role}', [App\Http\Controllers\RoleManagementController::class, 'destroy'])->middleware('permission:role-management-delete')->name('destroy');
    Route::post('/{role}/activate', [App\Http\Controllers\RoleManagementController::class, 'activate'])->middleware('permission:role-management-edit')->name('activate');
    Route::post('/{role}/deactivate', [App\Http\Controllers\RoleManagementController::class, 'deactivate'])->middleware('permission:role-management-edit')->name('deactivate');
});

// Permission Management routes
Route::middleware(['auth', 'web', 'permission:permission-management-view'])->prefix('permission-management')->name('permission-management.')->group(function () {
    Route::get('/', [App\Http\Controllers\PermissionManagementController::class, 'index'])->name('index');
    Route::get('/create', [App\Http\Controllers\PermissionManagementController::class, 'create'])->middleware('permission:permission-management-create')->name('create');
    Route::post('/', [App\Http\Controllers\PermissionManagementController::class, 'store'])->middleware('permission:permission-management-create')->name('store');
    Route::get('/{permission}', [App\Http\Controllers\PermissionManagementController::class, 'show'])->name('show');
    Route::get('/{permission}/edit', [App\Http\Controllers\PermissionManagementController::class, 'edit'])->middleware('permission:permission-management-edit')->name('edit');
    Route::put('/{permission}', [App\Http\Controllers\PermissionManagementController::class, 'update'])->middleware('permission:permission-management-edit')->name('update');
    Route::delete('/{permission}', [App\Http\Controllers\PermissionManagementController::class, 'destroy'])->middleware('permission:permission-management-delete')->name('destroy');
    Route::post('/{permission}/activate', [App\Http\Controllers\PermissionManagementController::class, 'activate'])->middleware('permission:permission-management-edit')->name('activate');
    Route::post('/{permission}/deactivate', [App\Http\Controllers\PermissionManagementController::class, 'deactivate'])->middleware('permission:permission-management-edit')->name('deactivate');
});

// User Role Management routes
// Accept multiple variants of permission names (slug/dot/dash/CRUD)
Route::middleware(['auth', 'web', 'permission:user-role-view,user-roles-view,user_roles.view,User Roles - View'])->prefix('user-role')->name('user-role.')->group(function () {
    Route::get('/', [App\Http\Controllers\UserRoleController::class, 'index'])->name('index');
    Route::get('/create', [App\Http\Controllers\UserRoleController::class, 'create'])->middleware('permission:user-role-create,user-roles-create,user_roles.create,User Roles - Create')->name('create');
    Route::post('/', [App\Http\Controllers\UserRoleController::class, 'store'])->middleware('permission:user-role-create,user-roles-create,user_roles.create,User Roles - Create')->name('store');
    Route::get('/{user}/edit', [App\Http\Controllers\UserRoleController::class, 'edit'])->middleware('permission:user-role-edit,user-roles-edit,user_roles.edit,User Roles - Edit')->name('edit');
    Route::put('/{user}', [App\Http\Controllers\UserRoleController::class, 'update'])->middleware('permission:user-role-edit,user-roles-edit,user_roles.edit,User Roles - Edit')->name('update');
    Route::delete('/{user}', [App\Http\Controllers\UserRoleController::class, 'destroy'])->middleware('permission:user-role-delete,user-roles-delete,user_roles.delete,User Roles - Delete')->name('destroy');
    Route::get('/users/by-company/{companyId}', [App\Http\Controllers\UserRoleController::class, 'getUsersByCompany'])->name('users.by-company');
    Route::get('/users/{user}/roles', [App\Http\Controllers\UserRoleController::class, 'getUserRoles'])->name('users.roles');
});

require __DIR__.'/auth.php';

