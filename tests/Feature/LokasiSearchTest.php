<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

test('lokasi search still works when alamat column is unavailable', function () {
    Schema::table('lokasi', function (Blueprint $table) {
        $table->dropColumn('alamat');
    });

    $user = User::factory()->create();
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'Runex Energy',
    ]);

    Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Control Room',
        'deskripsi' => 'Lokasi utama runex',
        'koordinat_x' => 107.60981,
        'koordinat_y' => -6.91474,
        'topic' => 'esp32/data/runex',
        'protocol' => 'mqtt',
    ]);

    $response = $this
        ->actingAs($user)
        ->get(route('management.lokasi', ['search' => 'runex']));

    $response
        ->assertOk()
        ->assertSee('Control Room');
});

test('portable lokasi can be created without coordinates and is hidden from map', function () {
    $user = User::factory()->create();
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'Runex Energy',
    ]);

    $this
        ->actingAs($user)
        ->post(route('management.lokasi.store'), [
            'perusahaan_id' => $perusahaan->id,
            'nama_lokasi' => 'Portable Meter',
            'deskripsi' => 'Perangkat monitoring portabel.',
            'alamat' => 'Dipindahkan sesuai kebutuhan',
            'is_portable' => true,
            'topic' => 'esp32/data/portable_meter',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('lokasi', [
        'nama_lokasi' => 'Portable Meter',
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
    ]);

    $this
        ->actingAs($user)
        ->get(route('management.lokasi.map'))
        ->assertOk()
        ->assertDontSee('Portable Meter');
});

test('lokasi can store and search api link', function () {
    $user = User::factory()->create();
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'Runex Energy',
    ]);

    $apiLink = 'https://api.example.com/lokasi/control-room';

    $this
        ->actingAs($user)
        ->post(route('management.lokasi.store'), [
            'perusahaan_id' => $perusahaan->id,
            'nama_lokasi' => 'Control Room',
            'deskripsi' => 'Lokasi utama runex',
            'alamat' => 'Gedung kantor utama',
            'koordinat_x' => 107.60981,
            'koordinat_y' => -6.91474,
            'topic' => 'esp32/data/runex',
            'protocol' => 'mqtt',
            'api_link' => $apiLink,
        ])
        ->assertRedirect();

    $lokasi = Lokasi::query()
        ->where('nama_lokasi', 'Control Room')
        ->firstOrFail();

    $this->assertDatabaseHas('lokasi_apis', [
        'lokasi_id' => $lokasi->id,
        'api_link' => $apiLink,
    ]);

    $this
        ->actingAs($user)
        ->get(route('management.lokasi', ['search' => 'api.example.com']))
        ->assertOk()
        ->assertSee('api.example.com');
});

test('lokasi coordinates must be within longitude and latitude ranges', function () {
    $user = User::factory()->create();
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'Runex Energy',
    ]);

    $this
        ->actingAs($user)
        ->from(route('management.lokasi'))
        ->post(route('management.lokasi.store'), [
            'perusahaan_id' => $perusahaan->id,
            'nama_lokasi' => 'Lokasi Invalid Koordinat',
            'deskripsi' => 'Lokasi uji validasi koordinat.',
            'alamat' => 'Jl. Test',
            'koordinat_x' => 200,
            'koordinat_y' => -100,
            'topic' => 'esp32/data/invalid-coordinate',
            'protocol' => 'mqtt',
        ])
        ->assertRedirect(route('management.lokasi'))
        ->assertSessionHasErrors(['koordinat_x', 'koordinat_y']);
});
