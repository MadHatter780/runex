<?php

namespace App\Http\Controllers;

use App\Models\TelegramUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TelegramUserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', 'pending'));

        $paginator = TelegramUser::query()
            ->when($status !== 'all', fn ($query) => $query->where('registration_status', $status))
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($nestedQuery) use ($search) {
                    $nestedQuery
                        ->where('telegram_id', 'like', "%{$search}%")
                        ->orWhere('chat_id', 'like', "%{$search}%")
                        ->orWhere('username', 'like', "%{$search}%")
                        ->orWhere('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%");
                });
            })
            ->latest('registered_at')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('v2/master-data/telegram-users/index', [
            'telegramUsers' => collect($paginator->items())
                ->map(fn (TelegramUser $telegramUser): array => [
                    'id' => $telegramUser->id,
                    'telegram_id' => $telegramUser->telegram_id,
                    'chat_id' => $telegramUser->chat_id,
                    'username' => $telegramUser->username,
                    'first_name' => $telegramUser->first_name,
                    'last_name' => $telegramUser->last_name,
                    'registration_status' => $telegramUser->registration_status,
                    'registered_at' => $telegramUser->registered_at?->toDateTimeString(),
                    'is_confirmed' => $telegramUser->is_confirmed,
                    'confirmed_at' => $telegramUser->confirmed_at?->toDateTimeString(),
                    'created_at' => $telegramUser->created_at?->toDateTimeString(),
                ])
                ->values(),
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'stats' => [
                'total' => TelegramUser::count(),
                'pending' => TelegramUser::pending()->count(),
                'approved' => TelegramUser::where('registration_status', 'approved')->count(),
                'blocked' => TelegramUser::where('registration_status', 'blocked')->count(),
                'confirmed' => TelegramUser::where('is_confirmed', true)->count(),
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
        ]);
    }

    public function approve(TelegramUser $telegramUser): RedirectResponse
    {
        $telegramUser->update([
            'registration_status' => 'approved',
            'is_confirmed' => true,
            'confirmed_at' => $telegramUser->confirmed_at ?? now(),
        ]);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Pendaftaran Telegram berhasil di-accept.',
        ]);
    }

    public function block(TelegramUser $telegramUser): RedirectResponse
    {
        $telegramUser->update([
            'registration_status' => 'blocked',
            'is_confirmed' => false,
            'confirmed_at' => null,
        ]);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Pendaftaran Telegram berhasil diblokir.',
        ]);
    }

    public function destroy(TelegramUser $telegramUser): RedirectResponse
    {
        $telegramUser->delete();

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Data pendaftaran Telegram berhasil dihapus.',
        ]);
    }
}
