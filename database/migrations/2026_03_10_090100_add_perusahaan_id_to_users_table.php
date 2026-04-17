<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'perusahaan_id')) {
                $table->foreignId('perusahaan_id')
                    ->nullable()
                    ->after('role')
                    ->constrained('perusahaan')
                    ->nullOnDelete();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'perusahaan_id')) {
                $table->dropConstrainedForeignId('perusahaan_id');
            }
        });
    }
};
