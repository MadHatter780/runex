<?php

namespace Database\Factories;

use App\Models\TelegramUser;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TelegramUser>
 */
class TelegramUserFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'telegram_id' => (string) fake()->unique()->numberBetween(100000000, 999999999),
            'chat_id' => (string) fake()->unique()->numberBetween(100000000, 999999999),
            'username' => fake()->userName(),
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'registration_status' => 'pending',
            'registered_at' => now(),
            'is_confirmed' => false,
            'confirmed_at' => null,
        ];
    }
}
