<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLokasiRequest;
use App\Http\Requests\UpdateLokasiRequest;
use App\Models\Lokasi;
use App\Models\Perusahaan;
use App\Models\TipeMonitoring;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class LokasiController extends Controller
{
    private ?bool $hasTipeMonitoringTableCache = null;

    private ?bool $hasAlamatColumnCache = null;

    private ?bool $hasProtocolColumnCache = null;

    private ?bool $hasApiTableCache = null;

    private ?bool $hasPortableColumnCache = null;

    private ?bool $hasSlugColumnCache = null;

    private ?bool $hasLokasiUserPivotTableCache = null;

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $resourceMeta = $this->getResourceMeta($request);

        $paginator = $this->buildLokasiQuery($search)
            ->latest()
            ->paginate(9)
            ->withQueryString();

        $lokasi = collect($paginator->items())
            ->map(fn (Lokasi $lokasi): array => $this->transformLokasi($lokasi))
            ->values();

        return Inertia::render('v2/master-data/lokasi/index', [
            'lokasi' => $lokasi,
            'resourceMeta' => $resourceMeta,
            'filters' => [
                'search' => $search,
            ],
            'perusahaanOptions' => $this->getPerusahaanOptions(),
            'userOptions' => $this->getUserOptions(),
            'monitoringOptions' => $this->getMonitoringOptions(),
            'stats' => $this->getStats(),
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

    public function store(StoreLokasiRequest $request): RedirectResponse
    {
        $hasAlamatColumn = $this->hasAlamatColumn();
        $hasProtocolColumn = $this->hasProtocolColumn();
        $hasPortableColumn = $this->hasPortableColumn();
        $hasApiTable = $this->hasApiTable();
        $hasSlugColumn = $this->hasSlugColumn();
        $validated = $request->validated();
        $isPortable = $hasPortableColumn && (bool) ($validated['is_portable'] ?? false);

        $fotoLokasiPath = null;

        if ($request->hasFile('foto_lokasi')) {
            $fotoLokasiPath = $request->file('foto_lokasi')?->store('lokasi', 'public');
        }

        $payload = [
            'perusahaan_id' => $validated['perusahaan_id'],
            'nama_lokasi' => $validated['nama_lokasi'],
            'foto_lokasi' => $fotoLokasiPath,
            'deskripsi' => $validated['deskripsi'] ?? null,
            'koordinat_x' => $isPortable ? null : $validated['koordinat_x'],
            'koordinat_y' => $isPortable ? null : $validated['koordinat_y'],
            'topic' => $validated['topic'] ?? null,
            'tipe_monitoring_id' => $validated['tipe_monitoring_id'] ?? null,
        ];

        if ($hasPortableColumn) {
            $payload['is_portable'] = $isPortable;
        }

        if ($hasAlamatColumn) {
            $payload['alamat'] = $validated['alamat'] ?? null;
        }

        if ($hasProtocolColumn) {
            $payload['protocol'] = $validated['protocol'] ?? 'mqtt';
        }

        if ($hasSlugColumn) {
            $payload['slug'] = $this->generateUniqueSlug($validated['nama_lokasi']);
        }

        $lokasi = Lokasi::create($payload);

        if ($hasApiTable && filled($validated['api_link'] ?? null)) {
            $lokasi->api()->create([
                'api_link' => $validated['api_link'],
            ]);
        }

        if (
            $this->hasLokasiUserPivotTable()
            && array_key_exists('user_ids', $validated)
        ) {
            $lokasi->users()->sync(
                $this->filterAssignableUserIds(
                    (int) $validated['perusahaan_id'],
                    $validated['user_ids'] ?? [],
                ),
            );
        }

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Lokasi baru berhasil dibuat.',
        ]);
    }

    public function update(UpdateLokasiRequest $request, Lokasi $lokasi): RedirectResponse
    {
        $hasAlamatColumn = $this->hasAlamatColumn();
        $hasProtocolColumn = $this->hasProtocolColumn();
        $hasPortableColumn = $this->hasPortableColumn();
        $hasApiTable = $this->hasApiTable();
        $hasSlugColumn = $this->hasSlugColumn();
        $validated = $request->validated();
        $isPortable = $hasPortableColumn && (bool) ($validated['is_portable'] ?? false);

        $updateData = [
            'perusahaan_id' => $validated['perusahaan_id'],
            'nama_lokasi' => $validated['nama_lokasi'],
            'deskripsi' => $validated['deskripsi'] ?? null,
            'koordinat_x' => $isPortable ? null : $validated['koordinat_x'],
            'koordinat_y' => $isPortable ? null : $validated['koordinat_y'],
            'topic' => $validated['topic'] ?? null,
            'tipe_monitoring_id' => $validated['tipe_monitoring_id'] ?? null,
        ];

        if ($hasPortableColumn) {
            $updateData['is_portable'] = $isPortable;
        }

        if ($hasAlamatColumn) {
            $updateData['alamat'] = $validated['alamat'] ?? null;
        }

        if ($hasProtocolColumn) {
            $updateData['protocol'] = $validated['protocol'] ?? 'mqtt';
        }

        if ($hasSlugColumn) {
            $updateData['slug'] = $this->generateUniqueSlug(
                $validated['nama_lokasi'],
                $lokasi->id,
            );
        }

        $removeFotoLokasi = (bool) ($validated['remove_foto_lokasi'] ?? false);

        if ($request->hasFile('foto_lokasi')) {
            $this->deletePhoto($lokasi->foto_lokasi);
            $updateData['foto_lokasi'] = $request->file('foto_lokasi')?->store('lokasi', 'public');
        } elseif ($removeFotoLokasi) {
            $this->deletePhoto($lokasi->foto_lokasi);
            $updateData['foto_lokasi'] = null;
        }

        $lokasi->update($updateData);

        if ($hasApiTable) {
            if (filled($validated['api_link'] ?? null)) {
                $lokasi->api()->updateOrCreate(
                    ['lokasi_id' => $lokasi->id],
                    ['api_link' => $validated['api_link']],
                );
            } else {
                $lokasi->api()->delete();
            }
        }

        if (
            $this->hasLokasiUserPivotTable()
            && array_key_exists('user_ids', $validated)
        ) {
            $lokasi->users()->sync(
                $this->filterAssignableUserIds(
                    (int) $validated['perusahaan_id'],
                    $validated['user_ids'] ?? [],
                ),
            );
        }

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Data lokasi berhasil diperbarui.',
        ]);
    }

    public function destroy(Lokasi $lokasi): RedirectResponse
    {
        $this->deletePhoto($lokasi->foto_lokasi);
        $lokasi->delete();

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Lokasi berhasil dihapus.',
        ]);
    }

    public function map(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $resourceMeta = $this->getResourceMeta($request);
        $activeId = $request->integer('active_id');
        $perusahaanId = $request->integer('perusahaan_id');
        $user = $request->user();
        $selectedPerusahaan = $perusahaanId > 0
            ? Perusahaan::query()
                ->select('id', 'nama_perusahaan')
                ->when(
                    $user instanceof User && ! $user->isAdministrator(),
                    function ($query) use ($user): void {
                        $perusahaanIds = $user->accessiblePerusahaanIds();

                        if (count($perusahaanIds) > 0) {
                            $query->whereKey($perusahaanIds);
                        } else {
                            $query->whereRaw('1 = 0');
                        }
                    },
                )
                ->find($perusahaanId)
            : null;

        $lokasi = $this->buildLokasiQuery($search, $selectedPerusahaan?->id)
            ->when($this->hasPortableColumn(), fn ($query) => $query->where('is_portable', false))
            ->latest()
            ->get()
            ->map(fn (Lokasi $lokasi): array => $this->transformLokasi($lokasi))
            ->values();

        return Inertia::render('v2/master-data/lokasi/map', [
            'lokasi' => $lokasi,
            'resourceMeta' => $resourceMeta,
            'filters' => [
                'search' => $search,
                'active_id' => $activeId > 0 ? $activeId : null,
                'perusahaan_id' => $selectedPerusahaan?->id,
            ],
            'selectedPerusahaan' => $selectedPerusahaan
                ? [
                    'id' => $selectedPerusahaan->id,
                    'nama_perusahaan' => $selectedPerusahaan->nama_perusahaan,
                ]
                : null,
            'monitoringOptions' => $this->getMonitoringOptions(),
            'stats' => $this->getStats(),
        ]);
    }

    protected function getResourceMeta(Request $request): array
    {
        $isPosisiMonitoring = $request->routeIs('management.posisi-monitoring*')
            || $request->is('management/posisi-monitoring*');

        return [
            'section_title' => $isPosisiMonitoring ? 'Posisi Monitoring' : 'Lokasi',
            'page_title' => $isPosisiMonitoring
                ? 'Master Data Posisi Monitoring'
                : 'Master Data Lokasi',
            'description' => $isPosisiMonitoring
                ? 'Kelola posisi monitoring untuk create lokasi dan penempatan aset ke perusahaan.'
                : 'CRUD lokasi terhubung ke perusahaan.',
            'index_url' => $isPosisiMonitoring
                ? '/management/posisi-monitoring'
                : '/management/lokasi',
            'dashboard_url' => '/monitoring',
            'map_url' => $isPosisiMonitoring
                ? '/management/posisi-monitoring/map'
                : '/management/lokasi/map',
            'map_page_title' => $isPosisiMonitoring
                ? 'Peta Posisi Monitoring'
                : 'Peta Lokasi',
            'map_heading' => $isPosisiMonitoring
                ? 'Posisi Monitoring Map Explorer'
                : 'Lokasi Map Explorer',
        ];
    }

    protected function buildLokasiQuery(string $search, ?int $perusahaanId = null)
    {
        $hasTipeMonitoringTable = $this->hasTipeMonitoringTable();
        $hasAlamatColumn = $this->hasAlamatColumn();
        $hasProtocolColumn = $this->hasProtocolColumn();
        $hasPortableColumn = $this->hasPortableColumn();
        $hasApiTable = $this->hasApiTable();
        $user = request()->user();

        return Lokasi::query()
            ->with([
                'perusahaan:id,nama_perusahaan,foto_perusahaan',
                ...($hasApiTable ? ['api:id,lokasi_id,api_link'] : []),
                ...($hasTipeMonitoringTable ? ['tipeMonitoring:id,kode,nama'] : []),
                ...($this->hasLokasiUserPivotTable()
                    ? ['users:id,name,email,role,photo_path']
                    : []),
            ])
            ->when($user instanceof User, fn ($query) => $query->visibleTo($user))
            ->when($perusahaanId, fn ($query) => $query->where('perusahaan_id', $perusahaanId))
            ->when($search !== '', function ($query) use ($search, $hasTipeMonitoringTable, $hasAlamatColumn, $hasProtocolColumn, $hasPortableColumn, $hasApiTable) {
                $query->where(function ($nestedQuery) use ($search, $hasTipeMonitoringTable, $hasAlamatColumn, $hasProtocolColumn, $hasPortableColumn, $hasApiTable) {
                    $nestedQuery
                        ->where('nama_lokasi', 'like', "%{$search}%")
                        ->orWhere('deskripsi', 'like', "%{$search}%")
                        ->orWhere('topic', 'like', "%{$search}%")
                        ->orWhereHas('perusahaan', function ($perusahaanQuery) use ($search) {
                            $perusahaanQuery->where('nama_perusahaan', 'like', "%{$search}%");
                        });

                    if ($hasAlamatColumn) {
                        $nestedQuery->orWhere('alamat', 'like', "%{$search}%");
                    }

                    if ($hasProtocolColumn) {
                        $nestedQuery->orWhere('protocol', 'like', "%{$search}%");
                    }

                    if ($hasApiTable) {
                        $nestedQuery->orWhereHas('api', function ($apiQuery) use ($search) {
                            $apiQuery->where('api_link', 'like', "%{$search}%");
                        });
                    }

                    if (
                        $hasPortableColumn &&
                        (str_contains(strtolower($search), 'portabel') ||
                            str_contains(strtolower($search), 'portable'))
                    ) {
                        $nestedQuery->orWhere('is_portable', true);
                    }

                    if ($hasTipeMonitoringTable) {
                        $nestedQuery->orWhereHas('tipeMonitoring', function ($monitoringQuery) use ($search) {
                            $monitoringQuery
                                ->where('kode', 'like', "%{$search}%")
                                ->orWhere('nama', 'like', "%{$search}%");
                        });
                    }
                });
            });
    }

    protected function transformLokasi(Lokasi $lokasi): array
    {
        $tipeMonitoring = $this->hasTipeMonitoringTable()
            ? $lokasi->tipeMonitoring
            : null;
        $hasAlamatColumn = $this->hasAlamatColumn();
        $hasProtocolColumn = $this->hasProtocolColumn();
        $hasPortableColumn = $this->hasPortableColumn();
        $hasApiTable = $this->hasApiTable();

        return [
            'id' => $lokasi->id,
            'slug' => $this->resolveLokasiSlug($lokasi),
            'perusahaan_id' => $lokasi->perusahaan_id,
            'nama_lokasi' => $lokasi->nama_lokasi,
            'foto_lokasi' => $lokasi->foto_lokasi,
            'foto_url' => $lokasi->foto_lokasi
                ? asset('storage/'.ltrim($lokasi->foto_lokasi, '/'))
                : null,
            'deskripsi' => $lokasi->deskripsi,
            'alamat' => $hasAlamatColumn ? $lokasi->alamat : null,
            'is_portable' => $hasPortableColumn ? (bool) $lokasi->is_portable : false,
            'koordinat_x' => $lokasi->koordinat_x === null ? null : (float) $lokasi->koordinat_x,
            'koordinat_y' => $lokasi->koordinat_y === null ? null : (float) $lokasi->koordinat_y,
            'topic' => $lokasi->topic,
            'api_link' => $hasApiTable ? $lokasi->api?->api_link : null,
            'protocol' => $hasProtocolColumn ? $lokasi->protocol : 'mqtt',
            'tipe_monitoring_id' => $lokasi->tipe_monitoring_id,
            'perusahaan_name' => $lokasi->perusahaan?->nama_perusahaan,
            'perusahaan_foto_url' => $lokasi->perusahaan?->foto_perusahaan
                ? asset('storage/'.ltrim($lokasi->perusahaan->foto_perusahaan, '/'))
                : null,
            'monitoring_type' => $tipeMonitoring?->kode,
            'monitoring_label' => $tipeMonitoring?->nama,
            'user_ids' => $this->hasLokasiUserPivotTable()
                ? $lokasi->users->pluck('id')->values()->all()
                : [],
            'assigned_users' => $this->hasLokasiUserPivotTable()
                ? $lokasi->users
                    ->map(fn (User $user): array => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'role' => $user->role,
                        'photo_url' => $user->photo_path
                            ? asset('storage/'.ltrim($user->photo_path, '/'))
                            : null,
                    ])
                    ->values()
                    ->all()
                : [],
            'assigned_users_count' => $this->hasLokasiUserPivotTable()
                ? $lokasi->users->count()
                : 0,
            'created_at' => $lokasi->created_at?->toDateTimeString(),
        ];
    }

    protected function getPerusahaanOptions()
    {
        $user = request()->user();

        return Perusahaan::query()
            ->select('id', 'nama_perusahaan')
            ->when(
                $user instanceof User && ! $user->isAdministrator(),
                function ($query) use ($user): void {
                    $perusahaanIds = $user->accessiblePerusahaanIds();

                    if (count($perusahaanIds) > 0) {
                        $query->whereKey($perusahaanIds);
                    } else {
                        $query->whereRaw('1 = 0');
                    }
                },
            )
            ->orderBy('nama_perusahaan')
            ->get()
            ->map(fn (Perusahaan $perusahaan): array => [
                'id' => $perusahaan->id,
                'nama_perusahaan' => $perusahaan->nama_perusahaan,
            ])
            ->values();
    }

    protected function getMonitoringOptions()
    {
        if (! $this->hasTipeMonitoringTable()) {
            return collect();
        }

        return TipeMonitoring::query()
            ->orderBy('nama')
            ->get()
            ->map(fn (TipeMonitoring $tipeMonitoring): array => [
                'value' => (string) $tipeMonitoring->id,
                'label' => $tipeMonitoring->nama,
                'code' => $tipeMonitoring->kode,
            ])
            ->values();
    }

    protected function getUserOptions()
    {
        $hasPerusahaanPivotTable = Schema::hasTable('perusahaan_user');

        return User::query()
            ->orderBy('name')
            ->with(
                $hasPerusahaanPivotTable
                    ? ['perusahaan:id,nama_perusahaan', 'primaryPerusahaan:id,nama_perusahaan']
                    : ['primaryPerusahaan:id,nama_perusahaan']
            )
            ->get()
            ->map(function (User $user) use ($hasPerusahaanPivotTable): array {
                $perusahaan = $hasPerusahaanPivotTable
                    ? ($user->perusahaan->isNotEmpty()
                        ? $user->perusahaan
                        : collect([$user->primaryPerusahaan])->filter())
                    : collect([$user->primaryPerusahaan])->filter();

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'photo_url' => $user->photo_path
                        ? asset('storage/'.ltrim($user->photo_path, '/'))
                        : null,
                    'perusahaan_ids' => $perusahaan->pluck('id')->values()->all(),
                    'perusahaan_names' => $perusahaan->pluck('nama_perusahaan')->values()->all(),
                ];
            })
            ->values();
    }

    private function hasTipeMonitoringTable(): bool
    {
        return $this->hasTipeMonitoringTableCache ??= Schema::hasTable('tipe_monitoring');
    }

    private function hasAlamatColumn(): bool
    {
        return $this->hasAlamatColumnCache ??= Schema::hasColumn('lokasi', 'alamat');
    }

    private function hasProtocolColumn(): bool
    {
        return $this->hasProtocolColumnCache ??= Schema::hasColumn('lokasi', 'protocol');
    }

    private function hasApiTable(): bool
    {
        return $this->hasApiTableCache ??= Schema::hasTable('lokasi_apis');
    }

    private function hasPortableColumn(): bool
    {
        return $this->hasPortableColumnCache ??= Schema::hasColumn('lokasi', 'is_portable');
    }

    private function hasSlugColumn(): bool
    {
        return $this->hasSlugColumnCache ??= Schema::hasColumn('lokasi', 'slug');
    }

    private function hasLokasiUserPivotTable(): bool
    {
        return $this->hasLokasiUserPivotTableCache ??= Schema::hasTable('lokasi_user');
    }

    /**
     * @param  array<int, mixed>  $userIds
     * @return array<int, int>
     */
    private function sanitizeUserIds(array $userIds): array
    {
        return collect($userIds)
            ->map(fn (mixed $userId): int => (int) $userId)
            ->filter(fn (int $userId): bool => $userId > 0)
            ->unique()
            ->values()
            ->all();
    }

    /**
     * @param  array<int, mixed>  $userIds
     * @return array<int, int>
     */
    private function filterAssignableUserIds(int $perusahaanId, array $userIds): array
    {
        $sanitizedUserIds = $this->sanitizeUserIds($userIds);

        if ($perusahaanId <= 0 || count($sanitizedUserIds) === 0) {
            return [];
        }

        $hasPerusahaanPivotTable = Schema::hasTable('perusahaan_user');
        $hasPrimaryPerusahaanColumn = Schema::hasColumn('users', 'perusahaan_id');

        if (! $hasPerusahaanPivotTable && ! $hasPrimaryPerusahaanColumn) {
            return [];
        }

        return User::query()
            ->whereIn('id', $sanitizedUserIds)
            ->where(function ($query) use ($hasPerusahaanPivotTable, $hasPrimaryPerusahaanColumn, $perusahaanId) {
                if ($hasPerusahaanPivotTable) {
                    $query->whereHas('perusahaan', function ($perusahaanQuery) use ($perusahaanId) {
                        $perusahaanQuery->where('perusahaan.id', $perusahaanId);
                    });
                }

                if ($hasPrimaryPerusahaanColumn) {
                    if ($hasPerusahaanPivotTable) {
                        $query->orWhere('perusahaan_id', $perusahaanId);
                    } else {
                        $query->where('perusahaan_id', $perusahaanId);
                    }
                }
            })
            ->pluck('id')
            ->map(fn (mixed $id): int => (int) $id)
            ->values()
            ->all();
    }

    private function generateUniqueSlug(string $namaLokasi, ?int $exceptId = null): string
    {
        $baseSlug = Str::slug($namaLokasi);

        if ($baseSlug === '') {
            $baseSlug = 'lokasi';
        }

        $candidateSlug = $baseSlug;
        $counter = 2;

        while (
            Lokasi::query()
                ->when($exceptId !== null, fn ($query) => $query->where('id', '!=', $exceptId))
                ->where('slug', $candidateSlug)
                ->exists()
        ) {
            $candidateSlug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $candidateSlug;
    }

    private function resolveLokasiSlug(Lokasi $lokasi): ?string
    {
        if (! $this->hasSlugColumn()) {
            return null;
        }

        if (filled($lokasi->slug)) {
            return $lokasi->slug;
        }

        $generatedSlug = $this->generateUniqueSlug($lokasi->nama_lokasi, $lokasi->id);

        $lokasi->updateQuietly([
            'slug' => $generatedSlug,
        ]);

        return $generatedSlug;
    }

    protected function getStats(): array
    {
        $user = request()->user();
        $baseQuery = Lokasi::query()
            ->when($user instanceof User, fn ($query) => $query->visibleTo($user));

        return [
            'total_lokasi' => (clone $baseQuery)->count(),
            'total_perusahaan_terhubung' => (clone $baseQuery)
                ->whereNotNull('perusahaan_id')
                ->distinct('perusahaan_id')
                ->count('perusahaan_id'),
            'dengan_topic' => (clone $baseQuery)
                ->whereNotNull('topic')
                ->where('topic', '!=', '')
                ->count(),
            'portabel' => $this->hasPortableColumn()
                ? (clone $baseQuery)->where('is_portable', true)->count()
                : 0,
        ];
    }

    private function deletePhoto(?string $path): void
    {
        if (! $path) {
            return;
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
