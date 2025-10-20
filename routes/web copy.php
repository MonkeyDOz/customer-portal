<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SysUserController;
use App\Http\Controllers\DropdownController;
use App\Http\Controllers\FinancialRequestController;
use App\Http\Controllers\GeneralInfoController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\CustomerDocumentController;
// routes/web.php

Route::post('/api/customer-documents/upload', [CustomerDocumentController::class, 'store'])
    ->name('customer-documents.upload');

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// API routes for dropdown data
Route::get('/api/companies', [DropdownController::class, 'companies']);
Route::get('/api/divisions', [DropdownController::class, 'divisions']);
Route::get('/api/customer-groups', [DropdownController::class, 'customerGroups']);
Route::get('/api/sales-offices', [DropdownController::class, 'salesOffices']);
Route::get('/api/sales-groups', [DropdownController::class, 'salesGroups']);
Route::get('/api/price-groups', [DropdownController::class, 'priceGroups']);
Route::get('/api/sales-agents', [DropdownController::class, 'salesAgents']);
Route::get('/api/customer-types', [DropdownController::class, 'customerTypes']);
Route::get('/api/mode-of-payments', [DropdownController::class, 'modeOfPayments']);
Route::get('/api/requested-payment-terms', [DropdownController::class, 'requestedPaymentTerms']); 
Route::get('/api/requested-credit-lines', [DropdownController::class, 'requestedCreditLines']);
Route::get('/api/departments', [DropdownController::class, 'departments']);
Route::get('/api/departments/by-company', [DropdownController::class, 'departmentsByCompany']);
Route::get('/api/categories', [DropdownController::class, 'categories']);
Route::get('/api/dropdowns', [DropdownController::class, 'all']);
Route::get('/api/general-infos', [DropdownController::class, 'generalInfos']);
Route::get('/api/distribution-channels', [DropdownController::class, 'distributionChannels']);
Route::post('/api/customer-documents', [CustomerDocumentController::class, 'store'])->name('customer-documents.store');


// ROUTES FOR DOCUMENTS
Route::post('/api/customer-documents/upload', [CustomerDocumentController::class, 'store'])
    ->name('customer-documents.upload');
Route::get('/api/customer-documents/{id}/view', [CustomerDocumentController::class, 'view'])
    ->name('customer-documents.view');
Route::get('/api/customer-documents/{id}/download', [CustomerDocumentController::class, 'download'])
    ->name('customer-documents.download');
Route::get('/api/customer-documents/by-doc', [CustomerDocumentController::class, 'listByDocId'])
    ->name('customer-documents.by-doc');
Route::get('/api/customer-documents/find', [CustomerDocumentController::class, 'findByDocAndType'])
    ->name('customer-documents.find');


// General Info API routes
Route::prefix('api/general-info')->group(function () {
    Route::get('/', [GeneralInfoController::class, 'index'])->name('general-info.index');
    Route::post('/', [GeneralInfoController::class, 'store'])->name('general-info.store');
    Route::get('/search', [GeneralInfoController::class, 'search'])->name('general-info.search');
    Route::get('/doc/{docId}', [GeneralInfoController::class, 'getByDocId'])->name('general-info.by-doc-id');
    Route::get('/tin/{tin}', [GeneralInfoController::class, 'getByTin'])->name('general-info.by-tin');
    Route::get('/{generalInfo}', [GeneralInfoController::class, 'show'])->name('general-info.show');
    Route::put('/{generalInfo}', [GeneralInfoController::class, 'update'])->name('general-info.update');
    Route::delete('/{generalInfo}', [GeneralInfoController::class, 'destroy'])->name('general-info.destroy');
});


// Temporary route for testing - remove auth requirement
Route::post('/disbursements/comprehensive', [FinancialRequestController::class, 'storeComprehensive'])->name('disbursements.store.comprehensive');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard', [
            'auth' => [
                'user' => [
                    'id' => auth()->user()->id,
                    'name' => auth()->user()->display_name,
                    'email' => auth()->user()->email,
                    'username' => auth()->user()->username,
                    'photo' => auth()->user()->photo,
                    'status' => auth()->user()->status,
                    'companyid' => auth()->user()->companyid,
                ]
            ]
        ]);
    })->name('dashboard');
    
    Route::get('/customers', function () {
        $generalInfos = \App\Models\GeneralInfo::getForListing();
        
        return Inertia::render('Customers', [
            'auth' => [
                'user' => [
                    'id' => auth()->user()->id,
                    'name' => auth()->user()->display_name,
                    'email' => auth()->user()->email,
                    'username' => auth()->user()->username,
                    'photo' => auth()->user()->photo,
                    'status' => auth()->user()->status,
                    'companyid' => auth()->user()->companyid,
                ]
            ],
            'customers' => $generalInfos->items(),
            'pagination' => [
                'current_page' => $generalInfos->currentPage(),
                'last_page' => $generalInfos->lastPage(),
                'per_page' => $generalInfos->perPage(),
                'total' => $generalInfos->total(),
            ]
        ]);
    })->name('customers');
    
    Route::get('/customers/new', function () {
        return Inertia::render('Customers/New', [
            'auth' => [
                'user' => [
                    'id' => auth()->user()->id,
                    'name' => auth()->user()->display_name,
                    'email' => auth()->user()->email,
                    'username' => auth()->user()->username,
                    'photo' => auth()->user()->photo,
                    'status' => auth()->user()->status,
                    'companyid' => auth()->user()->companyid,
                ]
            ]
        ]);
    })->name('customers.new');

        Route::get('/disbursements', [FinancialRequestController::class, 'index'])->name('disbursements');
        Route::get('/disbursements/new', function () {
            return Inertia::render('Disbursement/New', [
                'auth' => [
                    'user' => [
                        'id' => auth()->user()->id,
                        'name' => auth()->user()->display_name,
                        'email' => auth()->user()->email,
                        'username' => auth()->user()->username,
                        'photo' => auth()->user()->photo,
                        'status' => auth()->user()->status,
                        'companyid' => auth()->user()->companyid,
                    ]
                ]
            ]);
        })->name('disbursements.new');
        Route::post('/disbursements', [FinancialRequestController::class, 'store'])->name('disbursements.store');
        Route::get('/disbursements/view/{token}', [FinancialRequestController::class, 'showByToken'])->name('disbursements.show.token');
        Route::get('/disbursements/edit/{token}', [FinancialRequestController::class, 'editByToken'])->name('disbursements.edit.token');
        Route::put('/disbursements/update/{token}', [FinancialRequestController::class, 'updateByToken'])->name('disbursements.update.token');
    
        // Financial Request Print/Download API routes
        Route::get('/api/financial-requests/print', [FinancialRequestController::class, 'print'])->name('financial-requests.print');
        Route::get('/api/financial-requests/download', [FinancialRequestController::class, 'download'])->name('financial-requests.download');
    });
    
    
    
    Route::get('/settings', function () {
        return Inertia::render('Settings', [
            'auth' => [
                'user' => [
                    'id' => auth()->user()->id,
                    'name' => auth()->user()->display_name,
                    'email' => auth()->user()->email,
                    'username' => auth()->user()->username,
                    'photo' => auth()->user()->photo,
                    'status' => auth()->user()->status,
                    'companyid' => auth()->user()->companyid,
                ]
            ]
        ]);
    })->name('settings');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// SysUser API routes
Route::prefix('api/sys-users')->group(function () {
    Route::get('/', [SysUserController::class, 'index'])->name('sys-users.index');
    Route::post('/', [SysUserController::class, 'store'])->name('sys-users.store');
    Route::get('/search', [SysUserController::class, 'search'])->name('sys-users.search');
    Route::get('/company/{companyId}', [SysUserController::class, 'byCompany'])->name('sys-users.by-company');
    Route::get('/status/{status}', [SysUserController::class, 'byStatus'])->name('sys-users.by-status');
    Route::get('/{sysUser}', [SysUserController::class, 'show'])->name('sys-users.show');
    Route::put('/{sysUser}', [SysUserController::class, 'update'])->name('sys-users.update');
    Route::delete('/{sysUser}', [SysUserController::class, 'destroy'])->name('sys-users.destroy');
});

require __DIR__.'/auth.php';

// Replace the existing customers view route with this one that uses doc_id
Route::get('/customers/{docId}', function ($docId) {
    $customer = \App\Models\GeneralInfo::where('doc_id', $docId)
        ->with('statusRelation') // Add this line to load the status relationship
        ->firstOrFail();
    
    return Inertia::render('Customers/View', [
        'auth' => [
            'user' => [
                'id' => auth()->user()->id,
                'name' => auth()->user()->display_name,
                'email' => auth()->user()->email,
                'username' => auth()->user()->username,
                'photo' => auth()->user()->photo,
                'status' => auth()->user()->status,
                'companyid' => auth()->user()->companyid,
            ]
        ],
        'customer' => $customer
    ]);
})->name('customers.view');

Route::get('/approval/{docId}', function ($docId) {
    $customer = \App\Models\GeneralInfo::where('doc_id', $docId)
        ->with('statusRelation')
        ->firstOrFail();

    return Inertia::render('Approver/View', [
        'auth' => [
            'user' => [
                'id' => auth()->user()->id,
                'name' => auth()->user()->display_name,
                'email' => auth()->user()->email,
                'username' => auth()->user()->username,
                'photo' => auth()->user()->photo,
                'status' => auth()->user()->status,
                'companyid' => auth()->user()->companyid,
            ]
        ],
        'customer' => $customer
    ]);
})->name('approval.view');

Route::get('/approval', function () {
    $generalInfos = \App\Models\GeneralInfo::getForListing();

    return Inertia::render('Approval', [
        'auth' => [
            'user' => [
                'id' => auth()->user()->id,
                'name' => auth()->user()->display_name,
                'email' => auth()->user()->email,
                'username' => auth()->user()->username,
                'photo' => auth()->user()->photo,
                'status' => auth()->user()->status,
                'companyid' => auth()->user()->companyid,
            ]
        ],
        'customers' => $generalInfos->items(),
        'pagination' => [
            'current_page' => $generalInfos->currentPage(),
            'last_page' => $generalInfos->lastPage(),
            'per_page' => $generalInfos->perPage(),
            'total' => $generalInfos->total(),
        ]
    ]);
})->name('approval');

// Add these routes after the existing customer-documents routes
Route::get('/api/customer-documents/{id}/view', [CustomerDocumentController::class, 'view'])
    ->name('customer-documents.view');
Route::get('/api/customer-documents/{id}/download', [CustomerDocumentController::class, 'download'])
    ->name('customer-documents.download');

