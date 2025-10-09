<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    // Map to existing clients table
    protected $table = 'sys_clienttb';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'clientname',
        'clientaddressstreet',
        'clientaddresscity',
        'clientaddressstate',
        'clientaddresscountry',
        'clientemail',
        'clientcontactnumber',
        'clientcontactperson',
        'clientcontactpersonposition',
        'clientstatusid',
    ];

    protected $casts = [
        'datetimecreated' => 'datetime',
        'datetimeupdated' => 'datetime',
    ];

    // Get companies for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'clientname')
            ->orderBy('clientname')
            ->get()
            ->map(function ($company) {
                return [
                    'id' => $company->id,
                    'name' => $company->clientname,
                ];
            });
    }

    // Get company code by company name
    public static function getCompanyCodeByName($companyName)
    {
        $company = self::where('clientname', $companyName)->first();
        return $company ? $company->id : null;
    }
}