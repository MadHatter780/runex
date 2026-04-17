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
        Schema::table('lokasi', function (Blueprint $table) {
            if (! Schema::hasColumn('lokasi', 'is_portable')) {
                $table->boolean('is_portable')->default(false)->after('alamat');
            }

            if (Schema::hasColumn('lokasi', 'koordinat_x')) {
                $table->double('koordinat_x')->nullable()->change();
            }

            if (Schema::hasColumn('lokasi', 'koordinat_y')) {
                $table->double('koordinat_y')->nullable()->change();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lokasi', function (Blueprint $table) {
            if (Schema::hasColumn('lokasi', 'is_portable')) {
                $table->dropColumn('is_portable');
            }

            if (Schema::hasColumn('lokasi', 'koordinat_x')) {
                $table->double('koordinat_x')->nullable(false)->change();
            }

            if (Schema::hasColumn('lokasi', 'koordinat_y')) {
                $table->double('koordinat_y')->nullable(false)->change();
            }
        });
    }
};
