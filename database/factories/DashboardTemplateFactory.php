<?php

namespace Database\Factories;

use App\Models\DashboardTemplate;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<DashboardTemplate>
 */
class DashboardTemplateFactory extends Factory
{
    protected $model = DashboardTemplate::class;

    public function definition(): array
    {
        return [
            'name' => 'Template '.fake()->words(2, true),
            'slug' => Str::slug(fake()->unique()->words(3, true)),
            'description' => fake()->sentence(),
            'dashboard_cards' => [
                [
                    'title' => 'Listrik Boiler',
                    'subtitle' => 'Panel utama boiler plant',
                    'category' => 'Energy',
                    'description' => 'Template dashboard energi untuk area boiler.',
                    'location' => 'Boiler Plant',
                    'imageUrl' => 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
                    'accent' => 'sky',
                ],
            ],
            'is_active' => true,
        ];
    }
}
