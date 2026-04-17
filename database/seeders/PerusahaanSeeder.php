<?php

namespace Database\Seeders;

use App\Models\Perusahaan;
use Illuminate\Database\Seeder;

class PerusahaanSeeder extends Seeder
{
    /**
     * Seed perusahaan sample data.
     */
    public function run(): void
    {
        $perusahaanList = [
            [
                'nama_perusahaan' => 'PT Runex Teknologi',
                'foto_perusahaan' => null,
                'deskripsi_perusahaan' => 'Perusahaan teknologi untuk kebutuhan monitoring dan otomasi industri.',
            ],
            [
                'nama_perusahaan' => 'PT Nusantara Energi Digital',
                'foto_perusahaan' => null,
                'deskripsi_perusahaan' => 'Berfokus pada solusi digitalisasi, energi, dan efisiensi operasional perusahaan.',
            ],
            [
                'nama_perusahaan' => 'PT Cakra Panel Indonesia',
                'foto_perusahaan' => null,
                'deskripsi_perusahaan' => 'Menyediakan layanan integrasi panel listrik, maintenance, dan pemantauan beban.',
            ],
            [
                'nama_perusahaan' => 'PT Sumber Daya Otomasi',
                'foto_perusahaan' => null,
                'deskripsi_perusahaan' => 'Mengembangkan sistem otomasi dan integrasi data untuk operasional pabrik dan gedung.',
            ],
        ];

        foreach ($perusahaanList as $perusahaan) {
            Perusahaan::query()->updateOrCreate(
                ['nama_perusahaan' => $perusahaan['nama_perusahaan']],
                $perusahaan,
            );
        }
    }
}
