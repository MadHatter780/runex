<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('perusahaan page shows total operational locations instead of photo statistics', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Runex Teknologi',
        'foto_perusahaan' => 'perusahaan/runex.jpg',
    ]);

    Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Pabrik Utama',
        'koordinat_x' => 107.60981,
        'koordinat_y' => -6.91474,
    ]);

    $this
        ->actingAs($user)
        ->get(route('management.perusahaan'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/perusahaan/perusahaan-list')
            ->where('stats.total_lokasi', 1)
            ->missing('stats.dengan_foto'));
});

test('perusahaan can be created updated and deleted', function () {
    $user = User::factory()->create(['role' => 'superadmin']);

    $this
        ->actingAs($user)
        ->post(route('management.perusahaan.store'), [
            'nama_perusahaan' => 'PT Runex Teknologi',
            'deskripsi_perusahaan' => 'Perusahaan monitoring energi.',
        ])
        ->assertRedirect();

    $perusahaan = Perusahaan::query()
        ->where('nama_perusahaan', 'PT Runex Teknologi')
        ->firstOrFail();

    $this->assertDatabaseHas('perusahaan', [
        'id' => $perusahaan->id,
        'deskripsi_perusahaan' => 'Perusahaan monitoring energi.',
        'slug' => 'pt-runex-teknologi',
    ]);

    $this
        ->actingAs($user)
        ->put(route('management.perusahaan.update', $perusahaan), [
            'nama_perusahaan' => 'PT Runex Energi',
            'deskripsi_perusahaan' => 'Perusahaan monitoring energi terbaru.',
            'remove_foto_perusahaan' => false,
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('perusahaan', [
        'id' => $perusahaan->id,
        'nama_perusahaan' => 'PT Runex Energi',
        'deskripsi_perusahaan' => 'Perusahaan monitoring energi terbaru.',
        'slug' => 'pt-runex-energi',
    ]);

    $this
        ->actingAs($user)
        ->delete(route('management.perusahaan.destroy', $perusahaan))
        ->assertRedirect();

    $this->assertDatabaseMissing('perusahaan', [
        'id' => $perusahaan->id,
    ]);
});
