<?php

namespace App\Http\Controllers;

use App\Http\Requests\SyncUserPerusahaanRequest;
use App\Models\Perusahaan;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    private const MANAGED_ROLES = ['superadmin', 'admin', 'admin-pt', 'operator'];

    private ?bool $hasPerusahaanPivotTableCache = null;

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $hasPerusahaanPivotTable = $this->hasPerusahaanPivotTable();
        $perusahaanRelation = $hasPerusahaanPivotTable
            ? 'perusahaan'
            : 'primaryPerusahaan';

        $paginator = User::query()
            ->with("{$perusahaanRelation}:id,nama_perusahaan")
            ->when($search !== '', function ($query) use ($search, $perusahaanRelation) {
                $query->where(function ($nestedQuery) use ($search, $perusahaanRelation) {
                    $nestedQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('role', 'like', "%{$search}%")
                        ->orWhereHas($perusahaanRelation, function ($perusahaanQuery) use ($search) {
                            $perusahaanQuery->where('nama_perusahaan', 'like', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $users = collect($paginator->items())
            ->map(function (User $user) use ($hasPerusahaanPivotTable): array {
                $perusahaan = $hasPerusahaanPivotTable
                    ? $user->perusahaan
                    : collect([$user->primaryPerusahaan])->filter();

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'perusahaan_ids' => $perusahaan
                        ->pluck('id')
                        ->values()
                        ->all(),
                    'perusahaan_names' => $perusahaan
                        ->pluck('nama_perusahaan')
                        ->values()
                        ->all(),
                    'photo_path' => $user->photo_path,
                    'photo_url' => $user->photo_path
                        ? asset('storage/'.ltrim($user->photo_path, '/'))
                        : null,
                    'created_at' => $user->created_at?->toDateTimeString(),
                ];
            })
            ->values();

        return Inertia::render('v2/user-admin/user-list', [
            'users' => $users,
            'filters' => [
                'search' => $search,
            ],
            'perusahaanOptions' => $hasPerusahaanPivotTable
                ? Perusahaan::query()
                    ->orderBy('nama_perusahaan')
                    ->get(['id', 'nama_perusahaan'])
                    ->map(fn (Perusahaan $perusahaan): array => [
                        'id' => $perusahaan->id,
                        'nama_perusahaan' => $perusahaan->nama_perusahaan,
                    ])
                    ->values()
                : [],
            'stats' => [
                'total_users' => User::count(),
                'total_admins' => User::whereIn('role', ['superadmin', 'admin'])->count(),
                'with_photos' => User::whereNotNull('photo_path')->count(),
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
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in(self::MANAGED_ROLES)],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')?->store('users', 'public');
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'perusahaan_id' => null,
            'password' => $validated['password'],
            'photo_path' => $photoPath,
        ]);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'User baru berhasil dibuat.',
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'role' => ['required', Rule::in(self::MANAGED_ROLES)],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_photo' => ['nullable', 'boolean'],
        ]);

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
        ];

        if (! empty($validated['password'])) {
            $updateData['password'] = $validated['password'];
        }

        $removePhoto = (bool) ($validated['remove_photo'] ?? false);

        if ($request->hasFile('photo')) {
            $this->deletePhoto($user->photo_path);
            $updateData['photo_path'] = $request->file('photo')?->store('users', 'public');
        } elseif ($removePhoto) {
            $this->deletePhoto($user->photo_path);
            $updateData['photo_path'] = null;
        }

        $user->update($updateData);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Data user berhasil diperbarui.',
        ]);
    }

    public function syncPerusahaan(
        SyncUserPerusahaanRequest $request,
        User $user,
    ): RedirectResponse {
        if (! $this->hasPerusahaanPivotTable()) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => 'Relasi perusahaan belum tersedia di database.',
            ]);
        }

        $validated = $request->validated();
        $perusahaanIds = $this->sanitizePerusahaanIds($validated['perusahaan_ids'] ?? []);

        $user->perusahaan()->sync($perusahaanIds);
        $user->update([
            'perusahaan_id' => $perusahaanIds[0] ?? null,
        ]);

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Perusahaan untuk user berhasil diperbarui.',
        ]);
    }

    public function destroy(User $user): RedirectResponse
    {
        if (Auth::id() === $user->id) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => 'Akun yang sedang dipakai tidak bisa dihapus.',
            ]);
        }

        $this->deletePhoto($user->photo_path);
        $user->delete();

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'User berhasil dihapus.',
        ]);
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

    private function hasPerusahaanPivotTable(): bool
    {
        return $this->hasPerusahaanPivotTableCache ??= Schema::hasTable('perusahaan_user');
    }

    /**
     * @param  array<int, mixed>  $perusahaanIds
     * @return array<int, int>
     */
    private function sanitizePerusahaanIds(array $perusahaanIds): array
    {
        return collect($perusahaanIds)
            ->map(fn (mixed $perusahaanId): int => (int) $perusahaanId)
            ->unique()
            ->values()
            ->all();
    }
}
