<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
    use HasFactory;

    protected $table = 'tbl_materials';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'material_code',
        'material_name',
        'type',
        'company',
        'price',
    ];
}
