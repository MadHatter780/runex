<?php

namespace App\Http\Middleware;

use App\Models\Lokasi;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarLokasi' => fn () => $this->sidebarLokasi($request),
            'flash' => fn () => $request->session()->get('flash'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * @return array<int, array{id: int, nama_lokasi: string, slug: string, has_monitoring: bool}>
     */
    private function sidebarLokasi(Request $request): array
    {
        $user = $request->user();

        if (! $user instanceof User || $user->isAdministrator()) {
            return [];
        }

        return Lokasi::query()
            ->visibleTo($user)
            ->whereNotNull('slug')
            ->where('slug', '!=', '')
            ->select(['id', 'nama_lokasi', 'slug', 'topic'])
            ->orderBy('nama_lokasi')
            ->limit(20)
            ->get()
            ->map(fn (Lokasi $lokasi): array => [
                'id' => $lokasi->id,
                'nama_lokasi' => $lokasi->nama_lokasi,
                'slug' => (string) $lokasi->slug,
                'has_monitoring' => filled($lokasi->topic),
            ])
            ->values()
            ->all();
    }
}
