<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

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
}
