<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class SysUser extends Authenticatable
{
    use HasFactory, Notifiable;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'sys_usertb';

    /**
     * The primary key associated with the table.
     *
     * @var string
     */
    protected $primaryKey = 'id';

    /**
     * Indicates if the model should be timestamped.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_firstname',
        'user_lastname',
        'username',
        'password',
        'user_statusid',
        'user_levelid',
        'sessiontokencode',
        'user_groupid',
        'datecreated',
        'createdbyid',
        'companyid',
        'emailadd',
        'status',
        'photo',
        'reset_token',
        'reset_token_expiry',
        'verification_token',
        'is_agent',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'reset_token',
        'verification_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'datecreated' => 'datetime',
        'reset_token_expiry' => 'datetime',
        'user_statusid' => 'integer',
        'user_levelid' => 'integer',
        'user_groupid' => 'integer',
        'createdbyid' => 'integer',
        'companyid' => 'integer',
        'is_agent' => 'boolean',
    ];

    /**
     * Get the user's full name.
     *
     * @return string
     */
    public function getFullNameAttribute()
    {
        return trim($this->user_firstname . ' ' . $this->user_lastname);
    }

    /**
     * Get the user's display name (username or full name).
     *
     * @return string
     */
    public function getDisplayNameAttribute()
    {
        return $this->username ?: $this->full_name;
    }

    /**
     * Get the email address for authentication.
     *
     * @return string
     */
    public function getEmailAttribute()
    {
        return $this->emailadd;
    }

    /**
     * Set the email address for authentication.
     *
     * @param string $value
     * @return void
     */
    public function setEmailAttribute($value)
    {
        $this->emailadd = $value;
    }

    /**
     * Get the name for authentication.
     *
     * @return string
     */
    public function getNameAttribute()
    {
        return $this->display_name;
    }

    /**
     * Get the identifier for authentication.
     *
     * @return string
     */
    public function getAuthIdentifierName()
    {
        return 'id';
    }

    /**
     * Get the unique identifier for authentication.
     *
     * @return mixed
     */
    public function getAuthIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Get the password for authentication.
     *
     * @return string
     */
    public function getAuthPassword()
    {
        return $this->password;
    }

    /**
     * Get the token value for the "remember me" session.
     *
     * @return string|null
     */
    public function getRememberToken()
    {
        return $this->sessiontokencode;
    }

    /**
     * Set the token value for the "remember me" session.
     *
     * @param string|null $value
     * @return void
     */
    public function setRememberToken($value)
    {
        $this->sessiontokencode = $value;
    }

    /**
     * Get the column name for the "remember me" token.
     *
     * @return string
     */
    public function getRememberTokenName()
    {
        return 'sessiontokencode';
    }

    /**
     * Get the user level that owns the user.
     */
    public function userLevel()
    {
        return $this->belongsTo(UserLevel::class, 'user_levelid');
    }

    /**
     * Get the user group that owns the user.
     */
    public function userGroup()
    {
        return $this->belongsTo(UserGroup::class, 'user_groupid');
    }

    /**
     * Get the company that owns the user.
     */
    public function company()
    {
        return $this->belongsTo(Company::class, 'companyid');
    }

    /**
     * Get the roles assigned to the user.
     */
    public function roles()
    {
        return $this->belongsToMany(Role::class, 'sys_userroletb', 'userid', 'roleid');
    }

    /**
     * Get the module categories assigned directly to the user.
     */
    public function moduleCategories()
    {
        return $this->belongsToMany(ModuleCategory::class, 'sys_usermodulecategorytb', 'userid', 'modulecategoryid');
    }

    /**
     * Check if user has access to a specific category.
     */
    public function hasCategoryAccess($category)
    {
        // Check direct category assignment
        if (is_string($category)) {
            $hasDirectAccess = $this->moduleCategories()->where('modulecategory', $category)->exists();
        } else {
            $hasDirectAccess = $this->moduleCategories()->where('id', $category->id ?? $category)->exists();
        }
        
        if ($hasDirectAccess) {
            return true;
        }
        
        // Check through roles -> permissions -> modules -> categories
        return $this->roles()->whereHas('permissions', function($query) use ($category) {
            $query->whereHas('moduleCategory', function($subQuery) use ($category) {
                if (is_string($category)) {
                    $subQuery->where('modulecategory', $category);
                } else {
                    $subQuery->where('id', $category->id ?? $category);
                }
            })->orWhereHas('module', function($subQuery) use ($category) {
                $subQuery->whereHas('moduleCategory', function($catQuery) use ($category) {
                    if (is_string($category)) {
                        $catQuery->where('modulecategory', $category);
                    } else {
                        $catQuery->where('id', $category->id ?? $category);
                    }
                });
            });
        })->exists();
    }

    /**
     * Check if user has a specific role.
     */
    public function hasRole($role)
    {
        if (is_string($role)) {
            return $this->roles()->where('rolename', $role)->exists();
        }
        
        return $this->roles()->where('id', $role->id)->exists();
    }

    /**
     * Check if user has any of the given roles.
     */
    public function hasAnyRole($roles)
    {
        if (is_string($roles)) {
            $roles = [$roles];
        }
        
        return $this->roles()->whereIn('rolename', $roles)->exists();
    }

    /**
     * Check if user has a specific permission through roles.
     * Optimized version with caching and efficient queries.
     */
    public function hasPermission($permission)
    {
        if (!is_string($permission)) {
            return $this->roles()->whereHas('permissions', function($query) use ($permission) {
                $query->where('id', $permission->id);
            })->exists();
        }

        // Cache user permissions for this request (reduced TTL for faster updates)
        $cacheKey = "user_permissions_{$this->id}";
        $userPermissions = \Cache::remember($cacheKey, 60, function() {
            return $this->roles()->with('permissions')->get()
                ->pluck('permissions')
                ->flatten()
                ->pluck('permissionname')
                ->map(function ($name) {
                    $n = strtolower($name);
                    $dot = preg_replace('/[^a-z0-9]+/i', '.', $n);
                    $dash = preg_replace('/[^a-z0-9]+/i', '-', $n);
                    // collapse repeated separators
                    $dot = trim(preg_replace('/\.+/', '.', $dot), '.');
                    $dash = trim(preg_replace('/-+/', '-', $dash), '-');
                    return [$n, $dot, $dash];
                })
                ->flatten()
                ->unique()
                ->toArray();
        });

        $target = strtolower($permission);
        return in_array($target, $userPermissions, true);
    }

    /**
     * Get all permissions for the user through roles.
     * Optimized version with caching.
     */
    public function getPermissions()
    {
        $cacheKey = "user_permissions_objects_{$this->id}";
        
        // Reduced TTL for faster updates when permissions change
        return \Cache::remember($cacheKey, 60, function() {
            return $this->roles()->with('permissions')->get()
                ->pluck('permissions')
                ->flatten()
                ->unique('id');
        });
    }

    /**
     * Clear user permission cache when roles change
     * Optimized to clear all related caches immediately
     */
    public function clearPermissionCache()
    {
        \Cache::forget("user_permissions_{$this->id}");
        \Cache::forget("user_permissions_objects_{$this->id}");
        \Cache::forget("user_roles_permissions_{$this->id}");
        // Also clear Inertia shared props cache so frontend gets updated data
        \Cache::forget("inertia_user_data_{$this->id}");
        // Clear menu cache so menu updates immediately
        \Cache::forget('menu_modules');
    }
}
