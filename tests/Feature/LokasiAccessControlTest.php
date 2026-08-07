<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('admin pt can open history for lokasi in their company', function () {
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT User Own',
    ]);
    $user = User::factory()->create([
        'role' => 'admin-pt',
        'perusahaan_id' => $perusahaan->id,
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel User',
        'slug' => 'panel-user',
        'deskripsi' => 'Lokasi user',
        'alamat' => 'Jl. User',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/user/panel',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('history.index', ['lokasi' => $lokasi->slug]))
        ->assertOk();
});

test('operator can open monitoring dashboard for lokasi in their company', function () {
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT User Dashboard',
    ]);
    $user = User::factory()->create([
        'role' => 'operator',
        'perusahaan_id' => $perusahaan->id,
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel Dashboard',
        'slug' => 'panel-dashboard',
        'deskripsi' => 'Lokasi dashboard user',
        'alamat' => 'Jl. Dashboard',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/user/dashboard',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('monitoring.show', ['lokasi' => $lokasi->slug]))
        ->assertOk();
});

test('admin pt cannot open history for lokasi outside their company', function () {
    $ownPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Own',
    ]);
    $otherPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Other',
    ]);
    $user = User::factory()->create([
        'role' => 'admin-pt',
        'perusahaan_id' => $ownPerusahaan->id,
    ]);
    $otherLokasi = Lokasi::query()->create([
        'perusahaan_id' => $otherPerusahaan->id,
        'nama_lokasi' => 'Panel Other',
        'slug' => 'panel-other',
        'deskripsi' => 'Lokasi perusahaan lain',
        'alamat' => 'Jl. Other',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/other/panel',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('history.index', ['lokasi' => $otherLokasi->slug]))
        ->assertForbidden();
});

test('home map only returns lokasi visible to the user company', function () {
    $ownPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Own Map',
    ]);
    $otherPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Other Map',
    ]);
    $user = User::factory()->create([
        'role' => 'admin-pt',
        'perusahaan_id' => $ownPerusahaan->id,
    ]);

    Lokasi::query()->create([
        'perusahaan_id' => $ownPerusahaan->id,
        'nama_lokasi' => 'Panel Own Map',
        'slug' => 'panel-own-map',
        'deskripsi' => 'Lokasi milik user',
        'alamat' => 'Jl. Own',
        'is_portable' => false,
        'koordinat_x' => 110.1,
        'koordinat_y' => -7.1,
        'topic' => 'esp32/own/map',
        'protocol' => 'mqtt',
    ]);
    Lokasi::query()->create([
        'perusahaan_id' => $otherPerusahaan->id,
        'nama_lokasi' => 'Panel Other Map',
        'slug' => 'panel-other-map',
        'deskripsi' => 'Lokasi perusahaan lain',
        'alamat' => 'Jl. Other',
        'is_portable' => false,
        'koordinat_x' => 110.2,
        'koordinat_y' => -7.2,
        'topic' => 'esp32/other/map',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('home.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/home')
            ->has('lokasi', 1)
            ->where('lokasi.0.nama_lokasi', 'Panel Own Map')
        );
});

test('operator receives sidebar links for visible lokasi dashboard and history', function () {
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Sidebar',
    ]);
    $user = User::factory()->create([
        'role' => 'operator',
        'perusahaan_id' => $perusahaan->id,
    ]);

    Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Panel Sidebar',
        'slug' => 'panel-sidebar',
        'deskripsi' => 'Lokasi sidebar',
        'alamat' => 'Jl. Sidebar',
        'is_portable' => false,
        'koordinat_x' => 110.3,
        'koordinat_y' => -7.3,
        'topic' => 'esp32/sidebar/panel',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('home.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('sidebarLokasi.0.nama_lokasi', 'Panel Sidebar')
            ->where('sidebarLokasi.0.slug', 'panel-sidebar')
            ->where('sidebarLokasi.0.has_monitoring', true)
        );
});

test('history api rejects lokasi outside admin pt company', function () {
    $ownPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Own Api',
    ]);
    $otherPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Other Api',
    ]);
    $user = User::factory()->create([
        'role' => 'admin-pt',
        'perusahaan_id' => $ownPerusahaan->id,
    ]);
    $otherLokasi = Lokasi::query()->create([
        'perusahaan_id' => $otherPerusahaan->id,
        'nama_lokasi' => 'Panel Other Api',
        'slug' => 'panel-other-api',
        'deskripsi' => 'Lokasi perusahaan lain',
        'alamat' => 'Jl. Other',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/other/api',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('api.history.kwh-table', [
            'lokasi' => $otherLokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-01',
        ]))
        ->assertForbidden();
});
