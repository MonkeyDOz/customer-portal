<?php

namespace App\Providers;

use App\Auth\CustomerUserProvider;
use App\Models\SysUser;
use App\Observers\UserRoleObserver;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
        
        // Register middleware aliases
        $this->app['router']->aliasMiddleware('permission', \App\Http\Middleware\PermissionMiddleware::class);

        // Register custom customer user provider
        Auth::provider('customer', function ($app, array $config) {
            return new CustomerUserProvider(
                $app['hash'],
                $config['model']
            );
        });
        
        // Register observer for automatic cache clearing when user roles change
        SysUser::observe(UserRoleObserver::class);
    }
}
