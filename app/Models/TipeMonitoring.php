<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TipeMonitoring extends Model
{
    use HasFactory;

    protected $table = 'tipe_monitoring';

    protected $fillable = [
        'kode',
        'nama',
        'slug',
        'logo',
    ];

    public function lokasi(): HasMany
    {
        return $this->hasMany(Lokasi::class, 'tipe_monitoring_id');
    }
}
