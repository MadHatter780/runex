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
        Schema::table('lokasi', function (Blueprint $table) {
            if (! Schema::hasColumn('lokasi', 'slug')) {
                $table->string('slug')->nullable()->after('nama_lokasi');
            }
        });

        $usedSlugs = [];

        DB::table('lokasi')
            ->select('id', 'nama_lokasi')
            ->orderBy('id')
            ->get()
            ->each(function (object $lokasi) use (&$usedSlugs): void {
                $baseSlug = Str::slug((string) $lokasi->nama_lokasi);
                if ($baseSlug === '') {
                    $baseSlug = 'lokasi';
                }

                $candidateSlug = $baseSlug;
                $counter = 2;

                while (in_array($candidateSlug, $usedSlugs, true)) {
                    $candidateSlug = "{$baseSlug}-{$counter}";
                    $counter++;
                }

                $usedSlugs[] = $candidateSlug;

                DB::table('lokasi')
                    ->where('id', $lokasi->id)
                    ->update(['slug' => $candidateSlug]);
            });

        Schema::table('lokasi', function (Blueprint $table) {
            if (! Schema::hasColumn('lokasi', 'slug')) {
                return;
            }

            $table->unique('slug');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lokasi', function (Blueprint $table) {
            if (! Schema::hasColumn('lokasi', 'slug')) {
                return;
            }

            $table->dropUnique('lokasi_slug_unique');
            $table->dropColumn('slug');
        });
    }
};
