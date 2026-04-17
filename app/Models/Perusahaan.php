<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Perusahaan extends Model
{
    use HasFactory;

    protected $table = 'perusahaan';

    protected $fillable = [
        'nama_perusahaan',
        'slug',
        'foto_perusahaan',
        'deskripsi_perusahaan',
    ];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withTimestamps();
    }

    public function legacyUsers(): HasMany
    {
        return $this->hasMany(User::class, 'perusahaan_id');
    }

    public function lokasi(): HasMany
    {
        return $this->hasMany(Lokasi::class);
    }
}
