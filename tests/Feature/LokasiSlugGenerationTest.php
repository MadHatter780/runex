<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('storing lokasi generates unique slug from nama lokasi', function () {
    $user = User::factory()->create();
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);

    $payload = [
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel Utama',
        'is_portable' => true,
        'topic' => 'esp32/panel-utama',
    ];

    $this->actingAs($user)
        ->post(route('management.lokasi.store'), $payload)
        ->assertRedirect();

    $this->actingAs($user)
        ->post(route('management.lokasi.store'), $payload)
        ->assertRedirect();

    $this->assertDatabaseHas('lokasi', [
        'nama_lokasi' => 'Panel Utama',
        'slug' => 'panel-utama',
    ]);

    $this->assertDatabaseHas('lokasi', [
        'nama_lokasi' => 'Panel Utama',
        'slug' => 'panel-utama-2',
    ]);
});

test('updating lokasi regenerates slug uniquely', function () {
    $user = User::factory()->create();
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);

    $firstLokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor',
        'slug' => 'kantor',
        'deskripsi' => null,
        'alamat' => null,
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => null,
        'protocol' => 'mqtt',
    ]);

    $secondLokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Gudang',
        'slug' => 'gudang',
        'deskripsi' => null,
        'alamat' => null,
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => null,
        'protocol' => 'mqtt',
    ]);

    $this->actingAs($user)
        ->put(route('management.lokasi.update', ['lokasi' => $secondLokasi->id]), [
            'perusahaan_id' => $perusahaan->id,
            'nama_lokasi' => $firstLokasi->nama_lokasi,
            'is_portable' => true,
            'topic' => 'esp32/gudang',
            'protocol' => 'mqtt',
        ])
        ->assertRedirect();

    $secondLokasi->refresh();

    expect($secondLokasi->slug)->toBe('kantor-2');
});
