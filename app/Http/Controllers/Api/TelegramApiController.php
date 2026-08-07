<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TelegramUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramApiController extends Controller
{
    public function webhook(Request $request): JsonResponse
    {
        $message = $request->input('message');

        if (! $message) {
            return response()->json(['ok' => true]);
        }

        $chatId = $message['chat']['id'] ?? null;
        $text = $message['text'] ?? '';

        $from = $message['from'] ?? [];

        $telegramId = $from['id'] ?? null;
        $username = $from['username'] ?? null;
        $firstName = $from['first_name'] ?? null;
        $lastName = $from['last_name'] ?? null;

        Log::info('Telegram user data', [
            'chat_id' => $chatId,
            'telegram_id' => $telegramId,
            'username' => $username,
            'first_name' => $firstName,
            'last_name' => $lastName,
            'text' => $text,
        ]);

        if ($this->isRegistrationCommand($text) && $chatId && $telegramId) {
            $telegramUser = TelegramUser::query()->firstOrNew([
                'telegram_id' => (string) $telegramId,
            ]);

            $telegramUser->fill([
                'chat_id' => (string) $chatId,
                'username' => $username,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'registration_status' => $telegramUser->is_confirmed ? 'approved' : 'pending',
                'registered_at' => $telegramUser->registered_at ?? now(),
            ]);
            $telegramUser->save();

            $this->sendMessage(
                $chatId,
                "Pendaftaran kamu sudah masuk pending list.\n".
                    "Admin akan mengecek dan approve akun Telegram ini.\n\n".
                    "Data kamu:\n".
                    "Telegram ID: {$telegramId}\n".
                    "Chat ID: {$chatId}\n".
                    'Username: @'.($username ?? '-')."\n".
                    'Nama: '.trim(($firstName ?? '').' '.($lastName ?? ''))
            );
        }

        return response()->json(['ok' => true]);
    }

    private function sendMessage(string|int $chatId, string $text): void
    {
        $token = config('services.telegram.bot_token');

        $response = Http::post("https://api.telegram.org/bot{$token}/sendMessage", [
            'chat_id' => $chatId,
            'text' => $text,
        ]);

        if ($response->failed()) {
            Log::warning('Telegram sendMessage failed', [
                'chat_id' => $chatId,
                'status' => $response->status(),
                'body' => $response->json(),
            ]);
        }
    }

    private function kirimPesan(string|int $chatId, string $text): void
    {
        $token = config('services.telegram.bot_token');

        Http::timeout(5)
            ->retry(3, 100)
            ->post("https://api.telegram.org/bot{$token}/sendMessage", [
                'chat_id' => $chatId,
                'text' => $text,
            ]);
    }

    private function isRegistrationCommand(string $text): bool
    {
        return preg_match('/^\/(?:start|daftar)(?:@\w+)?$/i', trim($text)) === 1;
    }
}
