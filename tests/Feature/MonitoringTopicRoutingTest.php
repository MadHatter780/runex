<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\TipeMonitoring;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('monitoring page receives mqtt topic from lokasi route parameter', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $tipeMonitoring = TipeMonitoring::query()->firstOrCreate(
        ['kode' => 'listrik_1_phase'],
        ['nama' => 'Listrik 1 Phase'],
    );
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'tipe_monitoring_id' => $tipeMonitoring->id,
        'nama_lokasi' => 'Kantor',
        'slug' => 'kantor',
        'deskripsi' => 'Lokasi monitoring utama',
        'alamat' => 'Jl. Monitoring',
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/portable/one-phase',
        'protocol' => 'mqtt',
    ]);

    $response = $this
        ->actingAs($user)
        ->get(route('monitoring.show', ['lokasi' => $lokasi->slug]));

    $response->assertOk();

    $response->assertInertia(
        fn (Assert $page) => $page
            ->component('v2/kantor/pme/monitoring')
            ->where('initialTopic', 'esp32/portable/one-phase')
            ->where('initialLokasiName', 'Kantor')
            ->where('initialLokasiSlug', 'kantor')
            ->where('initialMonitoringType', 'listrik_1_phase')
    );
});

test('monitoring detail route renders three phase page for non single phase monitoring', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $tipeMonitoring = TipeMonitoring::query()->firstOrCreate(
        ['kode' => 'listrik_3_phase'],
        ['nama' => 'Listrik 3 Phase'],
    );
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'tipe_monitoring_id' => $tipeMonitoring->id,
        'nama_lokasi' => 'Panel Utama',
        'slug' => 'panel-utama',
        'deskripsi' => 'Lokasi monitoring panel utama',
        'alamat' => 'Jl. Panel',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/panel/three-phase',
        'protocol' => 'mqtt',
    ]);

    $response = $this
        ->actingAs($user)
        ->get(route('monitoring.show', ['lokasi' => $lokasi->slug]));

    $response->assertOk();

    $response->assertInertia(
        fn (Assert $page) => $page
            ->component('v2/three_phase/three-phase')
            ->where('initialTopic', 'esp32/panel/three-phase')
            ->where('initialLokasiName', 'Panel Utama')
            ->where('initialLokasiSlug', 'panel-utama')
            ->where('initialMonitoringType', 'listrik_3_phase')
    );
});

test('monitoring default route always returns 404', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Gudang',
        'slug' => 'gudang',
        'deskripsi' => 'Lokasi monitoring gudang',
        'alamat' => 'Jl. Gudang',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/gudang/kwh',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('monitoring.index'))
        ->assertNotFound();
});

test('monitoring detail route returns 404 when lokasi has empty mqtt topic', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Ruang Panel',
        'slug' => 'ruang-panel',
        'deskripsi' => 'Lokasi tanpa topik',
        'alamat' => 'Jl. Panel',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => '',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('monitoring.show', ['lokasi' => $lokasi->slug]))
        ->assertNotFound();
});

test('monitoring detail route returns 404 when extra path segment is present', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel Area',
        'slug' => 'panel-area',
        'deskripsi' => 'Lokasi monitoring panel',
        'alamat' => 'Jl. Panel',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/panel-area/kwh',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get("/monitoring/{$lokasi->slug}/asas")
        ->assertNotFound();
});

test('moniotring typo route returns 404', function () {
    $user = User::factory()->create(['role' => 'superadmin']);

    $this
        ->actingAs($user)
        ->get('/moniotring')
        ->assertNotFound();
});

test('water page can be rendered for authenticated user', function () {
    $user = User::factory()->create(['role' => 'superadmin']);

    $response = $this
        ->actingAs($user)
        ->get(route('water.index'));

    $response->assertOk();

    $response->assertInertia(
        fn (Assert $page) => $page
            ->component('v2/water/water')
    );
});
