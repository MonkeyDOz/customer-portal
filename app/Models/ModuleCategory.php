<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ModuleCategory extends Model
{
    use HasFactory;

    protected $table = 'sys_modulecategorytb';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'modulecategory',
        'statid',
        'modulecategoryorderno',
        'datecreated',
        'createdby_userid',
        'modulecategorylogo',
    ];

    protected $casts = [
        'datecreated' => 'datetime',
        'statid' => 'integer',
        'modulecategoryorderno' => 'integer',
        'createdby_userid' => 'integer',
    ];

    /**
     * Get the modules for the category.
     */
    public function modules()
    {
        return $this->hasMany(Module::class, 'modulecategoryid');
    }

    /**
     * Get the users that have direct access to this category.
     */
    public function users()
    {
        return $this->belongsToMany(SysUser::class, 'sys_usermodulecategorytb', 'modulecategoryid', 'userid');
    }
}