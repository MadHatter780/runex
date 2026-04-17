<?php

use App\Models\TipeMonitoring;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('tipe monitoring store and update generate slug', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('management.tipe-monitoring.store'), [
            'kode' => 'listrik_1_phase',
            'nama' => 'Listrik 1 Phase',
        ])
        ->assertRedirect();

    $tipeMonitoring = TipeMonitoring::query()
        ->where('kode', 'listrik_1_phase')
        ->firstOrFail();

    $this->assertDatabaseHas('tipe_monitoring', [
        'id' => $tipeMonitoring->id,
        'slug' => 'listrik-1-phase',
    ]);

    $this->actingAs($user)
        ->put(route('management.tipe-monitoring.update', ['tipeMonitoring' => $tipeMonitoring->id]), [
            'kode' => 'listrik_1_phase',
            'nama' => 'Listrik Utama',
            'remove_logo' => false,
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('tipe_monitoring', [
        'id' => $tipeMonitoring->id,
        'slug' => 'listrik-utama',
    ]);
});
