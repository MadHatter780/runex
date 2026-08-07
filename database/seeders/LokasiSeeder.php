<?php

namespace Database\Seeders;

use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\TipeMonitoring;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class LokasiSeeder extends Seeder
{
    /**
     * Seed sample lokasi with coordinate data.
     */
    public function run(): void
    {
        collect([
            'listrik_3_phase' => 'Listrik 3 Phase',
            'listrik_1_phase' => 'Listrik 1 Phase',
            'water' => 'Water',
            'air' => 'Air',
        ])->each(function (string $nama, string $kode): void {
            TipeMonitoring::query()->updateOrCreate(
                ['kode' => $kode],
                [
                    'nama' => $nama,
                    'slug' => Str::slug($kode),
                ],
            );
        });

        $perusahaanMap = Perusahaan::query()
            ->pluck('id', 'nama_perusahaan');
        $tipeMonitoringMap = TipeMonitoring::query()
            ->pluck('id', 'kode');

        $lokasiList = [
            [
                'perusahaan' => 'PT Runex Teknologi',
                'nama_lokasi' => 'Jakarta - Main Panel Kantor',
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
                'nama_lokasi' => 'Bekasi - Workshop Elektrikal',
                'foto_lokasi' => null,
                'deskripsi' => 'Area workshop untuk pengujian panel dan perangkat otomasi.',
                'alamat' => 'Kawasan Industri MM2100, Cikarang Barat, Bekasi',
                'koordinat_x' => 107.08033,
                'koordinat_y' => -6.28438,
                'topic' => 'esp32/data/workshop_runex',
                'tipe_monitoring' => 'listrik_1_phase',
            ],
            [
                'perusahaan' => 'PT Nusantara Energi Digital',
                'nama_lokasi' => 'Bandung - Control Room Energi',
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
                'nama_lokasi' => 'Cirebon - Panel Gedung A',
                'foto_lokasi' => null,
                'deskripsi' => 'Panel distribusi utama untuk operasional Gedung A.',
                'alamat' => 'Jl. Dr. Cipto Mangunkusumo, Cirebon',
                'koordinat_x' => 108.55232,
                'koordinat_y' => -6.73202,
                'topic' => 'esp32/data/panel_gedung_a_cirebon',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Nusantara Energi Digital',
                'nama_lokasi' => 'Yogyakarta - Pompa Air Utilitas',
                'foto_lokasi' => null,
                'deskripsi' => 'Monitoring debit dan penggunaan air untuk area utilitas gedung.',
                'alamat' => 'Jl. Malioboro, Yogyakarta',
                'koordinat_x' => 110.36708,
                'koordinat_y' => -7.79558,
                'topic' => 'esp32/data/pompa_air_yogyakarta',
                'tipe_monitoring' => 'water',
            ],
            [
                'perusahaan' => 'PT Cakra Panel Indonesia',
                'nama_lokasi' => 'Surabaya - Pabrik Perakitan',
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
                'nama_lokasi' => 'Gresik - Gudang Material',
                'foto_lokasi' => null,
                'deskripsi' => 'Area penyimpanan material dan komponen panel distribusi.',
                'alamat' => 'Kawasan Industri Gresik, Gresik',
                'koordinat_x' => 112.65611,
                'koordinat_y' => -7.15665,
                'topic' => 'esp32/data/gudang_material_gresik',
                'tipe_monitoring' => 'water',
            ],
            [
                'perusahaan' => 'PT Cakra Panel Indonesia',
                'nama_lokasi' => 'Malang - Panel Gedung Produksi',
                'foto_lokasi' => null,
                'deskripsi' => 'Panel listrik untuk pemantauan beban produksi dan efisiensi energi.',
                'alamat' => 'Jl. Soekarno Hatta, Malang',
                'koordinat_x' => 112.6304,
                'koordinat_y' => -7.96662,
                'topic' => 'esp32/data/panel_produksi_malang',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Sumber Daya Otomasi',
                'nama_lokasi' => 'Semarang - Plant Otomasi Timur',
                'foto_lokasi' => null,
                'deskripsi' => 'Plant produksi dengan integrasi sensor arus, tegangan, dan energi.',
                'alamat' => 'Kawasan Industri Wijayakusuma, Semarang',
                'koordinat_x' => 110.34239,
                'koordinat_y' => -6.97165,
                'topic' => 'esp32/data/plant_otomasi_timur',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Sumber Daya Otomasi',
                'nama_lokasi' => 'Solo - Ruang Server Produksi',
                'foto_lokasi' => null,
                'deskripsi' => 'Ruang server untuk pengumpulan data dan otomasi proses produksi.',
                'alamat' => 'Jl. Slamet Riyadi, Surakarta',
                'koordinat_x' => 110.81667,
                'koordinat_y' => -7.56667,
                'topic' => 'esp32/data/server_produksi_solo',
                'tipe_monitoring' => 'air',
            ],
            [
                'perusahaan' => 'PT Sumber Daya Otomasi',
                'nama_lokasi' => 'Tegal - Monitoring Kompresor',
                'foto_lokasi' => null,
                'deskripsi' => 'Monitoring tekanan dan konsumsi listrik pada unit kompresor.',
                'alamat' => 'Jl. Gajah Mada, Tegal',
                'koordinat_x' => 109.14018,
                'koordinat_y' => -6.8797,
                'topic' => 'esp32/data/kompresor_tegal',
                'tipe_monitoring' => 'air',
            ],
            [
                'perusahaan' => 'PT Runex Teknologi',
                'nama_lokasi' => 'Tangerang - Panel Utility Plant',
                'foto_lokasi' => null,
                'deskripsi' => 'Panel utilitas untuk pemantauan beban produksi dan kebutuhan energi shift harian.',
                'alamat' => 'Kawasan Industri Jatake, Tangerang',
                'koordinat_x' => 106.58202,
                'koordinat_y' => -6.20746,
                'topic' => 'esp32/data/panel_utility_tangerang',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Nusantara Energi Digital',
                'nama_lokasi' => 'Karawang - Line Injection Molding',
                'foto_lokasi' => null,
                'deskripsi' => 'Monitoring energi lini injection molding untuk analisis konsumsi per batch produksi.',
                'alamat' => 'Kawasan Industri KIIC, Karawang',
                'koordinat_x' => 107.30016,
                'koordinat_y' => -6.32273,
                'topic' => 'esp32/data/injection_molding_karawang',
                'tipe_monitoring' => 'listrik_3_phase',
            ],
            [
                'perusahaan' => 'PT Cakra Panel Indonesia',
                'nama_lokasi' => 'Sidoarjo - Water Treatment Utility',
                'foto_lokasi' => null,
                'deskripsi' => 'Pemantauan flowrate, level, dan totalizer pada area water treatment utilitas.',
                'alamat' => 'Jl. Raya Taman, Sidoarjo',
                'koordinat_x' => 112.7183,
                'koordinat_y' => -7.44681,
                'topic' => 'esp32/data/water_treatment_sidoarjo',
                'tipe_monitoring' => 'water',
            ],
            [
                'perusahaan' => 'PT Sumber Daya Otomasi',
                'nama_lokasi' => 'Medan - Panel Cold Storage',
                'foto_lokasi' => null,
                'deskripsi' => 'Monitoring panel cold storage untuk menjaga stabilitas beban dan alarm operasional.',
                'alamat' => 'Kawasan Industri Medan, Deli Serdang',
                'koordinat_x' => 98.70407,
                'koordinat_y' => 3.5952,
                'topic' => 'esp32/data/cold_storage_medan',
                'tipe_monitoring' => 'listrik_1_phase',
            ],
            [
                'perusahaan' => 'PT Cakra Panel Indonesia',
                'nama_lokasi' => 'Makassar - Pump House Warehouse',
                'foto_lokasi' => null,
                'deskripsi' => 'Monitoring tekanan udara dan status pompa pada area gudang distribusi.',
                'alamat' => 'Kawasan Pergudangan Parangloe, Makassar',
                'koordinat_x' => 119.43273,
                'koordinat_y' => -5.14767,
                'topic' => 'esp32/data/pump_house_makassar',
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
            $lokasi['slug'] = Str::slug($lokasi['nama_lokasi']);
            $lokasi['is_portable'] = false;
            $lokasi['protocol'] = 'mqtt';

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
