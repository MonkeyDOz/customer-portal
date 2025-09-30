<?php

namespace App\Providers;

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
        
        // Share user data globally with Inertia
        Inertia::share([
            'auth.user' => function () {
                if (auth()->check()) {
                    return [
                        'id' => auth()->user()->id,
                        'name' => auth()->user()->display_name,
                        'email' => auth()->user()->email,
                        'username' => auth()->user()->username,
                        'photo' => auth()->user()->photo,
                        'status' => auth()->user()->status,
                        'companyid' => auth()->user()->companyid,
                    ];
                }
                return null;
            },
        ]);
    }
}
