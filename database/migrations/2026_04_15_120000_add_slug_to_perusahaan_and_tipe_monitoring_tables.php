<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('perusahaan', function (Blueprint $table) {
            if (! Schema::hasColumn('perusahaan', 'slug')) {
                $table->string('slug')->nullable()->after('nama_perusahaan');
            }
        });

        Schema::table('tipe_monitoring', function (Blueprint $table) {
            if (! Schema::hasColumn('tipe_monitoring', 'slug')) {
                $table->string('slug')->nullable()->after('nama');
            }
        });

        $this->backfillPerusahaanSlugs();
        $this->backfillTipeMonitoringSlugs();

        Schema::table('perusahaan', function (Blueprint $table) {
            if (Schema::hasColumn('perusahaan', 'slug')) {
                $table->unique('slug');
            }
        });

        Schema::table('tipe_monitoring', function (Blueprint $table) {
            if (Schema::hasColumn('tipe_monitoring', 'slug')) {
                $table->unique('slug');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('perusahaan', function (Blueprint $table) {
            if (! Schema::hasColumn('perusahaan', 'slug')) {
                return;
            }

            $table->dropUnique('perusahaan_slug_unique');
            $table->dropColumn('slug');
        });

        Schema::table('tipe_monitoring', function (Blueprint $table) {
            if (! Schema::hasColumn('tipe_monitoring', 'slug')) {
                return;
            }

            $table->dropUnique('tipe_monitoring_slug_unique');
            $table->dropColumn('slug');
        });
    }

    private function backfillPerusahaanSlugs(): void
    {
        $usedSlugs = [];

        DB::table('perusahaan')
            ->select('id', 'nama_perusahaan')
            ->orderBy('id')
            ->get()
            ->each(function (object $perusahaan) use (&$usedSlugs): void {
                $candidateSlug = $this->buildUniqueSlug(
                    (string) $perusahaan->nama_perusahaan,
                    $usedSlugs,
                    'perusahaan'
                );

                $usedSlugs[] = $candidateSlug;

                DB::table('perusahaan')
                    ->where('id', $perusahaan->id)
                    ->update(['slug' => $candidateSlug]);
            });
    }

    private function backfillTipeMonitoringSlugs(): void
    {
        $usedSlugs = [];

        DB::table('tipe_monitoring')
            ->select('id', 'nama')
            ->orderBy('id')
            ->get()
            ->each(function (object $tipeMonitoring) use (&$usedSlugs): void {
                $candidateSlug = $this->buildUniqueSlug(
                    (string) $tipeMonitoring->nama,
                    $usedSlugs,
                    'tipe-monitoring'
                );

                $usedSlugs[] = $candidateSlug;

                DB::table('tipe_monitoring')
                    ->where('id', $tipeMonitoring->id)
                    ->update(['slug' => $candidateSlug]);
            });
    }

    /**
     * @param  array<int, string>  $usedSlugs
     */
    private function buildUniqueSlug(string $source, array $usedSlugs, string $fallback): string
    {
        $baseSlug = Str::slug($source);

        if ($baseSlug === '') {
            $baseSlug = $fallback;
        }

        $candidateSlug = $baseSlug;
        $counter = 2;

        while (in_array($candidateSlug, $usedSlugs, true)) {
            $candidateSlug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $candidateSlug;
    }
};
