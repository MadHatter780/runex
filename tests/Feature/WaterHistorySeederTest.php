<?php

use App\Models\Lokasi;
use App\Models\ValueSensor;
use Database\Seeders\WaterHistorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('water history seeder creates reusable water sensor parameters', function () {
    $this->seed(WaterHistorySeeder::class);

    $lokasi = Lokasi::query()
        ->with('tipeMonitoring')
        ->where('nama_lokasi', 'Tangerang - Water Tank Utility')
        ->firstOrFail();

    expect($lokasi->tipeMonitoring?->kode)->toBe('water');

    $parameters = ValueSensor::query()
        ->where('lokasi_id', $lokasi->id)
        ->select('parameter')
        ->distinct()
        ->orderBy('parameter')
        ->pluck('parameter')
        ->all();

    expect($parameters)->toBe([
        'flowrate',
        'level',
        'totalizer',
    ]);

    $units = ValueSensor::query()
        ->where('lokasi_id', $lokasi->id)
        ->whereIn('parameter', ['flowrate', 'level', 'totalizer'])
        ->selectRaw('parameter, MAX(satuan) as satuan')
        ->groupBy('parameter')
        ->pluck('satuan', 'parameter')
        ->all();

    expect($units)->toMatchArray([
        'flowrate' => 'L/min',
        'level' => '%',
        'totalizer' => 'm3',
    ]);
});
