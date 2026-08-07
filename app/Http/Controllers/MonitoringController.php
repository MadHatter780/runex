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

    public function show(Lokasi $lokasi): Response
    {
        $lokasi->loadMissing('tipeMonitoring');

        $effectiveMonitoringType = $lokasi->tipeMonitoring?->kode ?? $lokasi->tipeMonitoring?->nama;
        $component = $this->isSinglePhaseMonitoring($effectiveMonitoringType)
            ? 'v2/kantor/pme/monitoring'
            : 'v2/three_phase/three-phase';

        return Inertia::render($component, [
            'headerName' => 'Monitoring',
            'initialTopic' => $this->resolveMqttTopicOrFail($lokasi->topic),
            'initialLokasiName' => $lokasi->nama_lokasi,
            'initialLokasiSlug' => $lokasi->slug,
            'initialMonitoringType' => $effectiveMonitoringType,
        ]);
    }

    public function water_realtime(): Response
    {
        return Inertia::render(
            'v2/water/water'
        );
    }

    private function resolveMqttTopicOrFail(?string $topic): string
    {
        $resolvedTopic = trim((string) $topic);

        abort_if($resolvedTopic === '', 404);

        return $resolvedTopic;
    }

    private function isSinglePhaseMonitoring(?string $monitoringType): bool
    {
        $normalizedMonitoringType = strtolower(
            preg_replace('/[^a-zA-Z0-9]+/', '', (string) $monitoringType) ?? ''
        );

        return $normalizedMonitoringType === 'listrik1phase';
    }
}
