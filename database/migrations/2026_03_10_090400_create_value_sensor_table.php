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
        Schema::create('value_sensor', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lokasi_id')
                ->constrained('lokasi')
                ->cascadeOnDelete();
            $table->string('parameter');
            $table->double('value');
            $table->string('satuan')->nullable();
            $table->timestamp('measured_at')->useCurrent();

            $table->index(['lokasi_id', 'parameter']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('value_sensor');
    }
};
