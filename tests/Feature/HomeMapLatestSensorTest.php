<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use App\Models\ValueSensor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('home map lokasi includes latest sensor data from database', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Sensor Map',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel Sensor',
        'slug' => 'panel-sensor',
        'deskripsi' => 'Panel utama',
        'alamat' => 'Jl. Sensor',
        'is_portable' => false,
        'koordinat_x' => 110.81667,
        'koordinat_y' => -7.56667,
        'topic' => 'esp32/data/panel_sensor',
        'protocol' => 'mqtt',
    ]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'voltage',
        'value' => 219.5,
        'satuan' => 'V',
        'measured_at' => now()->subMinutes(5),
    ]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'current',
        'value' => 3.2,
        'satuan' => 'A',
        'measured_at' => now(),
    ]);

    $this
        ->actingAs($user)
        ->get(route('home.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/home')
            ->has('lokasi', 1)
            ->where('lokasi.0.latest_sensor.parameter', 'current')
            ->where('lokasi.0.latest_sensor.value', 3.2)
            ->where('lokasi.0.latest_sensor.satuan', 'A')
        );
});

test('home map lokasi includes null latest sensor when database has no sensor data', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Empty Sensor',
    ]);

    Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel Kosong',
        'slug' => 'panel-kosong',
        'deskripsi' => 'Belum ada sensor masuk',
        'alamat' => 'Jl. Kosong',
        'is_portable' => false,
        'koordinat_x' => 109.14018,
        'koordinat_y' => -6.8797,
        'topic' => 'esp32/data/panel_kosong',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('home.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/home')
            ->has('lokasi', 1)
            ->where('lokasi.0.latest_sensor', null)
        );
});
