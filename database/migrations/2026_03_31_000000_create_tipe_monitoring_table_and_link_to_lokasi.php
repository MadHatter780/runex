<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tipe_monitoring', function (Blueprint $table) {
            $table->id();
            $table->string('kode')->unique();
            $table->string('nama');
            $table->timestamps();
        });

        DB::table('tipe_monitoring')->insert([
            [
                'kode' => 'listrik_3_phase',
                'nama' => 'Listrik 3 Phase',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'kode' => 'listrik_1_phase',
                'nama' => 'Listrik 1 Phase',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'kode' => 'water',
                'nama' => 'Water',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'kode' => 'air',
                'nama' => 'Air',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        Schema::table('lokasi', function (Blueprint $table) {
            if (! Schema::hasColumn('lokasi', 'tipe_monitoring_id')) {
                $table->foreignId('tipe_monitoring_id')
                    ->nullable()
                    ->after('topic');
            }
        });

        Schema::table('lokasi', function (Blueprint $table) {
            $table->foreign('tipe_monitoring_id')
                ->references('id')
                ->on('tipe_monitoring')
                ->nullOnDelete();
        });

        if (Schema::hasTable('lokasi_monitoring')) {
            $monitoringRows = DB::table('lokasi_monitoring')->get();
            $tipeMap = DB::table('tipe_monitoring')->pluck('id', 'kode');

            foreach ($monitoringRows as $monitoring) {
                $tipeMonitoringId = $tipeMap[$monitoring->monitoring_type] ?? null;

                if (! $tipeMonitoringId) {
                    continue;
                }

                DB::table('lokasi')
                    ->where('id', $monitoring->lokasi_id)
                    ->update([
                        'tipe_monitoring_id' => $tipeMonitoringId,
                        'updated_at' => now(),
                    ]);
            }

            Schema::dropIfExists('lokasi_monitoring');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::create('lokasi_monitoring', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lokasi_id')
                ->unique()
                ->constrained('lokasi')
                ->cascadeOnDelete();
            $table->string('monitoring_type');
            $table->timestamps();
        });

        $lokasiRows = DB::table('lokasi')
            ->whereNotNull('tipe_monitoring_id')
            ->get();

        $tipeMap = DB::table('tipe_monitoring')->pluck('kode', 'id');

        foreach ($lokasiRows as $lokasi) {
            $monitoringType = $tipeMap[$lokasi->tipe_monitoring_id] ?? null;

            if (! $monitoringType) {
                continue;
            }

            DB::table('lokasi_monitoring')->updateOrInsert(
                ['lokasi_id' => $lokasi->id],
                [
                    'monitoring_type' => $monitoringType,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            );
        }

        Schema::table('lokasi', function (Blueprint $table) {
            $table->dropConstrainedForeignId('tipe_monitoring_id');
        });

        Schema::dropIfExists('tipe_monitoring');
    }
};
