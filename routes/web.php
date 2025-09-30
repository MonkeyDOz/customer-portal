<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SysUserController;
use App\Http\Controllers\DropdownController;
use App\Http\Controllers\FinancialRequestController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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
Route::get('/api/departments', [DropdownController::class, 'departments']);
Route::get('/api/departments/by-company', [DropdownController::class, 'departmentsByCompany']);
Route::get('/api/categories', [DropdownController::class, 'categories']);
Route::get('/api/dropdowns', [DropdownController::class, 'all']);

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

