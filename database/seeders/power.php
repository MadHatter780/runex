<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class power extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $rows = [];
        $count = 400;
        $now = now();

        for ($i = 0; $i < $count; $i += 1) {
            $voltage = fake()->randomFloat(2, 200, 240);
            $current = fake()->randomFloat(2, 0.5, 15);
            $power = round($voltage * $current, 2);

            $rows[] = [
                'voltage' => $voltage,
                'current' => $current,
                'power' => $power,
                'created_at' => $now->copy()->subMinutes($count - $i),
                'updated_at' => $now->copy()->subMinutes($count - $i),
            ];
        }

        DB::table('power')->insert($rows);
    }
}
