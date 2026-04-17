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
        if (! Schema::hasTable('lokasi_apis')) {
            Schema::create('lokasi_apis', function (Blueprint $table) {
                $table->id();
                $table->foreignId('lokasi_id')
                    ->unique()
                    ->constrained('lokasi')
                    ->cascadeOnDelete();
                $table->string('api_link', 2048)->nullable();
                $table->timestamps();
            });
        }

        if (Schema::hasColumn('lokasi', 'api_link')) {
            DB::table('lokasi')
                ->whereNotNull('api_link')
                ->where('api_link', '!=', '')
                ->orderBy('id')
                ->get(['id', 'api_link', 'created_at', 'updated_at'])
                ->each(function (object $lokasi): void {
                    DB::table('lokasi_apis')->updateOrInsert(
                        ['lokasi_id' => $lokasi->id],
                        [
                            'api_link' => $lokasi->api_link,
                            'created_at' => $lokasi->created_at ?? now(),
                            'updated_at' => $lokasi->updated_at ?? now(),
                        ],
                    );
                });

            Schema::table('lokasi', function (Blueprint $table) {
                $table->dropColumn('api_link');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('lokasi', 'api_link')) {
            Schema::table('lokasi', function (Blueprint $table) {
                $table->string('api_link', 2048)->nullable()->after('topic');
            });
        }

        if (Schema::hasTable('lokasi_apis')) {
            DB::table('lokasi_apis')
                ->orderBy('id')
                ->get(['lokasi_id', 'api_link'])
                ->each(function (object $lokasiApi): void {
                    DB::table('lokasi')
                        ->where('id', $lokasiApi->lokasi_id)
                        ->update(['api_link' => $lokasiApi->api_link]);
                });

            Schema::dropIfExists('lokasi_apis');
        }
    }
};
