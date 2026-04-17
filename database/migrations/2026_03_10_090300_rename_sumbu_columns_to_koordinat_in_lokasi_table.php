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
            if (
                Schema::hasColumn('lokasi', 'sumbu_x') &&
                ! Schema::hasColumn('lokasi', 'koordinat_x')
            ) {
                $table->renameColumn('sumbu_x', 'koordinat_x');
            }

            if (
                Schema::hasColumn('lokasi', 'sumbu_y') &&
                ! Schema::hasColumn('lokasi', 'koordinat_y')
            ) {
                $table->renameColumn('sumbu_y', 'koordinat_y');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lokasi', function (Blueprint $table) {
            if (
                Schema::hasColumn('lokasi', 'koordinat_x') &&
                ! Schema::hasColumn('lokasi', 'sumbu_x')
            ) {
                $table->renameColumn('koordinat_x', 'sumbu_x');
            }

            if (
                Schema::hasColumn('lokasi', 'koordinat_y') &&
                ! Schema::hasColumn('lokasi', 'sumbu_y')
            ) {
                $table->renameColumn('koordinat_y', 'sumbu_y');
            }
        });
    }
};
