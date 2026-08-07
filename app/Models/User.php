<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Schema;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'role',
        'perusahaan_id',
        'password',
        'photo_path',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    public function perusahaan(): BelongsToMany
    {
        return $this->belongsToMany(Perusahaan::class)
            ->withTimestamps();
    }

    public function primaryPerusahaan(): BelongsTo
    {
        return $this->belongsTo(Perusahaan::class, 'perusahaan_id');
    }

    public function lokasi(): BelongsToMany
    {
        return $this->belongsToMany(Lokasi::class)
            ->withTimestamps();
    }

    public function isAdministrator(): bool
    {
        return in_array(strtolower((string) $this->role), ['admin', 'superadmin'], true);
    }

    /**
     * @return array<int, int>
     */
    public function accessiblePerusahaanIds(): array
    {
        $perusahaanIds = collect();

        if (Schema::hasTable('perusahaan_user')) {
            $perusahaanIds = $perusahaanIds->merge(
                $this->perusahaan()
                    ->pluck('perusahaan.id'),
            );
        }

        if (
            Schema::hasColumn('users', 'perusahaan_id')
            && (int) ($this->perusahaan_id ?? 0) > 0
        ) {
            $perusahaanIds->push((int) $this->perusahaan_id);
        }

        return $perusahaanIds
            ->map(fn (mixed $perusahaanId): int => (int) $perusahaanId)
            ->filter(fn (int $perusahaanId): bool => $perusahaanId > 0)
            ->unique()
            ->values()
            ->all();
    }

    public function canViewLokasi(Lokasi $lokasi): bool
    {
        if ($this->isAdministrator()) {
            return true;
        }

        if (
            Schema::hasTable('lokasi_user')
            && $lokasi->users()->whereKey($this->id)->exists()
        ) {
            return true;
        }

        $lokasiPerusahaanId = (int) ($lokasi->perusahaan_id ?? 0);

        return $lokasiPerusahaanId > 0
            && in_array($lokasiPerusahaanId, $this->accessiblePerusahaanIds(), true);
    }
}
