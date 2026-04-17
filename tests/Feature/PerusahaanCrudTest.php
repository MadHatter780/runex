<?php

use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('perusahaan can be created updated and deleted', function () {
    $user = User::factory()->create();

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
