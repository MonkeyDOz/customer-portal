<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DistributionChannel extends Model
{
    use HasFactory;

    protected $table = 'tbl_distr_channel';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'distr_channel_name',
        'distr_channel_code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get distribution channels for dropdown
    public static function getForDropdown()
    {
        return self::select('id', 'distr_channel_name', 'distr_channel_code')
            ->orderBy('distr_channel_name')
            ->get()
            ->map(function ($channel) {
                return [
                    'id' => $channel->id,
                    'name' => $channel->distr_channel_name,
                    'code' => $channel->distr_channel_code,
                ];
            });
    }

    // Get distribution channel code by name
    public static function getChannelCodeByName($channelName)
    {
        $channel = self::where('distr_channel_name', $channelName)->first();
        return $channel ? $channel->distr_channel_code : null;
    }
}