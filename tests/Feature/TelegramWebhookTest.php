<?php

use App\Models\TelegramUser;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

uses(RefreshDatabase::class);

test('telegram user data is stored as pending when starting the bot', function () {
    config(['services.telegram.bot_token' => 'test-token']);
    Log::spy();
    Http::preventStrayRequests();
    Http::fake([
        'api.telegram.org/*' => Http::response(['ok' => true]),
    ]);

    $this->postJson('/api/telegram/webhook', [
        'message' => [
            'chat' => [
                'id' => 987654321,
            ],
            'text' => '/start',
            'from' => [
                'id' => 123456789,
                'username' => 'budi',
                'first_name' => 'Budi',
                'last_name' => 'Santoso',
            ],
        ],
    ])->assertSuccessful()
        ->assertJson(['ok' => true]);

    $this->assertDatabaseHas('telegram_users', [
        'telegram_id' => '123456789',
        'chat_id' => '987654321',
        'username' => 'budi',
        'first_name' => 'Budi',
        'last_name' => 'Santoso',
        'registration_status' => 'pending',
        'is_confirmed' => false,
    ]);

    Http::assertSent(function (Request $request): bool {
        return $request->url() === 'https://api.telegram.org/bottest-token/sendMessage'
            && $request['chat_id'] === 987654321
            && str_contains($request['text'], 'pending list')
            && str_contains($request['text'], 'Telegram ID: 123456789');
    });
});

test('telegram start updates existing confirmed user without moving it back to pending', function () {
    TelegramUser::factory()->create([
        'telegram_id' => '123456789',
        'chat_id' => '111',
        'username' => 'old_username',
        'registration_status' => 'approved',
        'is_confirmed' => true,
        'confirmed_at' => now(),
    ]);

    config(['services.telegram.bot_token' => 'test-token']);
    Log::spy();
    Http::preventStrayRequests();
    Http::fake([
        'api.telegram.org/*' => Http::response(['ok' => true]),
    ]);

    $this->postJson('/api/telegram/webhook', [
        'message' => [
            'chat' => [
                'id' => 222,
            ],
            'text' => '/start',
            'from' => [
                'id' => 123456789,
                'username' => 'new_username',
                'first_name' => 'Budi',
                'last_name' => 'Santoso',
            ],
        ],
    ])->assertSuccessful();

    expect(TelegramUser::query()->count())->toBe(1);

    $this->assertDatabaseHas('telegram_users', [
        'telegram_id' => '123456789',
        'chat_id' => '222',
        'username' => 'new_username',
        'registration_status' => 'approved',
        'is_confirmed' => true,
    ]);
});

test('telegram start accepts bot username suffix in groups', function () {
    config(['services.telegram.bot_token' => 'test-token']);
    Log::spy();
    Http::preventStrayRequests();
    Http::fake([
        'api.telegram.org/*' => Http::response(['ok' => true]),
    ]);

    $this->postJson('/api/telegram/webhook', [
        'message' => [
            'chat' => [
                'id' => -100123456789,
            ],
            'text' => '/start@MesMonitoringBot',
            'from' => [
                'id' => 123456789,
                'username' => 'budi',
                'first_name' => 'Budi',
                'last_name' => 'Santoso',
            ],
        ],
    ])->assertSuccessful();

    $this->assertDatabaseHas('telegram_users', [
        'telegram_id' => '123456789',
        'chat_id' => '-100123456789',
        'username' => 'budi',
        'registration_status' => 'pending',
        'is_confirmed' => false,
    ]);
});
