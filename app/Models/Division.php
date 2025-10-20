<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Division extends Model
{
    use HasFactory;

    protected $table = 'tbl_division';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'divisionref_id',
        'division_name',
        'division_code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get divisions for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'division_name', 'division_code', 'divisionref_id')
            ->orderBy('division_name')
            ->get()
            ->map(function ($division) {
                return [
                    'id' => $division->id,
                    'name' => $division->division_name,
                    'code' => $division->division_code,
                    'ref_id' => $division->divisionref_id,
                ];
            });
    }

    // Get division by divisionref_id
    public static function getByRefId($refId)
    {
        return self::where('divisionref_id', $refId)->first();
    }
}
