<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ValueSensor extends Model
{
    use HasFactory;

    protected $table = 'value_sensor';

    public $timestamps = false;

    protected $fillable = [
        'lokasi_id',
        'parameter',
        'value',
        'satuan',
        'measured_at',
    ];

    protected function casts(): array
    {
        return [
            'measured_at' => 'datetime',
        ];
    }

    public function lokasi(): BelongsTo
    {
        return $this->belongsTo(Lokasi::class);
    }
}
