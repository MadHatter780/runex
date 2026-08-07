<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('lokasi can be created with assigned users and displayed on the page', function () {
    $authUser = User::factory()->create([
        'role' => 'admin',
    ]);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Runex Teknologi',
    ]);

    $firstAssignedUser = User::factory()->create([
        'name' => 'Yaqub',
        'email' => 'yaqub@example.com',
        'role' => 'admin',
        'perusahaan_id' => $perusahaan->id,
    ]);
    $secondAssignedUser = User::factory()->create([
        'name' => 'Admin PME',
        'email' => 'adminpme@example.com',
        'role' => 'operator',
        'perusahaan_id' => $perusahaan->id,
    ]);

    $firstAssignedUser->perusahaan()->sync([$perusahaan->id]);
    $secondAssignedUser->perusahaan()->sync([$perusahaan->id]);

    $response = $this
        ->actingAs($authUser)
        ->post(route('management.lokasi.store'), [
            'perusahaan_id' => $perusahaan->id,
            'nama_lokasi' => 'Main Panel Kantor',
            'deskripsi' => 'Lokasi contoh untuk data sensor.',
            'alamat' => 'Gedung kantor utama',
            'koordinat_x' => 106.84513,
            'koordinat_y' => -6.21462,
            'topic' => 'esp32/data/kantor_kwh',
            'user_ids' => [
                $firstAssignedUser->id,
                $secondAssignedUser->id,
            ],
        ]);

    $lokasi = Lokasi::query()->firstOrFail();

    $response->assertRedirect();

    $this->assertDatabaseHas('lokasi', [
        'id' => $lokasi->id,
        'topic' => 'esp32/data/kantor_kwh',
        'protocol' => 'mqtt',
    ]);

    $this->assertDatabaseHas('lokasi_user', [
        'lokasi_id' => $lokasi->id,
        'user_id' => $firstAssignedUser->id,
    ]);
    $this->assertDatabaseHas('lokasi_user', [
        'lokasi_id' => $lokasi->id,
        'user_id' => $secondAssignedUser->id,
    ]);

    $this->actingAs($authUser)
        ->get(route('management.lokasi'))
        ->assertOk()
        ->assertSee('Main Panel Kantor')
        ->assertSee('Yaqub')
        ->assertSee('Admin PME');
});

test('updating lokasi without user_ids keeps existing assigned users', function () {
    $authUser = User::factory()->create([
        'role' => 'admin',
    ]);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Runex Teknologi',
    ]);
    $assignedUser = User::factory()->create([
        'name' => 'Yaqub',
        'email' => 'yaqub@example.com',
        'role' => 'admin',
        'perusahaan_id' => $perusahaan->id,
    ]);

    $assignedUser->perusahaan()->sync([$perusahaan->id]);

    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Main Panel Kantor',
        'deskripsi' => 'Lokasi contoh untuk data sensor.',
        'alamat' => 'Gedung kantor utama',
        'koordinat_x' => 106.84513,
        'koordinat_y' => -6.21462,
        'topic' => 'esp32/data/kantor_kwh',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$assignedUser->id]);

    $this->actingAs($authUser)
        ->put(route('management.lokasi.update', $lokasi), [
            'perusahaan_id' => $perusahaan->id,
            'nama_lokasi' => 'Main Panel Kantor Update',
            'deskripsi' => 'Lokasi contoh untuk data sensor yang diperbarui.',
            'alamat' => 'Gedung kantor utama',
            'koordinat_x' => 106.84513,
            'koordinat_y' => -6.21462,
            'topic' => 'esp32/data/kantor_kwh',
            'protocol' => 'mqtt',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('lokasi_user', [
        'lokasi_id' => $lokasi->id,
        'user_id' => $assignedUser->id,
    ]);
});

test('lokasi assignment ignores users outside selected perusahaan', function () {
    $authUser = User::factory()->create([
        'role' => 'admin',
    ]);
    $perusahaanA = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT A',
    ]);
    $perusahaanB = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT B',
    ]);

    $validUser = User::factory()->create([
        'name' => 'User A',
        'email' => 'user-a@example.com',
        'perusahaan_id' => $perusahaanA->id,
    ]);
    $invalidUser = User::factory()->create([
        'name' => 'User B',
        'email' => 'user-b@example.com',
        'perusahaan_id' => $perusahaanB->id,
    ]);

    $validUser->perusahaan()->sync([$perusahaanA->id]);
    $invalidUser->perusahaan()->sync([$perusahaanB->id]);

    $response = $this
        ->actingAs($authUser)
        ->post(route('management.lokasi.store'), [
            'perusahaan_id' => $perusahaanA->id,
            'nama_lokasi' => 'Lokasi A',
            'deskripsi' => 'Lokasi A',
            'alamat' => 'Alamat A',
            'koordinat_x' => 106.8,
            'koordinat_y' => -6.2,
            'topic' => 'esp32/a',
            'user_ids' => [
                $validUser->id,
                $invalidUser->id,
            ],
        ]);

    $response->assertRedirect();

    $lokasi = Lokasi::query()->where('nama_lokasi', 'Lokasi A')->firstOrFail();

    $this->assertDatabaseHas('lokasi_user', [
        'lokasi_id' => $lokasi->id,
        'user_id' => $validUser->id,
    ]);
    $this->assertDatabaseMissing('lokasi_user', [
        'lokasi_id' => $lokasi->id,
        'user_id' => $invalidUser->id,
    ]);
});
