<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\UserPasswordHistory;
use App\Services\RolePermissionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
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
            'logoDataUrl' => $this->getLogoDataUrl(),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = $request->user();
        
        // Mark password as used in password history
        $this->markPasswordAsUsed($user, $request->input('password'));

        // Clear sidebar and menu caches after successful login
        $this->clearSidebarCache($user);

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Mark password as used in password history.
     */
    private function markPasswordAsUsed($user, $plainPassword)
    {
        if (!$user || !$plainPassword) {
            return;
        }

        // Find password history entries for this user that match the password
        $passwordHistories = UserPasswordHistory::where('user_id', $user->id)
            ->where('is_used', 0)
            ->get();

        foreach ($passwordHistories as $history) {
            // Check if the plain password matches
            if ($history->password === $plainPassword) {
                $history->markAsUsed();
                break; // Only mark the first matching unused password
            }
        }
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

    /**
     * Get logo data URL for login page
     */
    private function getLogoDataUrl(): ?string
    {
        $logoPath = 'logo/TLCI.jpg';

        if (!Storage::disk('public')->exists($logoPath)) {
            return null;
        }

        try {
            $contents = Storage::disk('public')->get($logoPath);
            $mimeType = Storage::disk('public')->mimeType($logoPath) ?? 'image/jpeg';
            return 'data:' . $mimeType . ';base64,' . base64_encode($contents);
        } catch (\Throwable $e) {
            return null;
        }
    }
}
