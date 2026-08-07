<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Schema;

class Lokasi extends Model
{
    use HasFactory;

    protected $table = 'lokasi';

    protected $fillable = [
        'perusahaan_id',
        'nama_lokasi',
        'slug',
        'foto_lokasi',
        'deskripsi',
        'alamat',
        'is_portable',
        'koordinat_x',
        'koordinat_y',
        'topic',
        'protocol',
        'tipe_monitoring_id',
    ];

    public function perusahaan(): BelongsTo
    {
        return $this->belongsTo(Perusahaan::class);
    }

    protected function casts(): array
    {
        return [
            'is_portable' => 'boolean',
        ];
    }

    public function valueSensor(): HasMany
    {
        return $this->hasMany(ValueSensor::class);
    }

    public function latestValueSensor(): HasOne
    {
        return $this->hasOne(ValueSensor::class)->latestOfMany('measured_at');
    }

    public function tipeMonitoring(): BelongsTo
    {
        return $this->belongsTo(TipeMonitoring::class, 'tipe_monitoring_id');
    }

    public function api(): HasOne
    {
        return $this->hasOne(LokasiApi::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withTimestamps();
    }

    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        if ($user->isAdministrator()) {
            return $query;
        }

        $perusahaanIds = $user->accessiblePerusahaanIds();

        return $query->where(function (Builder $query) use ($user, $perusahaanIds): void {
            $hasAccessRule = false;

            if (Schema::hasTable('lokasi_user')) {
                $query->whereHas('users', function (Builder $userQuery) use ($user): void {
                    $userQuery->whereKey($user->id);
                });

                $hasAccessRule = true;
            }

            if (count($perusahaanIds) > 0) {
                if ($hasAccessRule) {
                    $query->orWhereIn('perusahaan_id', $perusahaanIds);
                } else {
                    $query->whereIn('perusahaan_id', $perusahaanIds);
                }

                $hasAccessRule = true;
            }

            if (! $hasAccessRule) {
                $query->whereRaw('1 = 0');
            }
        });
    }
}
