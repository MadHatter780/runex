<?php

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\User;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('history page requires date filter before showing data', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Portabel RII',
        'slug' => 'portabel-rii',
        'deskripsi' => 'Lokasi portabel',
        'alamat' => 'Jl. Portabel',
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/portabel/rii',
        'protocol' => 'mqtt',
    ]);

    $this
        ->actingAs($user)
        ->get(route('history.index', ['lokasi' => $lokasi->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/history')
            ->where('lokasiSlug', 'portabel-rii')
            ->where('showData', false)
            ->where('filters.start_date', null)
            ->where('filters.end_date', null)
            ->where('filters.detail_level', 'jam')
        );
});

test('history page enables data view when date range is provided', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Portabel RII',
        'slug' => 'portabel-rii',
        'deskripsi' => 'Lokasi portabel',
        'alamat' => 'Jl. Portabel',
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/portabel/rii',
        'protocol' => 'mqtt',
    ]);
    ValueSensor::query()->create([
        'lokasi_id' => $lokasi->id,
        'parameter' => 'kwh_total',
        'value' => 42.7,
        'satuan' => '',
        'measured_at' => '2026-04-01 08:10:00',
    ]);

    $this
        ->actingAs($user)
        ->get(route('history.index', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-01',
            'end_date' => '2026-04-16',
            'detail_level' => 'hari',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/history')
            ->where('showData', true)
            ->where('filters.start_date', '2026-04-01')
            ->where('filters.end_date', '2026-04-16')
            ->where('filters.detail_level', 'hari')
            ->where('tableData.columns.0', 'kwh_total')
            ->has('tableData.data', 1)
            ->where('tableData.meta.total', 1)
        );
});

test('history page can open direct page 3 without empty rows when data exists', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Portabel RII',
        'slug' => 'portabel-rii',
        'deskripsi' => 'Lokasi portabel',
        'alamat' => 'Jl. Portabel',
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/portabel/rii',
        'protocol' => 'mqtt',
    ]);

    $start = CarbonImmutable::create(2026, 4, 16, 12, 0, 0, 'Asia/Jakarta');
    for ($i = 0; $i < 30; $i++) {
        ValueSensor::query()->create([
            'lokasi_id' => $lokasi->id,
            'parameter' => 'kwh_total',
            'value' => 100 + $i,
            'satuan' => 'kWh',
            'measured_at' => $start->addMinutes($i),
        ]);
    }

    $this
        ->actingAs($user)
        ->get(route('history.index', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-16',
            'end_date' => '2026-04-16',
            'detail_level' => 'jam',
            'page' => 3,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/history')
            ->where('tableData.meta.current_page', 3)
            ->where('tableData.meta.last_page', 3)
            ->has('tableData.data', 6)
        );
});

test('history table can be sorted by sensor column before pagination', function () {
    $user = User::factory()->create(['role' => 'superadmin']);
    $perusahaan = Perusahaan::query()->create([
        'nama_perusahaan' => 'PT RII',
    ]);
    $lokasi = Lokasi::query()->create([
        'perusahaan_id' => $perusahaan->id,
        'nama_lokasi' => 'Portabel RII',
        'slug' => 'portabel-rii',
        'deskripsi' => 'Lokasi portabel',
        'alamat' => 'Jl. Portabel',
        'is_portable' => true,
        'koordinat_x' => null,
        'koordinat_y' => null,
        'topic' => 'esp32/portabel/rii',
        'protocol' => 'mqtt',
    ]);

    foreach ([30, 10, 20] as $index => $value) {
        ValueSensor::query()->create([
            'lokasi_id' => $lokasi->id,
            'parameter' => 'kwh_total',
            'value' => $value,
            'satuan' => 'kWh',
            'measured_at' => CarbonImmutable::create(2026, 4, 16, 8 + $index, 0, 0, 'Asia/Jakarta'),
        ]);
    }

    $this
        ->actingAs($user)
        ->get(route('history.index', [
            'lokasi' => $lokasi->slug,
            'start_date' => '2026-04-16',
            'end_date' => '2026-04-16',
            'detail_level' => 'jam',
            'sort_by' => 'kwh_total',
            'sort_dir' => 'asc',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/kantor/pme/history')
            ->where('filters.sort_by', 'kwh_total')
            ->where('filters.sort_dir', 'asc')
            ->where('tableData.meta.sort_by', 'kwh_total')
            ->where('tableData.meta.sort_dir', 'asc')
            ->where('tableData.data.0.values.kwh_total', 10)
            ->where('tableData.data.1.values.kwh_total', 20)
            ->where('tableData.data.2.values.kwh_total', 30)
        );
});
