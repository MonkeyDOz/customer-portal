<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $table = 'categories';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'category_code',
        'category_id',
        'category_name',
        'description',
        'sap_account_code',
        'sap_account_description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get categories for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'category_name', 'category_code', 'description')
            ->where('is_active', true)
            ->orderBy('category_name')
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->category_name,
                    'code' => $category->category_code,
                    'description' => $category->description,
                ];
            });
    }
}