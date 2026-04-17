<?php

namespace Database\Seeders;

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\TipeMonitoring;
use Illuminate\Database\Seeder;

class LokasiSeeder extends Seeder
{
    /**
     * Seed sample lokasi with coordinate data.
     */
    public function run(): void
    {
        $perusahaanMap = Perusahaan::query()
            ->pluck('id', 'nama_perusahaan');
        $tipeMonitoringMap = TipeMonitoring::query()
            ->pluck('id', 'kode');

        $lokasiList = [
            [
                'perusahaan' => 'PT Runex Teknologi',
                'nama_lokasi' => 'Main Panel Kantor',
                'foto_lokasi' => null,
                'deskripsi' => 'Panel utama kantor pusat untuk monitoring konsumsi energi harian.',
                'alamat' => 'Jl. Jenderal Sudirman No. 88, Jakarta Pusat',
                'koordinat_x' => 106.84513,
                'koordinat_y' => -6.21462,
                'topic' => 'esp32/data/kantor_kwh',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Runex Teknologi',
                'nama_lokasi' => 'Workshop Elektrikal',
                'foto_lokasi' => null,
                'deskripsi' => 'Area workshop untuk pengujian panel dan perangkat otomasi.',
                'alamat' => 'Jl. Gatot Subroto Kav. 21, Jakarta Selatan',
                'koordinat_x' => 106.84285,
                'koordinat_y' => -6.20874,
                'topic' => 'esp32/data/workshop_runex',
                'tipe_monitoring' => 'listrik_1_phase',
            ],
            [
                'perusahaan' => 'PT Nusantara Energi Digital',
                'nama_lokasi' => 'Control Room Energi',
                'foto_lokasi' => null,
                'deskripsi' => 'Ruang kontrol untuk pemantauan dashboard energi dan beban gedung.',
                'alamat' => 'Jl. Asia Afrika No. 12, Bandung',
                'koordinat_x' => 107.60981,
                'koordinat_y' => -6.91474,
                'topic' => 'esp32/data/control_room_ned',
                'tipe_monitoring' => 'air',
            ],
            [
                'perusahaan' => 'PT Nusantara Energi Digital',
                'nama_lokasi' => 'Panel Gedung A',
                'foto_lokasi' => null,
                'deskripsi' => 'Panel distribusi utama untuk operasional Gedung A.',
                'alamat' => 'Kawasan Bisnis NED Blok A3, Bandung',
                'koordinat_x' => 107.61522,
                'koordinat_y' => -6.90345,
                'topic' => 'esp32/data/panel_gedung_a',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Cakra Panel Indonesia',
                'nama_lokasi' => 'Pabrik Perakitan',
                'foto_lokasi' => null,
                'deskripsi' => 'Lini perakitan panel listrik dan inspeksi quality control.',
                'alamat' => 'Jl. Rungkut Industri Raya No. 5, Surabaya',
                'koordinat_x' => 112.75083,
                'koordinat_y' => -7.25747,
                'topic' => 'esp32/data/pabrik_cakra',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Cakra Panel Indonesia',
                'nama_lokasi' => 'Gudang Material',
                'foto_lokasi' => null,
                'deskripsi' => 'Area penyimpanan material dan komponen panel distribusi.',
                'alamat' => 'Jl. Margomulyo Permai Blok C7, Surabaya',
                'koordinat_x' => 112.73811,
                'koordinat_y' => -7.25062,
                'topic' => 'esp32/data/gudang_material',
                'tipe_monitoring' => 'water',
            ],
            [
                'perusahaan' => 'PT Sumber Daya Otomasi',
                'nama_lokasi' => 'Plant Otomasi Timur',
                'foto_lokasi' => null,
                'deskripsi' => 'Plant produksi dengan integrasi sensor arus, tegangan, dan energi.',
                'alamat' => 'Jl. Industri Terpadu Km. 9, Semarang',
                'koordinat_x' => 110.36708,
                'koordinat_y' => -7.80139,
                'topic' => 'esp32/data/plant_otomasi_timur',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Sumber Daya Otomasi',
                'nama_lokasi' => 'Ruang Server Produksi',
                'foto_lokasi' => null,
                'deskripsi' => 'Ruang server untuk pengumpulan data dan otomasi proses produksi.',
                'alamat' => 'Jl. Industri Terpadu Km. 9 Gedung IT, Semarang',
                'koordinat_x' => 110.3755,
                'koordinat_y' => -7.78289,
                'topic' => 'esp32/data/server_produksi',
                'tipe_monitoring' => 'air',
            ],
        ];

        foreach ($lokasiList as $lokasi) {
            $perusahaanId = $perusahaanMap[$lokasi['perusahaan']] ?? null;

            if (! $perusahaanId) {
                continue;
            }

            $tipeMonitoring = $lokasi['tipe_monitoring'] ?? null;

            unset($lokasi['perusahaan'], $lokasi['tipe_monitoring']);
            $lokasi['perusahaan_id'] = $perusahaanId;
            $lokasi['tipe_monitoring_id'] = $tipeMonitoringMap[$tipeMonitoring] ?? null;

            Lokasi::query()->updateOrCreate(
                [
                    'perusahaan_id' => $perusahaanId,
                    'nama_lokasi' => $lokasi['nama_lokasi'],
                ],
                $lokasi,
            );
        }
    }
}
