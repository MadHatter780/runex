<?php

namespace App\Models;

use Database\Factories\TelegramUserFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TelegramUser extends Model
{
    /** @use HasFactory<TelegramUserFactory> */
    use HasFactory;

    protected $fillable = [
        'telegram_id',
        'chat_id',
        'username',
        'first_name',
        'last_name',
        'registration_status',
        'registered_at',
        'is_confirmed',
        'confirmed_at',
    ];

    protected function casts(): array
    {
        return [
            'registered_at' => 'datetime',
            'is_confirmed' => 'boolean',
            'confirmed_at' => 'datetime',
        ];
    }

    /**
     * @param  Builder<TelegramUser>  $query
     * @return Builder<TelegramUser>
     */
    public function scopePending(Builder $query): Builder
    {
        return $query->where('registration_status', 'pending');
    }

    protected static function newFactory(): Factory
    {
        return TelegramUserFactory::new();
    }
}
