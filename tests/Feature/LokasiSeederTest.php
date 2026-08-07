<?php

use App\Models\Lokasi;
use Database\Seeders\LokasiSeeder;
use Database\Seeders\PerusahaanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('lokasi seeder creates additional map locations', function () {
    $this->seed([
        PerusahaanSeeder::class,
        LokasiSeeder::class,
    ]);

    $lokasi = Lokasi::query()
        ->with(['perusahaan', 'tipeMonitoring'])
        ->whereIn('nama_lokasi', [
            'Tangerang - Panel Utility Plant',
            'Karawang - Line Injection Molding',
            'Sidoarjo - Water Treatment Utility',
            'Medan - Panel Cold Storage',
            'Makassar - Pump House Warehouse',
        ])
        ->get()
        ->keyBy('nama_lokasi');

    expect($lokasi)->toHaveCount(5);

    expect($lokasi['Tangerang - Panel Utility Plant'])
        ->perusahaan->nama_perusahaan->toBe('PT Runex Teknologi')
        ->slug->toBe('tangerang-panel-utility-plant')
        ->topic->toBe('esp32/data/panel_utility_tangerang')
        ->koordinat_x->toBe(106.58202)
        ->koordinat_y->toBe(-6.20746)
        ->tipeMonitoring->kode->toBe('listrik_3_phase');

    expect($lokasi['Karawang - Line Injection Molding'])
        ->perusahaan->nama_perusahaan->toBe('PT Nusantara Energi Digital')
        ->slug->toBe('karawang-line-injection-molding')
        ->topic->toBe('esp32/data/injection_molding_karawang')
        ->koordinat_x->toBe(107.30016)
        ->koordinat_y->toBe(-6.32273)
        ->tipeMonitoring->kode->toBe('listrik_3_phase');

    expect($lokasi['Sidoarjo - Water Treatment Utility'])
        ->perusahaan->nama_perusahaan->toBe('PT Cakra Panel Indonesia')
        ->slug->toBe('sidoarjo-water-treatment-utility')
        ->topic->toBe('esp32/data/water_treatment_sidoarjo')
        ->koordinat_x->toBe(112.7183)
        ->koordinat_y->toBe(-7.44681)
        ->tipeMonitoring->kode->toBe('water');

    expect($lokasi['Medan - Panel Cold Storage'])
        ->perusahaan->nama_perusahaan->toBe('PT Sumber Daya Otomasi')
        ->slug->toBe('medan-panel-cold-storage')
        ->topic->toBe('esp32/data/cold_storage_medan')
        ->koordinat_x->toBe(98.70407)
        ->koordinat_y->toBe(3.5952)
        ->tipeMonitoring->kode->toBe('listrik_1_phase');

    expect($lokasi['Makassar - Pump House Warehouse'])
        ->perusahaan->nama_perusahaan->toBe('PT Cakra Panel Indonesia')
        ->slug->toBe('makassar-pump-house-warehouse')
        ->topic->toBe('esp32/data/pump_house_makassar')
        ->koordinat_x->toBe(119.43273)
        ->koordinat_y->toBe(-5.14767)
        ->tipeMonitoring->kode->toBe('air');
});
