<?php

namespace App\Http\Middleware;

use App\Models\Lokasi;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureLokasiIsAccessible
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        $lokasi = $request->route('lokasi');

        if (! $lokasi instanceof Lokasi && filled($lokasi)) {
            $lokasi = Lokasi::query()
                ->where('slug', (string) $lokasi)
                ->firstOrFail();
        }

        if (! $lokasi instanceof Lokasi) {
            return $next($request);
        }

        abort_unless($user->canViewLokasi($lokasi), 403);

        return $next($request);
    }
}
