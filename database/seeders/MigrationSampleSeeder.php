<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class MigrationSampleSeeder extends Seeder
{
    private const DEFAULT_ADMIN_PASSWORD = 'RuangIndustri123!';

    private const ADMIN_USERS = [
        [
            'name' => 'Admin PME',
            'email' => 'robbyuntung@ruangindustri.com',
            'legacy_email' => 'admin.pme@example.com',
        ],
        [
            'name' => 'Yaqub',
            'email' => 'yaqub@ruangindustri.com',
            'legacy_email' => null,
        ],
    ];

    /**
     * Seed only admin users.
     */
    public function run(): void
    {
        $now = now();

        if (Schema::hasTable('users')) {
            foreach (self::ADMIN_USERS as $adminUser) {
                $payloadUser = [
                    'name' => $adminUser['name'],
                    'email' => $adminUser['email'],
                    'password' => Hash::make(self::DEFAULT_ADMIN_PASSWORD),
                    'updated_at' => $now,
                ];

                if (Schema::hasColumn('users', 'email_verified_at')) {
                    $payloadUser['email_verified_at'] = $now;
                }
                if (Schema::hasColumn('users', 'photo_path')) {
                    $payloadUser['photo_path'] = null;
                }
                if (Schema::hasColumn('users', 'role')) {
                    $payloadUser['role'] = 'admin';
                }
                if (Schema::hasColumn('users', 'perusahaan_id')) {
                    $payloadUser['perusahaan_id'] = null;
                }

                $existingUser = DB::table('users')
                    ->where('email', $adminUser['email'])
                    ->first();

                if (! $existingUser) {
                    $existingUser = DB::table('users')
                        ->where(function ($query) use ($adminUser) {
                            if ($adminUser['legacy_email']) {
                                $query->where('email', $adminUser['legacy_email'])
                                    ->orWhere('name', $adminUser['name']);
                            } else {
                                $query->where('name', $adminUser['name']);
                            }
                        })
                        ->first();
                }

                if ($existingUser) {
                    DB::table('users')
                        ->where('id', $existingUser->id)
                        ->update($payloadUser);
                } else {
                    $payloadUser['created_at'] = $now;
                    DB::table('users')->insert($payloadUser);
                }
            }
        }
    }
}
