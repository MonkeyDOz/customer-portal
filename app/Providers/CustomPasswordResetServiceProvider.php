<?php

namespace App\Providers;

use App\Models\SysUser;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class CustomPasswordResetServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        // We'll handle password reset tokens directly in the controllers
        // since Laravel's built-in system works well with our custom approach
    }
}
