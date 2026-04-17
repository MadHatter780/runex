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
        Schema::create('lokasi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perusahaan_id')
                ->constrained('perusahaan')
                ->cascadeOnDelete();
            $table->string('nama_lokasi');
            $table->string('foto_lokasi')->nullable();
            $table->text('deskripsi')->nullable();
            $table->double('koordinat_x');
            $table->double('koordinat_y');
            $table->string('topic')->nullable();
            $table->foreignId('tipe_monitoring_id')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lokasi');
    }
};
