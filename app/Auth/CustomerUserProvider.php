<?php

namespace App\Auth;

use App\Models\CustomerAccount;
use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Auth\UserProvider;
use Illuminate\Support\Facades\Hash;

class CustomerUserProvider extends EloquentUserProvider implements UserProvider
{
    /**
     * Validate a user against the given credentials.
     *
     * @param  \Illuminate\Contracts\Auth\Authenticatable  $user
     * @param  array  $credentials
     * @return bool
     */
    public function validateCredentials(Authenticatable $user, array $credentials)
    {
        $plain = $credentials['password'];
        $hashedPassword = $user->getAuthPassword();

        if (!$hashedPassword) {
            return false;
        }

        // Check if it's a Bcrypt hash first
        if ($this->isBcryptHash($hashedPassword)) {
            // Use standard Bcrypt verification
            try {
                if (Hash::check($plain, $hashedPassword)) {
                    return true;
                }
            } catch (\RuntimeException $e) {
                // If Hash::check throws an exception, fall through to legacy validation
                if (strpos($e->getMessage(), 'Bcrypt') === false) {
                    // Re-throw if it's not a Bcrypt-related exception
                    throw $e;
                }
            }
            return false;
        }

        // If not Bcrypt, try legacy password formats
        return $this->validateLegacyPassword($user, $plain, $hashedPassword);
    }

    /**
     * Check if the hash is a Bcrypt hash.
     *
     * @param  string  $hash
     * @return bool
     */
    protected function isBcryptHash(string $hash): bool
    {
        // Bcrypt hashes start with $2y$ or $2a$ or $2b$ and are 60 characters long
        return preg_match('/^\$2[ayb]\$.{56}$/', $hash) === 1;
    }

    /**
     * Validate password using legacy formats (MD5, SHA1, or plain text).
     *
     * @param  \Illuminate\Contracts\Auth\Authenticatable  $user
     * @param  string  $plain
     * @param  string  $hashedPassword
     * @return bool
     */
    protected function validateLegacyPassword(Authenticatable $user, string $plain, string $hashedPassword): bool
    {
        // Try MD5
        if (md5($plain) === $hashedPassword) {
            $this->upgradePassword($user, $plain);
            return true;
        }

        // Try SHA1
        if (sha1($plain) === $hashedPassword) {
            $this->upgradePassword($user, $plain);
            return true;
        }

        // Try plain text comparison (for legacy data - less secure but handles migration)
        if ($plain === $hashedPassword) {
            $this->upgradePassword($user, $plain);
            return true;
        }

        return false;
    }

    /**
     * Upgrade the user's password to Bcrypt.
     *
     * @param  \Illuminate\Contracts\Auth\Authenticatable  $user
     * @param  string  $plainPassword
     * @return void
     */
    protected function upgradePassword(Authenticatable $user, string $plainPassword): void
    {
        if ($user instanceof CustomerAccount) {
            $user->password = Hash::make($plainPassword);
            $user->save();
        }
    }
}
