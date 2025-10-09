<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Role extends Model
{
    use HasFactory;

    protected $table = 'sys_rolestb';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'rolename',
        'roledescription',
        'statid',
        'datecreated',
        'createdby_userid',
    ];

    protected $casts = [
        'datecreated' => 'datetime',
        'statid' => 'integer',
        'createdby_userid' => 'integer',
    ];

    /**
     * Get the permissions for the role.
     */
    public function permissions()
    {
        return $this->belongsToMany(Permission::class, 'sys_rolepermissiontb', 'roleid', 'permissionid');
    }

    /**
     * Get the users that have this role.
     */
    public function users()
    {
        return $this->belongsToMany(SysUser::class, 'sys_userroletb', 'roleid', 'userid');
    }

    /**
     * Check if role has a specific permission.
     */
    public function hasPermission($permission)
    {
        if (is_string($permission)) {
            return $this->permissions()->where('permissionname', $permission)->exists();
        }
        
        return $this->permissions()->where('id', $permission->id)->exists();
    }

    /**
     * Assign a permission to the role.
     */
    public function assignPermission($permission)
    {
        if (is_string($permission)) {
            $permission = Permission::where('permissionname', $permission)->first();
        }
        
        if ($permission && !$this->hasPermission($permission)) {
            $this->permissions()->attach($permission->id);
        }
    }

    /**
     * Remove a permission from the role.
     */
    public function removePermission($permission)
    {
        if (is_string($permission)) {
            $permission = Permission::where('permissionname', $permission)->first();
        }
        
        if ($permission) {
            $this->permissions()->detach($permission->id);
        }
    }
}
