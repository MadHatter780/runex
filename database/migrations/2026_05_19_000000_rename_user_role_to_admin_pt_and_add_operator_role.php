<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')
            ->where('role', 'user')
            ->update(['role' => 'admin-pt']);

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role')
                ->default('operator')
                ->change();
        });
    }

    public function down(): void
    {
        DB::table('users')
            ->where('role', 'admin-pt')
            ->update(['role' => 'user']);

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role')
                ->default('user')
                ->change();
        });
    }
};
