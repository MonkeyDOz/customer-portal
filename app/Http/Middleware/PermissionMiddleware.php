<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Inertia\Inertia;

class PermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$permissions): Response
    {
        if (!auth()->check()) {
            return redirect()->route('login');
        }

        $user = auth()->user();

        // Always allow Administrators
        if ($user->hasRole('Administrator')) {
            return $next($request);
        }

        // Check if user has any of the required permissions
        foreach ($permissions as $permission) {
            if ($user->hasPermission($permission)) {
                return $next($request);
            }
        }

        // If user reached here, they don't have permission
        // For Inertia/SPA requests, redirect to dashboard with a flash message
        if ($request->header('X-Inertia')) {
            return redirect()
                ->route('dashboard')
                ->with('flash', [
                    'type' => 'warning',
                    'message' => 'Access denied. Your current role does not have permission to view that page.'
                ]);
        }

        // For non-Inertia requests, show 403 page
        return Inertia::render('Errors/403', [
            'status' => 403,
            'message' => 'You do not have permission to access this resource.'
        ])->toResponse($request)->setStatusCode(403);
    }
}
