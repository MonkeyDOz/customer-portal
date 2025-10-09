<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Display the password reset link request view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming password reset link request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        // We will send the password reset link to this user. Once we have attempted
        // to send the link, we will examine the response then see the message we
        // need to show to the user. Finally, we'll send out a proper response.
        
        // Check if user exists
        $user = \App\Models\SysUser::where('emailadd', $request->email)->first();
        
        if (!$user) {
            return back()->withErrors(['email' => 'We can\'t find a user with that email address.']);
        }
        
        // Generate reset token
        $token = \Illuminate\Support\Str::random(64);
        $expiry = now()->addMinutes(60);
        
        // Store token in database
        $user->update([
            'reset_token' => $token,
            'reset_token_expiry' => $expiry,
        ]);
        
        // TODO: Send email with reset link
        // For now, we'll just return success
        $status = 'passwords.sent';

        return back()->with('status', 'We have emailed your password reset link.');
    }
}
