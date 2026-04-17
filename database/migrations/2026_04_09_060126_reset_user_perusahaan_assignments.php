<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasColumn('users', 'perusahaan_id')) {
            DB::table('users')->update([
                'perusahaan_id' => null,
            ]);
        }

        if (Schema::hasTable('perusahaan_user')) {
            DB::table('perusahaan_user')->delete();
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
