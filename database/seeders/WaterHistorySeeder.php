<?php

namespace Database\Seeders;

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\TipeMonitoring;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class WaterHistorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $perusahaan = Perusahaan::query()->firstOrCreate([
            'nama_perusahaan' => 'PT Runex Teknologi',
        ]);

        $tipeMonitoring = TipeMonitoring::query()->updateOrCreate(
            ['kode' => 'water'],
            [
                'nama' => 'Water',
                'slug' => 'water',
            ],
        );

        $lokasi = Lokasi::query()->updateOrCreate(
            [
                'perusahaan_id' => $perusahaan->id,
                'nama_lokasi' => 'Tangerang - Water Tank Utility',
            ],
            [
                'slug' => Str::slug('Tangerang - Water Tank Utility'),
                'foto_lokasi' => null,
                'deskripsi' => 'Monitoring flowrate, totalizer, dan level tangki air utilitas.',
                'alamat' => 'Jl. Industri Raya, Tangerang',
                'is_portable' => false,
                'koordinat_x' => 106.63189,
                'koordinat_y' => -6.17831,
                'topic' => 'esp32/data/water_tank_tangerang',
                'protocol' => 'mqtt',
                'tipe_monitoring_id' => $tipeMonitoring->id,
            ],
        );

        $startAt = CarbonImmutable::create(2026, 5, 8, 0, 0, 0, 'Asia/Jakarta');
        $endAt = CarbonImmutable::create(2026, 5, 11, 23, 30, 0, 'Asia/Jakarta');
        $totalizer = 1248.5;
        $batch = [];

        for ($measuredAt = $startAt; $measuredAt->lte($endAt); $measuredAt = $measuredAt->addMinutes(30)) {
            $hour = (int) $measuredAt->format('G');
            $minute = (int) $measuredAt->format('i');
            $slot = ($hour * 2) + (int) ($minute / 30);
            $usageFactor = $this->resolveUsageFactor($hour);
            $flowrate = round(42 + ($usageFactor * 68) + sin($slot / 4) * 7.5, 2);
            $level = round(max(18, min(96, 72 + cos($slot / 5) * 14 - ($usageFactor * 10))), 2);
            $totalizer = round($totalizer + (($flowrate * 30) / 1000), 3);

            foreach ([
                'flowrate' => [$flowrate, 'L/min'],
                'totalizer' => [$totalizer, 'm3'],
                'level' => [$level, '%'],
            ] as $parameter => [$value, $satuan]) {
                $batch[] = [
                    'lokasi_id' => $lokasi->id,
                    'parameter' => $parameter,
                    'value' => $value,
                    'satuan' => $satuan,
                    'measured_at' => $measuredAt->toDateTimeString(),
                ];
            }
        }

        ValueSensor::query()
            ->where('lokasi_id', $lokasi->id)
            ->whereBetween('measured_at', [$startAt, $endAt])
            ->whereIn('parameter', [
                'flowrate',
                'totalizer',
                'level',
            ])
            ->delete();

        foreach (array_chunk($batch, 500) as $records) {
            ValueSensor::query()->insert($records);
        }
    }

    private function resolveUsageFactor(int $hour): float
    {
        if ($hour >= 6 && $hour <= 9) {
            return 1;
        }

        if ($hour >= 16 && $hour <= 20) {
            return 0.85;
        }

        if ($hour >= 10 && $hour <= 15) {
            return 0.55;
        }

        return 0.25;
    }
}
