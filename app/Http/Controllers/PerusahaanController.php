<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePerusahaanRequest;
use App\Http\Requests\UpdatePerusahaanRequest;
use App\Models\Perusahaan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PerusahaanController extends Controller
{
    private ?bool $hasPerusahaanPivotTableCache = null;

    private ?bool $hasSlugColumnCache = null;

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $hasPerusahaanPivotTable = $this->hasPerusahaanPivotTable();
        $userRelation = $hasPerusahaanPivotTable ? 'users' : 'legacyUsers';

        $paginator = Perusahaan::query()
            ->with(["{$userRelation}:id,name,email,role,photo_path,perusahaan_id"])
            ->withCount([
                "{$userRelation} as users_count",
                'lokasi',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($nestedQuery) use ($search) {
                    $nestedQuery
                        ->where('nama_perusahaan', 'like', "%{$search}%")
                        ->orWhere('deskripsi_perusahaan', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $perusahaan = collect($paginator->items())
            ->map(function (Perusahaan $perusahaan) use ($hasPerusahaanPivotTable): array {
                $relatedUsers = $hasPerusahaanPivotTable
                    ? $perusahaan->users
                    : $perusahaan->legacyUsers;

                return [
                    'id' => $perusahaan->id,
                    'slug' => $perusahaan->slug,
                    'nama_perusahaan' => $perusahaan->nama_perusahaan,
                    'foto_perusahaan' => $perusahaan->foto_perusahaan,
                    'foto_url' => $perusahaan->foto_perusahaan
                        ? asset('storage/'.ltrim($perusahaan->foto_perusahaan, '/'))
                        : null,
                    'deskripsi_perusahaan' => $perusahaan->deskripsi_perusahaan,
                    'users_count' => (int) $perusahaan->users_count,
                    'lokasi_count' => (int) $perusahaan->lokasi_count,
                    'related_users' => $relatedUsers
                        ->map(fn ($user): array => [
                            'id' => $user->id,
                            'name' => $user->name,
                            'email' => $user->email,
                            'role' => $user->role,
                            'photo_url' => $user->photo_path
                                ? asset('storage/'.ltrim($user->photo_path, '/'))
                                : null,
                        ])
                        ->values(),
                    'created_at' => $perusahaan->created_at?->toDateTimeString(),
                ];
            })
            ->values();

        return Inertia::render('v2/perusahaan/perusahaan-list', [
            'perusahaan' => $perusahaan,
            'filters' => [
                'search' => $search,
            ],
            'stats' => [
                'total_perusahaan' => Perusahaan::count(),
                'dengan_foto' => Perusahaan::whereNotNull('foto_perusahaan')->count(),
                'dengan_deskripsi' => Perusahaan::whereNotNull('deskripsi_perusahaan')->count(),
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

    public function store(StorePerusahaanRequest $request): RedirectResponse
    {
        if ($uploadErrorMessage = $this->resolveFotoUploadError($request)) {
            return back()
                ->withInput()
                ->withErrors(['foto_perusahaan' => $uploadErrorMessage])
                ->with('flash', [
                    'type' => 'error',
                    'message' => $uploadErrorMessage,
                ]);
        }

        try {
            $validated = $request->validated();

            $fotoPerusahaanPath = null;

            if ($request->hasFile('foto_perusahaan')) {
                $fotoPerusahaanPath = $request->file('foto_perusahaan')?->store('perusahaan', 'public');
            }

            $payload = [
                'nama_perusahaan' => $validated['nama_perusahaan'],
                'foto_perusahaan' => $fotoPerusahaanPath,
                'deskripsi_perusahaan' => $validated['deskripsi_perusahaan'] ?? null,
            ];

            if ($this->hasSlugColumn()) {
                $payload['slug'] = $this->generateUniqueSlug($validated['nama_perusahaan']);
            }

            Perusahaan::create($payload);

            return back()->with('flash', [
                'type' => 'success',
                'message' => 'Perusahaan baru berhasil dibuat.',
            ]);
        } catch (Throwable $exception) {
            Log::error('Gagal membuat perusahaan.', [
                'exception' => $exception,
            ]);

            return back()
                ->withInput()
                ->withErrors(['foto_perusahaan' => 'Gagal menyimpan perusahaan. Periksa data dan ukuran file lalu coba lagi.'])
                ->with('flash', [
                    'type' => 'error',
                    'message' => 'Gagal menyimpan perusahaan. Periksa data dan ukuran file lalu coba lagi.',
                ]);
        }
    }

    public function update(UpdatePerusahaanRequest $request, Perusahaan $perusahaan): RedirectResponse
    {
        if ($uploadErrorMessage = $this->resolveFotoUploadError($request)) {
            return back()
                ->withInput()
                ->withErrors(['foto_perusahaan' => $uploadErrorMessage])
                ->with('flash', [
                    'type' => 'error',
                    'message' => $uploadErrorMessage,
                ]);
        }

        try {
            $validated = $request->validated();

            $updateData = [
                'nama_perusahaan' => $validated['nama_perusahaan'],
                'deskripsi_perusahaan' => $validated['deskripsi_perusahaan'] ?? null,
            ];

            if ($this->hasSlugColumn()) {
                $updateData['slug'] = $this->generateUniqueSlug(
                    $validated['nama_perusahaan'],
                    $perusahaan->id,
                );
            }

            $removeFotoPerusahaan = (bool) ($validated['remove_foto_perusahaan'] ?? false);

            if ($request->hasFile('foto_perusahaan')) {
                $this->deletePhoto($perusahaan->foto_perusahaan);
                $updateData['foto_perusahaan'] = $request->file('foto_perusahaan')?->store('perusahaan', 'public');
            } elseif ($removeFotoPerusahaan) {
                $this->deletePhoto($perusahaan->foto_perusahaan);
                $updateData['foto_perusahaan'] = null;
            }

            $perusahaan->update($updateData);

            return back()->with('flash', [
                'type' => 'success',
                'message' => 'Data perusahaan berhasil diperbarui.',
            ]);
        } catch (Throwable $exception) {
            Log::error('Gagal memperbarui perusahaan.', [
                'perusahaan_id' => $perusahaan->id,
                'exception' => $exception,
            ]);

            return back()
                ->withInput()
                ->withErrors(['foto_perusahaan' => 'Gagal memperbarui perusahaan. Periksa data dan ukuran file lalu coba lagi.'])
                ->with('flash', [
                    'type' => 'error',
                    'message' => 'Gagal memperbarui perusahaan. Periksa data dan ukuran file lalu coba lagi.',
                ]);
        }
    }

    public function destroy(Perusahaan $perusahaan): RedirectResponse
    {
        try {
            $this->deletePhoto($perusahaan->foto_perusahaan);
            $perusahaan->delete();

            return back()->with('flash', [
                'type' => 'success',
                'message' => 'Perusahaan berhasil dihapus.',
            ]);
        } catch (Throwable $exception) {
            Log::error('Gagal menghapus perusahaan.', [
                'perusahaan_id' => $perusahaan->id,
                'exception' => $exception,
            ]);

            return back()->with('flash', [
                'type' => 'error',
                'message' => 'Gagal menghapus perusahaan karena masih dipakai data lain.',
            ]);
        }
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

    private function hasSlugColumn(): bool
    {
        return $this->hasSlugColumnCache ??= Schema::hasColumn('perusahaan', 'slug');
    }

    private function resolveFotoUploadError(Request $request): ?string
    {
        $uploadedFile = $request->file('foto_perusahaan');

        if ($uploadedFile && $uploadedFile->isValid()) {
            return null;
        }

        $rawFileError = $_FILES['foto_perusahaan']['error'] ?? null;

        if ($rawFileError === null || $rawFileError === UPLOAD_ERR_OK || $rawFileError === UPLOAD_ERR_NO_FILE) {
            return null;
        }

        return match ($rawFileError) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Upload gagal: ukuran file terlalu besar. Maksimal 2 MB.',
            UPLOAD_ERR_PARTIAL => 'Upload gagal: file terunggah sebagian. Coba upload ulang.',
            UPLOAD_ERR_NO_TMP_DIR => 'Upload gagal: folder sementara server tidak tersedia.',
            UPLOAD_ERR_CANT_WRITE => 'Upload gagal: server tidak bisa menyimpan file.',
            UPLOAD_ERR_EXTENSION => 'Upload gagal: file diblokir oleh konfigurasi server.',
            default => 'Upload gagal karena kesalahan server saat memproses file.',
        };
    }

    private function generateUniqueSlug(string $namaPerusahaan, ?int $exceptId = null): string
    {
        $baseSlug = Str::slug($namaPerusahaan);

        if ($baseSlug === '') {
            $baseSlug = 'perusahaan';
        }

        $candidateSlug = $baseSlug;
        $counter = 2;

        while (
            Perusahaan::query()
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
