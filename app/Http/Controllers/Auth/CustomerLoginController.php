<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\CustomerLoginRequest;
use App\Models\CustomerPasswordHistory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CustomerLoginController extends Controller
{
    /**
     * Display the customer login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/CustomerLogin', [
            'status' => session('status'),
            'logoDataUrl' => $this->getLogoDataUrl(),
        ]);
    }

    /**
     * Handle an incoming customer authentication request.
     */
    public function store(CustomerLoginRequest $request): RedirectResponse
    {
        try {
            $request->authenticate();

            $request->session()->regenerate();

            $customer = Auth::guard('customer')->user();
            
            // Mark password as used in password history
            if ($customer) {
                $this->markPasswordAsUsed($customer, $request->input('password'));
            }

            // Redirect to customer dashboard or portal
            return redirect()->intended(route('customer.dashboard', absolute: false));
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Re-throw validation exceptions (including CSRF)
            throw $e;
        } catch (\Exception $e) {
            // Log other exceptions
            \Log::error('Customer login error: ' . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Mark password as used in password history.
     */
    private function markPasswordAsUsed($customer, $plainPassword)
    {
        if (!$customer || !$plainPassword) {
            return;
        }

        // Find password history entries for this customer that match the password
        $passwordHistories = CustomerPasswordHistory::where('customer_account_id', $customer->id)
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
     * Destroy an authenticated customer session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('customer')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect()->to(route('customer.login', [], false));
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
