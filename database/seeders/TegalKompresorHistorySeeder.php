<?php

namespace Database\Seeders;

use App\Models\Lokasi;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class TegalKompresorHistorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $lokasi = Lokasi::query()
            ->where('nama_lokasi', 'Tegal - Monitoring Kompresor')
            ->firstOrFail();

        $startAt = CarbonImmutable::create(2026, 5, 8, 0, 0, 0, 'Asia/Jakarta');
        $endAt = CarbonImmutable::create(2026, 5, 11, 23, 30, 0, 'Asia/Jakarta');
        $kwhTotal = 1842.75;
        $batch = [];

        for ($measuredAt = $startAt; $measuredAt->lte($endAt); $measuredAt = $measuredAt->addMinutes(30)) {
            $hour = (int) $measuredAt->format('G');
            $minute = (int) $measuredAt->format('i');
            $slot = ($hour * 2) + (int) ($minute / 30);
            $loadFactor = $this->resolveLoadFactor($hour);
            $cycleFactor = sin($slot / 3);
            $current = round(8.4 + ($loadFactor * 5.8) + ($cycleFactor * 0.45), 2);
            $voltage = round(224.5 + sin($slot / 5) * 2.8, 2);
            $powerFactor = round(0.84 + ($loadFactor * 0.08) + cos($slot / 6) * 0.01, 3);
            $power = round($voltage * $current * $powerFactor, 2);
            $apparentPower = round($voltage * $current, 2);
            $reactivePower = round(sqrt(max(($apparentPower ** 2) - ($power ** 2), 0)), 2);
            $frequency = round(50 + sin($slot / 4) * 0.06, 2);
            $kwhTotal = round($kwhTotal + ($power / 1000 * 0.5), 3);

            foreach ([
                'apparentPowerA' => [$apparentPower, ''],
                'currentA' => [$current, ''],
                'frequency' => [$frequency, ''],
                'kwh_total' => [$kwhTotal, ''],
                'powerA' => [$power, ''],
                'powerFactorA' => [$powerFactor, ''],
                'reactivePowerA' => [$reactivePower, ''],
                'voltageA' => [$voltage, ''],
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
                'apparentPowerA',
                'currentA',
                'frequency',
                'kwh_total',
                'powerA',
                'powerFactorA',
                'reactivePowerA',
                'voltageA',
            ])
            ->delete();

        foreach (array_chunk($batch, 500) as $records) {
            ValueSensor::query()->insert($records);
        }
    }

    private function resolveLoadFactor(int $hour): float
    {
        if ($hour >= 8 && $hour <= 17) {
            return 1;
        }

        if ($hour >= 18 && $hour <= 22) {
            return 0.62;
        }

        return 0.35;
    }
}
