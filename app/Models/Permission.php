<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Permission extends Model
{
    use HasFactory;

    protected $table = 'sys_permissiontb';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'permissionname',
        'permissiondescription',
        'moduleid',
        'modulecategoryid',
        'statid',
        'datecreated',
        'createdby_userid',
    ];

    protected $casts = [
        'datecreated' => 'datetime',
        'statid' => 'integer',
        'moduleid' => 'integer',
        'modulecategoryid' => 'integer',
        'createdby_userid' => 'integer',
    ];

    /**
     * Get the module that owns the permission.
     */
    public function module()
    {
        return $this->belongsTo(Module::class, 'moduleid');
    }

    /**
     * Get the module category that owns the permission.
     */
    public function moduleCategory()
    {
        return $this->belongsTo(ModuleCategory::class, 'modulecategoryid');
    }

    /**
     * Get the roles that have this permission.
     */
    public function roles()
    {
        return $this->belongsToMany(Role::class, 'sys_rolepermissiontb', 'permissionid', 'roleid');
    }

    /**
     * Get the users that have this permission through roles.
     */
    public function users()
    {
        return $this->belongsToMany(SysUser::class, 'sys_userroletb', 'permissionid', 'userid');
    }
}
