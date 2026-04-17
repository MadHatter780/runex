<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('assigned user can access hourly kwh peaks api for lokasi', function () {
    $user = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor A',
        'slug' => 'kantor-a',
        'deskripsi' => 'Lokasi utama',
        'alamat' => 'Jl. A',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-a',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$user->id]);
    $todayJakarta = CarbonImmutable::now('Asia/Jakarta');

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 100.1,
        'satuan' => '',
        'measured_at' => $todayJakarta->setTime(8, 10, 0),
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 110.2,
        'satuan' => '',
        'measured_at' => $todayJakarta->setTime(8, 40, 0),
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 210.3,
        'satuan' => '',
        'measured_at' => $todayJakarta->setTime(14, 1, 0),
    ]);

    $this->actingAs($user)
        ->getJson(route('api.monitoring.hourly-kwh-peaks', ['lokasi' => $lokasi->slug]))
        ->assertOk()
        ->assertJson([
            'data' => [
                ['hour' => 8, 'value' => 110.2],
                ['hour' => 14, 'value' => 210.3],
            ],
        ]);
});

test('unassigned user is forbidden from hourly kwh peaks api', function () {
    $assignedUser = User::factory()->create(['role' => 'user']);
    $otherUser = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor B',
        'slug' => 'kantor-b',
        'deskripsi' => 'Lokasi kedua',
        'alamat' => 'Jl. B',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-b',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$assignedUser->id]);

    $this->actingAs($otherUser)
        ->getJson(route('api.monitoring.hourly-kwh-peaks', ['lokasi' => $lokasi->slug]))
        ->assertForbidden();
});

test('superadmin can access hourly kwh peaks api without lokasi assignment', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor Superadmin',
        'slug' => 'kantor-superadmin',
        'deskripsi' => 'Lokasi superadmin',
        'alamat' => 'Jl. Superadmin',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-superadmin',
        'protocol' => 'mqtt',
    ]);

    $todayJakarta = CarbonImmutable::now('Asia/Jakarta');

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 300.5,
        'satuan' => '',
        'measured_at' => $todayJakarta->setTime(10, 15, 0),
    ]);

    $this->actingAs($user)
        ->getJson(route('api.monitoring.hourly-kwh-peaks', ['lokasi' => $lokasi->slug]))
        ->assertOk()
        ->assertJsonPath('data.0.hour', 10)
        ->assertJsonPath('data.0.value', 300.5);
});

test('assigned user can access history kwh chart api with daily detail', function () {
    $user = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor C',
        'slug' => 'kantor-c',
        'deskripsi' => 'Lokasi history',
        'alamat' => 'Jl. C',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-c',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$user->id]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 350.2,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:10:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 360.7,
        'satuan' => '',
        'measured_at' => '2026-04-01 21:30:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 401.5,
        'satuan' => '',
        'measured_at' => '2026-04-02 10:05:00',
    ]);

    $this->actingAs($user)
        ->getJson(route('api.history.kwh-chart', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-02',
            'detail_level' => 'hari',
        ]))
        ->assertOk()
        ->assertJsonPath('data.0.label', '2026-04-01')
        ->assertJsonPath('data.0.values.kwh_total', 360.7)
        ->assertJsonPath('data.1.label', '2026-04-02')
        ->assertJsonPath('data.1.values.kwh_total', 401.5)
        ->assertJsonPath('parameters.selected.0', 'kwh_total');
});

test('history kwh chart api rejects invalid detail level', function () {
    $user = User::factory()->create(['role' => 'admin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor D',
        'slug' => 'kantor-d',
        'deskripsi' => 'Lokasi history',
        'alamat' => 'Jl. D',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-d',
        'protocol' => 'mqtt',
    ]);

    $this->actingAs($user)
        ->getJson(route('api.history.kwh-chart', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-02',
            'detail_level' => 'menit',
        ]))
        ->assertStatus(422);
});

test('assigned user can access history kwh table api with hourly detail', function () {
    $user = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor E',
        'slug' => 'kantor-e',
        'deskripsi' => 'Lokasi tabel',
        'alamat' => 'Jl. E',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-e',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$user->id]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 10.2,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:10:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 11.8,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:45:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 18.1,
        'satuan' => '',
        'measured_at' => '2026-04-01 09:30:00',
    ]);

    $response = $this->actingAs($user)
        ->getJson(route('api.history.kwh-table', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-01',
            'detail_level' => 'jam',
            'per_page' => 10,
        ]));

    $response->assertSuccessful()
        ->assertJsonPath('meta.total', 3)
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('columns.0', 'kwh_total')
        ->assertJsonPath('data.0.values.kwh_total', 18.1);
});

test('assigned user can export history data as csv based on active filter', function () {
    $user = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor F',
        'slug' => 'kantor-f',
        'deskripsi' => 'Lokasi export',
        'alamat' => 'Jl. F',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-f',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$user->id]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 501.2,
        'satuan' => 'kWh',
        'measured_at' => '2026-04-16 10:00:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'frequency',
        'value' => 49.98,
        'satuan' => 'Hz',
        'measured_at' => '2026-04-16 10:00:00',
    ]);

    $response = $this->actingAs($user)->get(
        route('api.history.export', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-16',
            'end_date' => '2026-04-16',
            'format' => 'csv',
        ]),
    );

    $response->assertSuccessful()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8')
        ->assertHeader('content-disposition');

    expect($response->streamedContent())->toContain('measured_at')
        ->toContain('parameter')
        ->toContain('satuan')
        ->toContain('kwh_total')
        ->toContain('kWh')
        ->toContain('501.2')
        ->not->toContain('frequency')
        ->not->toContain('49.98');
});

test('history export api rejects invalid format', function () {
    $user = User::factory()->create(['role' => 'admin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor G',
        'slug' => 'kantor-g',
        'deskripsi' => 'Lokasi export',
        'alamat' => 'Jl. G',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-g',
        'protocol' => 'mqtt',
    ]);

    $this->actingAs($user)
        ->getJson(route('api.history.export', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-16',
            'end_date' => '2026-04-16',
            'format' => 'json',
        ]))
        ->assertUnprocessable()
        ->assertJsonPath('message', 'Format export harus csv atau excel.');
});

test('history export api can export selected parameter only', function () {
    $user = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor I',
        'slug' => 'kantor-i',
        'deskripsi' => 'Lokasi export',
        'alamat' => 'Jl. I',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-i',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$user->id]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 600.1,
        'satuan' => 'kWh',
        'measured_at' => '2026-04-16 10:00:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'frequency',
        'value' => 49.91,
        'satuan' => 'Hz',
        'measured_at' => '2026-04-16 10:00:00',
    ]);

    $response = $this->actingAs($user)->get(
        route('api.history.export', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-16',
            'end_date' => '2026-04-16',
            'format' => 'csv',
            'parameters' => 'frequency',
        ]),
    );

    $response->assertSuccessful();

    expect($response->streamedContent())->toContain('frequency')
        ->toContain('49.91')
        ->not->toContain('kwh_total')
        ->not->toContain('600.1');
});

test('history export api is forbidden for unassigned user', function () {
    $assignedUser = User::factory()->create(['role' => 'user']);
    $otherUser = User::factory()->create(['role' => 'user']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor H',
        'slug' => 'kantor-h',
        'deskripsi' => 'Lokasi export',
        'alamat' => 'Jl. H',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-h',
        'protocol' => 'mqtt',
    ]);

    $lokasi->users()->sync([$assignedUser->id]);

    $this->actingAs($otherUser)
        ->get(route('api.history.export', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-16',
            'end_date' => '2026-04-16',
            'format' => 'csv',
        ]))
        ->assertForbidden();
});
