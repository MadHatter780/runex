<?php

namespace App\Http\Controllers;

use App\Models\Lokasi;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('v2/kantor/pme/home', [
            'headerName' => 'Home',
            'lokasi' => $this->mapLokasi($request->user()),
        ]);
    }

    public function AdminIndex(Request $request)
    {
        return Inertia::render('v2/kantor/pme/home', [
            'headerName' => 'Home',
            'lokasi' => $this->mapLokasi($request->user()),
        ]);
    }

    /**
     * @return array<int, array{
     *     id: int,
     *     slug: string|null,
     *     nama_lokasi: string,
     *     deskripsi: string|null,
     *     alamat: string|null,
     *     is_portable: bool,
     *     koordinat_x: float|null,
     *     koordinat_y: float|null,
     *     topic: string|null,
     *     api_link: string|null,
     *     protocol: string|null,
     *     perusahaan_name: string|null,
     *     latest_sensor: array{id:int,parameter:string,value:float,satuan:string|null,measured_at:string|null}|null
     * }>
     */
    private function mapLokasi(?User $user): array
    {
        $hasApiTable = Schema::hasTable('lokasi_apis');
        $hasPortableColumn = Schema::hasColumn('lokasi', 'is_portable');

        return Lokasi::query()
            ->with([
                'perusahaan:id,nama_perusahaan',
                'latestValueSensor',
                ...($hasApiTable ? ['api:id,lokasi_id,api_link'] : []),
            ])
            ->when($user instanceof User, fn ($query) => $query->visibleTo($user))
            ->when($hasPortableColumn, fn ($query) => $query->where('is_portable', false))
            ->whereNotNull('koordinat_x')
            ->whereNotNull('koordinat_y')
            ->latest()
            ->get()
            ->map(fn (Lokasi $lokasi): array => [
                'id' => $lokasi->id,
                'slug' => $lokasi->slug,
                'nama_lokasi' => $lokasi->nama_lokasi,
                'deskripsi' => $lokasi->deskripsi,
                'alamat' => $lokasi->alamat,
                'is_portable' => (bool) $lokasi->is_portable,
                'koordinat_x' => $lokasi->koordinat_x === null ? null : (float) $lokasi->koordinat_x,
                'koordinat_y' => $lokasi->koordinat_y === null ? null : (float) $lokasi->koordinat_y,
                'topic' => $lokasi->topic,
                'api_link' => $hasApiTable ? $lokasi->api?->api_link : null,
                'protocol' => $lokasi->protocol,
                'perusahaan_name' => $lokasi->perusahaan?->nama_perusahaan,
                'latest_sensor' => $lokasi->latestValueSensor ? [
                    'id' => $lokasi->latestValueSensor->id,
                    'parameter' => $lokasi->latestValueSensor->parameter,
                    'value' => (float) $lokasi->latestValueSensor->value,
                    'satuan' => $lokasi->latestValueSensor->satuan,
                    'measured_at' => $lokasi->latestValueSensor->measured_at?->toDateTimeString(),
                ] : null,
            ])
            ->values()
            ->all();
    }
}
