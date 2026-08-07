<?php

use App\Models\TelegramUser;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('telegram pending list page shows pending registrations', function () {
    $user = User::factory()->create();

    TelegramUser::factory()->create([
        'telegram_id' => '123456789',
        'chat_id' => '987654321',
        'username' => 'budi',
        'first_name' => 'Budi',
        'last_name' => 'Santoso',
        'registration_status' => 'pending',
        'is_confirmed' => false,
    ]);

    TelegramUser::factory()->create([
        'telegram_id' => '222333444',
        'chat_id' => '555666777',
        'username' => 'approved_user',
        'registration_status' => 'approved',
        'is_confirmed' => true,
        'confirmed_at' => now(),
    ]);

    $this
        ->actingAs($user)
        ->get(route('management.telegram-users'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('v2/master-data/telegram-users/index')
            ->has('telegramUsers', 1)
            ->where('telegramUsers.0.telegram_id', '123456789')
            ->where('telegramUsers.0.registration_status', 'pending')
            ->where('filters.status', 'pending')
            ->where('stats.total', 2)
            ->where('stats.pending', 1)
            ->where('stats.approved', 1)
            ->where('stats.blocked', 0)
        );
});

test('telegram registration can be accepted', function () {
    $user = User::factory()->create();
    $telegramUser = TelegramUser::factory()->create([
        'telegram_id' => '123456789',
        'registration_status' => 'pending',
        'is_confirmed' => false,
        'confirmed_at' => null,
    ]);

    $this
        ->actingAs($user)
        ->put(route('management.telegram-users.approve', $telegramUser))
        ->assertRedirect();

    $this->assertDatabaseHas('telegram_users', [
        'id' => $telegramUser->id,
        'registration_status' => 'approved',
        'is_confirmed' => true,
    ]);

    expect($telegramUser->fresh()?->confirmed_at)->not->toBeNull();
});

test('telegram registration can be blocked', function () {
    $user = User::factory()->create();
    $telegramUser = TelegramUser::factory()->create([
        'telegram_id' => '123456789',
        'registration_status' => 'pending',
        'is_confirmed' => false,
    ]);

    $this
        ->actingAs($user)
        ->put(route('management.telegram-users.block', $telegramUser))
        ->assertRedirect();

    $this->assertDatabaseHas('telegram_users', [
        'id' => $telegramUser->id,
        'registration_status' => 'blocked',
        'is_confirmed' => false,
        'confirmed_at' => null,
    ]);
});

test('telegram registration can be deleted from pending list', function () {
    $user = User::factory()->create();
    $telegramUser = TelegramUser::factory()->create([
        'telegram_id' => '123456789',
        'registration_status' => 'pending',
    ]);

    $this
        ->actingAs($user)
        ->delete(route('management.telegram-users.destroy', $telegramUser))
        ->assertRedirect();

    $this->assertDatabaseMissing('telegram_users', [
        'id' => $telegramUser->id,
    ]);
});
