<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('assigned user can access hourly kwh peaks api for lokasi', function () {
    $user = User::factory()->create(['role' => 'admin-pt']);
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
    $assignedUser = User::factory()->create(['role' => 'admin-pt']);
    $otherUser = User::factory()->create(['role' => 'admin-pt']);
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

test('assigned admin pt can access history kwh chart api with daily detail', function () {
    $user = User::factory()->create(['role' => 'admin-pt']);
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
        'value' => 340.7,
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
        ->assertJsonPath('data.0.values.kwh_total', 340.7)
        ->assertJsonPath('data.1.label', '2026-04-02')
        ->assertJsonPath('data.1.values.kwh_total', 401.5)
        ->assertJsonPath('parameters.selected.0', 'kwh_total');
});

test('history kwh chart api uses latest value inside each hourly bucket', function () {
    $user = User::factory()->create(['role' => 'admin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor Hourly Latest',
        'slug' => 'kantor-hourly-latest',
        'deskripsi' => 'Lokasi history hourly latest',
        'alamat' => 'Jl. Hourly',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-hourly-latest',
        'protocol' => 'mqtt',
    ]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 510.5,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:10:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 490.2,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:55:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 610.3,
        'satuan' => '',
        'measured_at' => '2026-04-01 09:05:00',
    ]);

    $this->actingAs($user)
        ->getJson(route('api.history.kwh-chart', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-01',
            'detail_level' => 'jam',
        ]))
        ->assertOk()
        ->assertJsonPath('data.0.label', '2026-04-01 08:00:00')
        ->assertJsonPath('data.0.values.kwh_total', 490.2)
        ->assertJsonPath('data.1.label', '2026-04-01 09:00:00')
        ->assertJsonPath('data.1.values.kwh_total', 610.3);
});

test('history kwh chart api can drill down selected hour using highest value per minute', function () {
    $user = User::factory()->create(['role' => 'admin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor Minute Peak',
        'slug' => 'kantor-minute-peak',
        'deskripsi' => 'Lokasi history minute peak',
        'alamat' => 'Jl. Minute',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-minute-peak',
        'protocol' => 'mqtt',
    ]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 100.1,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:10:10',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 120.4,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:10:45',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 115.2,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:11:20',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 999.9,
        'satuan' => '',
        'measured_at' => '2026-04-01 09:10:00',
    ]);

    $this->actingAs($user)
        ->getJson(route('api.history.kwh-chart', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-01',
            'detail_level' => 'menit',
            'hour' => 8,
        ]))
        ->assertOk()
        ->assertJsonPath('data.0.label', '2026-04-01 08:10:00')
        ->assertJsonPath('data.0.values.kwh_total', 120.4)
        ->assertJsonPath('data.1.label', '2026-04-01 08:11:00')
        ->assertJsonPath('data.1.values.kwh_total', 115.2)
        ->assertJsonMissingPath('data.2');
});

test('history chart api defaults to first available sensor parameter with unit metadata', function () {
    $user = User::factory()->create(['role' => 'admin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Kantor Sensor',
        'slug' => 'kantor-sensor',
        'deskripsi' => 'Lokasi sensor reusable',
        'alamat' => 'Jl. Sensor',
        'is_portable' => false,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/kantor-sensor',
        'protocol' => 'mqtt',
    ]);

    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'temperature',
        'value' => 31.5,
        'satuan' => 'C',
        'measured_at' => '2026-04-01 08:00:00',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'humidity',
        'value' => 72.4,
        'satuan' => '%',
        'measured_at' => '2026-04-01 08:00:00',
    ]);

    $this->actingAs($user)
        ->getJson(route('api.history.kwh-chart', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-01',
            'detail_level' => 'jam',
        ]))
        ->assertOk()
        ->assertJsonPath('parameters.available.0', 'humidity')
        ->assertJsonPath('parameters.available.1', 'temperature')
        ->assertJsonPath('parameters.selected.0', 'humidity')
        ->assertJsonPath('parameters.units.humidity', '%')
        ->assertJsonPath('data.0.values.humidity', 72.4);
});

test('history kwh chart api rejects minute detail without selected hour', function () {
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
        ->assertUnprocessable();
});

test('assigned admin pt can access history kwh table api with hourly detail', function () {
    $user = User::factory()->create(['role' => 'admin-pt']);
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

test('assigned admin pt can export history data as csv based on active filter', function () {
    $user = User::factory()->create(['role' => 'admin-pt']);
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
        ->toContain('frequency')
        ->toContain('Hz')
        ->toContain('49.98')
        ->not->toContain('kwh_total')
        ->not->toContain('501.2');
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
    $user = User::factory()->create(['role' => 'admin-pt']);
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
    $assignedUser = User::factory()->create(['role' => 'admin-pt']);
    $otherUser = User::factory()->create(['role' => 'admin-pt']);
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
