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
        Schema::create('perusahaan_user', function (Blueprint $table) {
            $table->foreignId('perusahaan_id')
                ->constrained('perusahaan')
                ->cascadeOnDelete();
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['perusahaan_id', 'user_id']);
        });

        if (! Schema::hasColumn('users', 'perusahaan_id')) {
            return;
        }

        DB::table('users')
            ->select('id', 'perusahaan_id')
            ->whereNotNull('perusahaan_id')
            ->orderBy('id')
            ->chunkById(100, function ($users): void {
                $rows = collect($users)
                    ->map(fn (object $user): array => [
                        'perusahaan_id' => $user->perusahaan_id,
                        'user_id' => $user->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ])
                    ->all();

                if ($rows !== []) {
                    DB::table('perusahaan_user')->insertOrIgnore($rows);
                }
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('perusahaan_user');
    }
};
