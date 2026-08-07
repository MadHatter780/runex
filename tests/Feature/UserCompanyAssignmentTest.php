<?php

use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('operator create from user management does not assign perusahaan', function () {
    $admin = User::factory()->create([
        'role' => 'admin',
    ]);

    $response = $this
        ->actingAs($admin)
        ->post(route('management.user.store'), [
            'name' => 'Operator Baru',
            'email' => 'operator-baru@example.com',
            'role' => 'operator',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

    $response->assertRedirect();

    $user = User::query()
        ->where('email', 'operator-baru@example.com')
        ->firstOrFail();

    expect($user->perusahaan_id)->toBeNull();
    expect($user->perusahaan)->toHaveCount(0);
});

test('user update from user management keeps perusahaan empty', function () {
    $admin = User::factory()->create([
        'role' => 'admin',
    ]);

    $user = User::factory()->create([
        'role' => 'admin-pt',
        'perusahaan_id' => null,
    ]);

    $response = $this
        ->actingAs($admin)
        ->put(route('management.user.update', $user), [
            'name' => 'Operator Diperbarui',
            'email' => $user->email,
            'role' => 'admin',
            'password' => '',
            'password_confirmation' => '',
        ]);

    $response->assertRedirect();

    expect($user->fresh())
        ->name->toBe('Operator Diperbarui')
        ->role->toBe('admin')
        ->perusahaan_id->toBeNull();
});

test('user can assign multiple perusahaan from user management', function () {
    $admin = User::factory()->create([
        'role' => 'admin',
    ]);

    $firstPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Runex Teknologi',
    ]);
    $secondPerusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Nusantara Energi Digital',
    ]);

    $user = User::factory()->create([
        'role' => 'admin-pt',
        'perusahaan_id' => null,
    ]);

    $response = $this
        ->actingAs($admin)
        ->put(route('management.user.perusahaan.sync', $user), [
            'perusahaan_ids' => [
                $firstPerusahaan->id,
                $secondPerusahaan->id,
            ],
        ]);

    $response->assertRedirect();

    $freshUser = $user->fresh();

    expect($freshUser->perusahaan_id)->toBe($firstPerusahaan->id);

    $this->assertDatabaseHas('perusahaan_user', [
        'user_id' => $user->id,
        'perusahaan_id' => $firstPerusahaan->id,
    ]);
    $this->assertDatabaseHas('perusahaan_user', [
        'user_id' => $user->id,
        'perusahaan_id' => $secondPerusahaan->id,
    ]);
});

test('reset migration clears company assignments from users', function () {
    $firstUser = User::factory()->create([
        'perusahaan_id' => null,
    ]);
    $secondUser = User::factory()->create([
        'perusahaan_id' => null,
    ]);

    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT Runex Teknologi',
    ]);

    $perusahaan->users()->sync([
        $firstUser->id,
        $secondUser->id,
    ]);

    $migration = require database_path('migrations/2026_04_09_060126_reset_user_perusahaan_assignments.php');
    $migration->up();

    expect(User::query()->whereIn('id', [$firstUser->id, $secondUser->id])->whereNull('perusahaan_id')->count())->toBe(2);
    $this->assertDatabaseCount('perusahaan_user', 0);
});
