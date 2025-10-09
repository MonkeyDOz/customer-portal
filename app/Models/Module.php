<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Module extends Model
{
    use HasFactory;

    protected $table = 'sys_moduletb';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'modulecategoryid',
        'modulename',
        'statid',
        'modulepath',
        'moduleorderno',
        'datecreated',
        'createdby_userid',
        'modulepath_index',
        'modulepath_module',
        'secondlevel',
        'firstlevel',
        'usergroupmasterid',
    ];

    protected $casts = [
        'datecreated' => 'datetime',
        'statid' => 'integer',
        'modulecategoryid' => 'integer',
        'moduleorderno' => 'integer',
        'createdby_userid' => 'integer',
        'secondlevel' => 'integer',
        'firstlevel' => 'integer',
        'usergroupmasterid' => 'integer',
    ];

    /**
     * Get the module category that owns the module.
     */
    public function moduleCategory()
    {
        return $this->belongsTo(ModuleCategory::class, 'modulecategoryid');
    }

    /**
     * Get the permissions for the module.
     */
    public function permissions()
    {
        return $this->hasMany(Permission::class, 'moduleid');
    }
}
