<?php

namespace App\Http\Controllers;

use App\Models\Lokasi;
use Inertia\Inertia;
use Inertia\Response;

class MonitoringController extends Controller
{
    public function index(): Response
    {
        abort(404);
    }

    public function show(Lokasi $lokasi, ?string $tipeMonitoring = null): Response
    {
        $resolvedMonitoringType = $tipeMonitoring === 'tanpa-tipe-monitoring'
            ? null
            : $tipeMonitoring;

        return Inertia::render('v2/kantor/pme/monitoring', [
            'headerName' => 'Monitoring',
            'initialTopic' => $this->resolveMqttTopicOrFail($lokasi->topic),
            'initialLokasiName' => $lokasi->nama_lokasi,
            'initialLokasiSlug' => $lokasi->slug,
            'initialMonitoringType' => $resolvedMonitoringType ?? $lokasi->tipeMonitoring?->kode,
        ]);
    }

    private function resolveMqttTopicOrFail(?string $topic): string
    {
        $resolvedTopic = trim((string) $topic);

        abort_if($resolvedTopic === '', 404);

        return $resolvedTopic;
    }
}
