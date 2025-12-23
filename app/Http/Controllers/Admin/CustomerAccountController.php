<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomerAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CustomerAccountController extends Controller
{
    /**
     * Display a listing of customer accounts.
     */
    public function index(Request $request)
    {
        $query = CustomerAccount::query();

        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('username', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%");
            });
        }

        // Filter by status
        if ($request->has('status') && $request->status !== null && $request->status !== '') {
            $query->where('status_id', $request->status);
        }

        // Sort
        $sortField = $request->get('sort_field', 'date_created');
        $sortDirection = $request->get('sort_direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $accounts = $query->paginate(15)->withQueryString();

        // Decrypt temporary passwords for display
        $accounts->getCollection()->transform(function ($account) {
            if ($account->temporary_password) {
                try {
                    $account->decrypted_password = Crypt::decryptString($account->temporary_password);
                } catch (\Exception $e) {
                    $account->decrypted_password = 'Unable to decrypt';
                }
            } else {
                $account->decrypted_password = null;
            }
            return $account;
        });

        return Inertia::render('Admin/CustomerAccounts', [
            'accounts' => $accounts->items(),
            'pagination' => [
                'current_page' => $accounts->currentPage(),
                'last_page' => $accounts->lastPage(),
                'per_page' => $accounts->perPage(),
                'total' => $accounts->total(),
            ],
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? '',
                'sort_field' => $sortField,
                'sort_direction' => $sortDirection,
            ],
        ]);
    }

    /**
     * Reset password for a customer account.
     */
    public function resetPassword(Request $request, CustomerAccount $account)
    {
        $request->validate([
            'generate_new' => 'boolean',
        ]);

        $newPassword = Str::random(12);
        
        $account->update([
            'password' => Hash::make($newPassword),
            'temporary_password' => Crypt::encryptString($newPassword),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password reset successfully',
            'temporary_password' => $newPassword,
        ]);
    }

    /**
     * Update status for a customer account.
     */
    public function updateStatus(Request $request, CustomerAccount $account)
    {
        $request->validate([
            'status_id' => 'required|integer|in:0,1',
        ]);

        $account->update([
            'status_id' => $request->status_id,
        ]);

        return response()->json([
            'success' => true,
            'message' => $request->status_id == 1 ? 'Account activated successfully' : 'Account deactivated successfully',
            'status_id' => $account->status_id,
        ]);
    }
}
