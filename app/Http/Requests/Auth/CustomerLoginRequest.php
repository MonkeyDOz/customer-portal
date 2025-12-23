<?php

namespace App\Http\Requests\Auth;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CustomerLoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $loginField = $this->input('email');
        $password = $this->input('password');

        // Determine if the input is an email or username
        $isEmail = filter_var($loginField, FILTER_VALIDATE_EMAIL);
        
        // Try authentication with email first, then username
        $authenticated = false;
        
        if ($isEmail) {
            // Try with email
            $credentials = [
                'email' => $loginField,
                'password' => $password,
            ];
            $authenticated = Auth::guard('customer')->attempt($credentials, $this->boolean('remember'));
        }
        
        if (!$authenticated) {
            // Try with username
            $credentials = [
                'username' => $loginField,
                'password' => $password,
            ];
            $authenticated = Auth::guard('customer')->attempt($credentials, $this->boolean('remember'));
        }

        // Check if account is active (status_id = 1)
        if ($authenticated) {
            $customer = Auth::guard('customer')->user();
            if ($customer && $customer->status_id != 1) {
                Auth::guard('customer')->logout();
                $authenticated = false;
            }
        }

        if (!$authenticated) {
            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        RateLimiter::clear($this->throttleKey());
    }

    /**
     * Ensure the login request is not rate limited.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    /**
     * Get the rate limiting throttle key for the request.
     */
    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
