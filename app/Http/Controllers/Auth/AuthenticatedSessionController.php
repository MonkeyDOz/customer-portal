<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\RolePermissionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    protected $rolePermissionService;

    public function __construct(RolePermissionService $rolePermissionService)
    {
        $this->rolePermissionService = $rolePermissionService;
    }
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        // Clear sidebar and menu caches after successful login
        $this->clearSidebarCache($request->user());

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        // Use relative route to respect sub-path deployments
        return redirect()->to(route('login', [], false));
    }

    /**
     * Clear sidebar and menu caches after login
     */
    private function clearSidebarCache($user)
    {
        if (!$user) {
            return;
        }

        \Log::info('Clearing sidebar cache after login for user: ' . $user->username);

        // Clear user permission cache
        $user->clearPermissionCache();

        // Clear server-side caches related to user permissions and menu data
        $this->rolePermissionService->clearCaches('all');

        // Clear specific menu caches
        $userId = $user->id;
        $userPermissions = $user->getPermissions()->pluck('permissionname')->toArray();
        $sortedNames = $userPermissions;
        sort($sortedNames);
        $permissionSignature = md5(implode('|', $sortedNames));
        $cacheKey = "user_menu_{$userId}_{$permissionSignature}";
        
        Cache::forget($cacheKey);
        Cache::forget('menu_modules');

        // Store a flag in session to trigger frontend cache clearing
        session(['clear_sidebar_cache' => true]);

        \Log::info('Sidebar cache cleared successfully for user: ' . $user->username);
    }
}
