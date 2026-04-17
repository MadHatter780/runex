<?php

namespace App\Http\Controllers;

use App\Models\TipeMonitoring;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TipeMonitoringController extends Controller
{
    private ?bool $hasSlugColumnCache = null;

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $paginator = TipeMonitoring::query()
            ->withCount('lokasi')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($nestedQuery) use ($search) {
                    $nestedQuery
                        ->where('kode', 'like', "%{$search}%")
                        ->orWhere('nama', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(9)
            ->withQueryString();

        $tipeMonitoring = collect($paginator->items())
            ->map(fn (TipeMonitoring $item): array => $this->transformItem($item))
            ->values();

        return Inertia::render('v2/master-data/tipe-monitoring/index', [
            'tipeMonitoring' => $tipeMonitoring,
            'filters' => [
                'search' => $search,
            ],
            'stats' => [
                'total_tipe' => TipeMonitoring::count(),
                'digunakan' => TipeMonitoring::query()->has('lokasi')->count(),
                'belum_dipakai' => TipeMonitoring::query()->doesntHave('lokasi')->count(),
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

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'kode' => ['required', 'string', 'max:100', 'alpha_dash', 'unique:tipe_monitoring,kode'],
            'nama' => ['required', 'string', 'max:255', 'unique:tipe_monitoring,nama'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $payload = [
            'kode' => $validated['kode'],
            'nama' => $validated['nama'],
            'logo' => $request->hasFile('logo')
                ? $request->file('logo')?->store('tipe-monitoring', 'public')
                : null,
        ];

        if ($this->hasSlugColumn()) {
            $payload['slug'] = $this->generateUniqueSlug($validated['nama']);
        }

        TipeMonitoring::create($payload);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Tipe monitoring baru berhasil dibuat.',
        ]);
    }

    public function update(Request $request, TipeMonitoring $tipeMonitoring): RedirectResponse
    {
        $validated = $request->validate([
            'kode' => [
                'required',
                'string',
                'max:100',
                'alpha_dash',
                Rule::unique('tipe_monitoring', 'kode')->ignore($tipeMonitoring->id),
            ],
            'nama' => [
                'required',
                'string',
                'max:255',
                Rule::unique('tipe_monitoring', 'nama')->ignore($tipeMonitoring->id),
            ],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ]);

        $updateData = [
            'kode' => $validated['kode'],
            'nama' => $validated['nama'],
        ];

        if ($this->hasSlugColumn()) {
            $updateData['slug'] = $this->generateUniqueSlug(
                $validated['nama'],
                $tipeMonitoring->id,
            );
        }

        $removeLogo = (bool) ($validated['remove_logo'] ?? false);

        if ($request->hasFile('logo')) {
            $this->deleteLogo($tipeMonitoring->logo);
            $updateData['logo'] = $request->file('logo')?->store('tipe-monitoring', 'public');
        } elseif ($removeLogo) {
            $this->deleteLogo($tipeMonitoring->logo);
            $updateData['logo'] = null;
        }

        $tipeMonitoring->update($updateData);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Tipe monitoring berhasil diperbarui.',
        ]);
    }

    public function destroy(TipeMonitoring $tipeMonitoring): RedirectResponse
    {
        if ($tipeMonitoring->lokasi()->exists()) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => 'Tipe monitoring tidak bisa dihapus karena masih dipakai lokasi.',
            ]);
        }

        $this->deleteLogo($tipeMonitoring->logo);
        $tipeMonitoring->delete();

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Tipe monitoring berhasil dihapus.',
        ]);
    }

    private function transformItem(TipeMonitoring $item): array
    {
        return [
            'id' => $item->id,
            'slug' => $item->slug,
            'kode' => $item->kode,
            'nama' => $item->nama,
            'logo' => $item->logo,
            'logo_url' => $item->logo
                ? asset('storage/'.ltrim($item->logo, '/'))
                : null,
            'lokasi_count' => (int) $item->lokasi_count,
            'created_at' => $item->created_at?->toDateTimeString(),
        ];
    }

    private function deleteLogo(?string $path): void
    {
        if (! $path) {
            return;
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    private function hasSlugColumn(): bool
    {
        return $this->hasSlugColumnCache ??= Schema::hasColumn('tipe_monitoring', 'slug');
    }

    private function generateUniqueSlug(string $nama, ?int $exceptId = null): string
    {
        $baseSlug = Str::slug($nama);

        if ($baseSlug === '') {
            $baseSlug = 'tipe-monitoring';
        }

        $candidateSlug = $baseSlug;
        $counter = 2;

        while (
            TipeMonitoring::query()
                ->when($exceptId !== null, fn ($query) => $query->where('id', '!=', $exceptId))
                ->where('slug', $candidateSlug)
                ->exists()
        ) {
            $candidateSlug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $candidateSlug;
    }
}
