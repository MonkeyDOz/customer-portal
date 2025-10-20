<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RequestedPaymentTerm extends Model
{
	use HasFactory;

	protected $table = 'tbl_requested_payment_terms';
	protected $primaryKey = 'id';
	public $timestamps = true;

	protected $fillable = [
		'requested_payment_terms_code',
		'requested_payment_terms_name',
	];

	protected $casts = [
		'created_at' => 'datetime',
		'updated_at' => 'datetime',
	];

	public static function getForDropdown()
	{
		return self::select('id', 'requested_payment_terms_code', 'requested_payment_terms_name')
			->orderBy('requested_payment_terms_name')
			->get()
			->map(function ($t) {
				return [
					'id' => $t->id,
					'name' => $t->requested_payment_terms_name,
					'code' => $t->requested_payment_terms_code,
				];
			});
	}
}