<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RequestedCreditLine extends Model
{
	use HasFactory;

	protected $table = 'tbl_requested_credit_line';
	protected $primaryKey = 'id';
	public $timestamps = true;

	protected $fillable = [
		'requested_credit_line_code',
		'requested_credit_line_name',
	];

	protected $casts = [
		'created_at' => 'datetime',
		'updated_at' => 'datetime',
	];

	public static function getForDropdown()
	{
		return self::select('id', 'requested_credit_line_code', 'requested_credit_line_name')
			->orderBy('requested_credit_line_name')
			->get()
			->map(function ($t) {
				return [
					'id' => $t->id,
					'name' => $t->requested_credit_line_name,
					'code' => $t->requested_credit_line_code,
				];
			});
	}
}