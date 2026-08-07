<?php

use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('admin pt role cannot access management pages', function () {
    $user = User::factory()->create([
        'role' => 'admin-pt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('management.lokasi'))
        ->assertForbidden();
});

test('operator role cannot create management records', function () {
    $user = User::factory()->create([
        'role' => 'operator',
    ]);

    $this
        ->actingAs($user)
        ->post(route('management.perusahaan.store'), [
            'nama_perusahaan' => 'PT Forbidden',
        ])
        ->assertForbidden();
});

test('administrator can access management pages', function () {
    $admin = User::factory()->create([
        'role' => 'admin',
    ]);

    Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Admin',
    ]);

    $this
        ->actingAs($admin)
        ->get(route('management.perusahaan'))
        ->assertSuccessful();
});
