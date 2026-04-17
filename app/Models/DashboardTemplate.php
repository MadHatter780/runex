<?php

namespace App\Models;

use Database\Factories\DashboardTemplateFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DashboardTemplate extends Model
{
    /** @use HasFactory<DashboardTemplateFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'dashboard_cards',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'dashboard_cards' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    protected static function newFactory(): Factory
    {
        return DashboardTemplateFactory::new();
    }
}
