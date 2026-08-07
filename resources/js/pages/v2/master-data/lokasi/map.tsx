import 'maplibre-gl/dist/maplibre-gl.css';

import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Crosshair,
    MapPin,
    MapPinned,
    Maximize2,
    Minimize2,
    Search,
} from 'lucide-react';
import maplibregl from 'maplibre-gl';
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MainLayouts from '@/pages/v2/layouts/main-layouts';

type ManagedLokasi = {
    id: number;
    slug: string | null;
    nama_lokasi: string;
    foto_lokasi: string | null;
    foto_url: string | null;
    deskripsi: string | null;
    alamat: string | null;
    is_portable: boolean;
    koordinat_x: number | null;
    koordinat_y: number | null;
    topic: string | null;
    api_link: string | null;
    protocol: string | null;
    monitoring_type: string | null;
    perusahaan_name: string | null;
    created_at: string | null;
};

type ResourceMeta = {
    section_title: string;
    page_title: string;
    description: string;
    index_url: string;
    map_url: string;
    map_page_title: string;
    map_heading: string;
};

type LokasiMapPageProps = {
    lokasi: ManagedLokasi[];
    resourceMeta: ResourceMeta;
    filters: {
        search: string;
        active_id: number | null;
        perusahaan_id: number | null;
    };
    selectedPerusahaan: {
        id: number;
        nama_perusahaan: string;
    } | null;
    stats: {
        total_lokasi: number;
        total_perusahaan_terhubung: number;
        dengan_topic: number;
    };
};

export default function LokasiMapPage({
    lokasi,
    resourceMeta,
    filters,
    selectedPerusahaan,
}: LokasiMapPageProps) {
    const [searchInput, setSearchInput] = useState(() => filters.search);
    const mapPanelRef = useRef<HTMLDivElement | null>(null);
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const popupRef = useRef<maplibregl.Popup | null>(null);
    const markerRefs = useRef<maplibregl.Marker[]>([]);
    const validLokasi = useMemo(
        () =>
            lokasi
                .map((item) => ({
                    ...item,
                    koordinat_x:
                        item.koordinat_x === null
                            ? Number.NaN
                            : Number(item.koordinat_x),
                    koordinat_y:
                        item.koordinat_y === null
                            ? Number.NaN
                            : Number(item.koordinat_y),
                }))
                .filter(
                    (item) =>
                        !item.is_portable &&
                        Number.isFinite(item.koordinat_x) &&
                        Number.isFinite(item.koordinat_y),
                ),
        [lokasi],
    );
    const [selectedLokasiId, setSelectedLokasiId] = useState<number | null>(
        filters.active_id,
    );
    const [isMapFullscreen, setIsMapFullscreen] = useState(false);

    const activeLokasiId = useMemo(
        () =>
            selectedLokasiId &&
            validLokasi.some((item) => item.id === selectedLokasiId)
                ? selectedLokasiId
                : (validLokasi[0]?.id ?? null),
        [selectedLokasiId, validLokasi],
    );

    const activeLokasi = useMemo(
        () =>
            validLokasi.find((item) => item.id === activeLokasiId) ??
            validLokasi[0] ??
            null,
        [activeLokasiId, validLokasi],
    );
    const showLokasiPopup = useCallback(
        (item: ManagedLokasi, shouldFly: boolean) => {
            if (!mapRef.current || !popupRef.current) {
                return;
            }

            if (shouldFly) {
                mapRef.current.flyTo({
                    center: [
                        item.koordinat_x as number,
                        item.koordinat_y as number,
                    ],
                    zoom: 14.2,
                    essential: true,
                });
            }

            const popupContent = document.createElement('div');
            popupContent.className = 'lokasi-map-popup-card';
            popupContent.innerHTML = `
                <div class="lokasi-map-popup-card__top">
                    <div class="lokasi-map-popup-card__badge">Lokasi Aktif</div>
                    <h3>${escapeHtml(item.nama_lokasi)}</h3>
                    <p>${escapeHtml(item.perusahaan_name ?? 'Tanpa perusahaan')}</p>
                </div>
                <div class="lokasi-map-popup-card__body">
                    <div class="lokasi-map-popup-card__row">
                        <span class="lokasi-map-popup-card__label">Alamat</span>
                        <span class="lokasi-map-popup-card__value">${escapeHtml(item.alamat || 'Alamat belum diisi')}</span>
                    </div>
                    <div class="lokasi-map-popup-card__row">
                        <span class="lokasi-map-popup-card__label">Topic MQTT</span>
                        <span class="lokasi-map-popup-card__value">${escapeHtml(item.topic || '-')}</span>
                    </div>
                    <div class="lokasi-map-popup-card__row">
                        <span class="lokasi-map-popup-card__label">API Link</span>
                        <span class="lokasi-map-popup-card__value">${escapeHtml(item.api_link || 'Tanpa API link')}</span>
                    </div>
                    <div class="lokasi-map-popup-card__chips">
                        <span class="lokasi-map-popup-card__chip">${escapeHtml((item.protocol || 'mqtt').toUpperCase())}</span>
                    </div>
                </div>
            `;

            popupRef.current
                .setLngLat([
                    item.koordinat_x as number,
                    item.koordinat_y as number,
                ])
                .setDOMContent(popupContent)
                .addTo(mapRef.current);
        },
        [],
    );

    const center = useMemo<[number, number]>(() => {
        if (!validLokasi.length) {
            return [110.4203, -6.9667];
        }

        const total = validLokasi.reduce(
            (accumulator, item) => {
                accumulator.lng += item.koordinat_x;
                accumulator.lat += item.koordinat_y;
                return accumulator;
            },
            { lng: 0, lat: 0 },
        );

        return [total.lng / validLokasi.length, total.lat / validLokasi.length];
    }, [validLokasi]);

    const submitSearch = (event?: FormEvent<HTMLFormElement>) => {
        event?.preventDefault();

        const search = searchInput.trim();

        router.get(
            resourceMeta.map_url,
            {
                search: search || undefined,
                active_id: activeLokasiId ?? undefined,
                perusahaan_id: filters.perusahaan_id ?? undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const toggleMapFullscreen = async () => {
        if (!mapPanelRef.current) {
            return;
        }

        try {
            if (document.fullscreenElement === mapPanelRef.current) {
                await document.exitFullscreen();
                return;
            }

            await mapPanelRef.current.requestFullscreen();
        } catch {
            setIsMapFullscreen(false);
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsMapFullscreen(
                document.fullscreenElement === mapPanelRef.current,
            );
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                handleFullscreenChange,
            );
        };
    }, []);

    useEffect(() => {
        let secondFrameId: number | null = null;
        const resizeMap = () => {
            mapRef.current?.resize();
            mapRef.current?.triggerRepaint();
        };
        const firstFrameId = window.requestAnimationFrame(() => {
            secondFrameId = window.requestAnimationFrame(resizeMap);
        });
        const resizeTimer = window.setTimeout(resizeMap, 250);

        return () => {
            window.cancelAnimationFrame(firstFrameId);

            if (secondFrameId !== null) {
                window.cancelAnimationFrame(secondFrameId);
            }

            window.clearTimeout(resizeTimer);
        };
    }, [isMapFullscreen]);

    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current || !validLokasi.length) {
            return;
        }

        const map = new maplibregl.Map({
            container: mapContainerRef.current,
            style: {
                version: 8,
                sources: {
                    osm: {
                        type: 'raster',
                        tiles: [
                            'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
                            'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
                            'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
                        ],
                        tileSize: 256,
                        attribution: '&copy; OpenStreetMap contributors',
                    },
                },
                layers: [
                    {
                        id: 'osm-base',
                        type: 'raster',
                        source: 'osm',
                    },
                ],
            },
            center,
            zoom: 11.4,
        });

        map.addControl(new maplibregl.NavigationControl(), 'top-right');
        popupRef.current = new maplibregl.Popup({
            closeButton: false,
            offset: 26,
            className: 'lokasi-map-popup',
        });

        mapRef.current = map;

        return () => {
            markerRefs.current.forEach((marker) => marker.remove());
            markerRefs.current = [];
            popupRef.current?.remove();
            popupRef.current = null;
            map.remove();
            mapRef.current = null;
        };
    }, [center, validLokasi.length]);

    useEffect(() => {
        if (!mapRef.current) {
            return;
        }

        markerRefs.current.forEach((marker) => marker.remove());
        markerRefs.current = [];

        validLokasi.forEach((item) => {
            const element = document.createElement('button');
            const isActive = item.id === activeLokasiId;

            element.type = 'button';
            element.className = `lokasi-map-marker${isActive ? ' is-active' : ''}`;
            element.innerHTML = `
                <span class="lokasi-map-marker__core"></span>
                <span class="lokasi-map-marker__halo"></span>
                <span class="lokasi-map-marker__label">
                    <span class="lokasi-map-marker__title">${escapeHtml(item.nama_lokasi)}</span>
                    <span class="lokasi-map-marker__subtitle">${escapeHtml(item.perusahaan_name ?? 'Tanpa perusahaan')}</span>
                </span>
            `;
            element.addEventListener('click', () => {
                if (item.id === activeLokasiId) {
                    showLokasiPopup(item, false);
                    return;
                }
                setSelectedLokasiId(item.id);
            });

            const marker = new maplibregl.Marker({
                element,
                anchor: 'center',
            })
                .setLngLat([item.koordinat_x, item.koordinat_y])
                .addTo(mapRef.current as maplibregl.Map);

            markerRefs.current.push(marker);
        });

        const bounds = new maplibregl.LngLatBounds();

        validLokasi.forEach((item) => {
            bounds.extend([item.koordinat_x, item.koordinat_y]);
        });

        if (!bounds.isEmpty()) {
            mapRef.current.fitBounds(bounds, {
                padding: 80,
                maxZoom: 13.5,
                duration: 500,
            });
        }
    }, [activeLokasiId, showLokasiPopup, validLokasi]);

    useEffect(() => {
        if (!activeLokasi) {
            return;
        }

        showLokasiPopup(activeLokasi, true);
    }, [activeLokasi, showLokasiPopup]);

    useEffect(() => {
        if (!mapRef.current) {
            return;
        }

        const timer = window.setTimeout(() => {
            mapRef.current?.resize();
        }, 40);

        return () => window.clearTimeout(timer);
    }, [lokasi.length]);

    return (
        <MainLayouts
            title={resourceMeta.map_page_title}
            headerName={resourceMeta.map_page_title}
            optional="relative z-0 overflow-hidden"
        >
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title={resourceMeta.map_page_title} />

                        <style>{`
                .lokasi-map-panel:fullscreen {
                    width: 100vw;
                    height: 100vh;
                    border: 0 !important;
                    border-radius: 0 !important;
                }
                .lokasi-map-panel:fullscreen .lokasi-map-canvas {
                    min-height: 0 !important;
                }
                .lokasi-map-popup .maplibregl-popup-content {
                    padding: 0;
                    border: 1px solid ${isDarkMode ? 'rgba(34, 211, 238, 0.18)' : 'rgba(56, 189, 248, 0.2)'};
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: 0 22px 42px ${isDarkMode ? 'rgba(2, 6, 23, 0.55)' : 'rgba(15, 23, 42, 0.25)'};
                    background: ${isDarkMode ? '#020617' : '#ffffff'};
                }
                .lokasi-map-popup .maplibregl-popup-tip {
                    border-top-color: ${isDarkMode ? '#020617' : '#0f172a'};
                }
                .lokasi-map-popup-card {
                    min-width: 250px;
                    max-width: 290px;
                    background: ${isDarkMode ? 'linear-gradient(145deg, #020617 0%, #0f172a 52%, #082f49 100%)' : 'linear-gradient(145deg, #f8fafc 0%, #dbeafe 100%)'};
                    padding: 0;
                    color: ${isDarkMode ? '#e2e8f0' : '#0f172a'};
                    font-family: ui-sans-serif, system-ui, sans-serif;
                }
                .lokasi-map-popup-card__top {
                    padding: 14px 16px 10px;
                    border-bottom: 1px solid ${isDarkMode ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.26)'};
                }
                .lokasi-map-popup-card__badge {
                    display: inline-block;
                    margin-bottom: 7px;
                    border-radius: 9999px;
                    background: ${isDarkMode ? '#cffafe' : '#0f172a'};
                    color: ${isDarkMode ? '#083344' : '#e0f2fe'};
                    padding: 4px 10px;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: .08em;
                    text-transform: uppercase;
                }
                .lokasi-map-popup-card h3 {
                    margin: 0;
                    font-size: 18px;
                    line-height: 1.2;
                    font-weight: 800;
                }
                .lokasi-map-popup-card p {
                    margin: 5px 0 0;
                    font-size: 13px;
                    color: ${isDarkMode ? '#94a3b8' : '#334155'};
                    font-weight: 600;
                }
                .lokasi-map-popup-card__body {
                    display: grid;
                    gap: 8px;
                    padding: 10px 16px 14px;
                }
                .lokasi-map-popup-card__row {
                    display: grid;
                    gap: 2px;
                }
                .lokasi-map-popup-card__label {
                    display: block;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: .06em;
                    text-transform: uppercase;
                    color: ${isDarkMode ? 'rgba(186, 230, 253, 0.72)' : 'rgba(30, 64, 175, 0.72)'};
                }
                .lokasi-map-popup-card__value {
                    display: block;
                    font-size: 12px;
                    color: ${isDarkMode ? '#cbd5e1' : '#475569'};
                    line-height: 1.35;
                    word-break: break-word;
                }
                .lokasi-map-popup-card__chips {
                    margin-top: 2px;
                }
                .lokasi-map-popup-card__chip {
                    display: inline-flex;
                    align-items: center;
                    border-radius: 9999px;
                    border: 1px solid ${isDarkMode ? 'rgba(34, 211, 238, 0.3)' : 'rgba(8, 145, 178, 0.28)'};
                    background: ${isDarkMode ? 'rgba(34, 211, 238, 0.11)' : 'rgba(34, 211, 238, 0.14)'};
                    color: ${isDarkMode ? '#a5f3fc' : '#0e7490'};
                    padding: 3px 9px;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: .06em;
                    text-transform: uppercase;
                }
                .lokasi-map-marker {
                    position: relative;
                    width: 0;
                    height: 0;
                    padding: 0;
                    margin: 0;
                    border: 0;
                    background: transparent;
                    cursor: pointer;
                }
                .lokasi-map-marker__core {
                    position: absolute;
                    left: 0;
                    top: 0;
                    transform: translate(-50%, -50%);
                    z-index: 2;
                    display: block;
                    width: 18px;
                    height: 18px;
                    border-radius: 9999px;
                    background: linear-gradient(135deg, #0ea5e9, #2563eb);
                    border: 3px solid #ffffff;
                    box-shadow: 0 12px 22px rgba(37, 99, 235, 0.35);
                }
                .lokasi-map-marker__halo {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 36px;
                    height: 36px;
                    border-radius: 9999px;
                    background: rgba(14, 165, 233, 0.18);
                    transform: translate(-50%, -50%);
                    animation: lokasi-map-pulse 1.8s ease-out infinite;
                }
                .lokasi-map-marker__label {
                    position: absolute;
                    left: 0;
                    top: -18px;
                    transform: translate(-50%, -100%);
                    min-width: 84px;
                    max-width: 170px;
                    border-radius: 10px;
                    border: 1px solid rgba(148, 163, 184, 0.25);
                    background: linear-gradient(155deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.96));
                    color: #fff;
                    padding: 6px 10px;
                    text-align: center;
                    box-shadow: 0 12px 24px rgba(2, 6, 23, 0.35);
                    backdrop-filter: blur(2px);
                }
                .lokasi-map-marker__title {
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 1.15;
                    font-weight: 700;
                    letter-spacing: 0;
                }
                .lokasi-map-marker__subtitle {
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    margin-top: 2px;
                    font-size: 10px;
                    line-height: 1.1;
                    font-weight: 500;
                    color: rgba(191, 219, 254, 0.95);
                    letter-spacing: 0;
                }
                .lokasi-map-marker.is-active .lokasi-map-marker__core {
                    width: 20px;
                    height: 20px;
                    background: linear-gradient(135deg, #f59e0b, #f97316);
                    box-shadow: 0 14px 26px rgba(249, 115, 22, 0.38);
                }
                .lokasi-map-marker.is-active .lokasi-map-marker__halo {
                    background: rgba(249, 115, 22, 0.2);
                }
                .lokasi-map-marker.is-active .lokasi-map-marker__label {
                    border-color: rgba(34, 211, 238, 0.35);
                    background: linear-gradient(155deg, rgba(12, 74, 110, 0.95), rgba(21, 94, 117, 0.95));
                }
                .lokasi-map-marker.is-active .lokasi-map-marker__subtitle {
                    color: rgba(165, 243, 252, 0.95);
                }
                @keyframes lokasi-map-pulse {
                    0% { transform: translate(-50%, -50%) scale(0.82); opacity: 0.78; }
                    100% { transform: translate(-50%, -50%) scale(1.85); opacity: 0; }
                }
                        `}</style>

                        <div
                            className={`min-h-full p-4 md:p-6 ${
                                isDarkMode
                                    ? 'bg-slate-950 text-slate-100'
                                    : 'bg-slate-100 text-slate-900'
                            }`}
                        >
                            <div
                                className={`mb-5 flex flex-col gap-4 rounded-[2rem] border p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between ${
                                    isDarkMode
                                        ? 'border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800'
                                        : 'border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50'
                                }`}
                            >
                                <div className="space-y-2">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-cyan-700 uppercase dark:text-cyan-300">
                                        View Terpisah
                                    </p>
                                    <h1
                                        className={`text-3xl font-semibold ${
                                            isDarkMode
                                                ? 'text-slate-50'
                                                : 'text-slate-900'
                                        }`}
                                    >
                                        {selectedPerusahaan
                                            ? `Map ${selectedPerusahaan.nama_perusahaan}`
                                            : resourceMeta.map_heading}
                                    </h1>
                                    <p
                                        className={`max-w-3xl text-sm ${
                                            isDarkMode
                                                ? 'text-slate-300'
                                                : 'text-slate-600'
                                        }`}
                                    >
                                        {selectedPerusahaan
                                            ? `Menampilkan seluruh lokasi milik ${selectedPerusahaan.nama_perusahaan} dari relasi one-to-many perusahaan ke lokasi.`
                                            : 'Halaman khusus map untuk melihat persebaran lokasi, fokus ke titik tertentu, dan navigasi cepat antar lokasi.'}
                                    </p>
                                    {selectedPerusahaan ? (
                                        <div className="pt-1">
                                            <Link
                                                href={resourceMeta.map_url}
                                                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition ${
                                                    isDarkMode
                                                        ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200 hover:border-cyan-400/40 hover:bg-cyan-500/15'
                                                        : 'border-cyan-200 bg-cyan-50 text-cyan-700 hover:border-cyan-300 hover:bg-cyan-100'
                                                }`}
                                            >
                                                Lihat semua perusahaan
                                            </Link>
                                        </div>
                                    ) : null}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        asChild
                                        type="button"
                                        variant="outline"
                                        className={
                                            isDarkMode
                                                ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                                        }
                                    >
                                        <Link href={resourceMeta.index_url}>
                                            <ArrowLeft className="h-4 w-4" />
                                            Kembali ke List
                                        </Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => {
                                            if (
                                                !mapRef.current ||
                                                !validLokasi.length
                                            ) {
                                                return;
                                            }

                                            const bounds =
                                                new maplibregl.LngLatBounds();

                                            validLokasi.forEach((item) => {
                                                bounds.extend([
                                                    item.koordinat_x,
                                                    item.koordinat_y,
                                                ]);
                                            });

                                            if (!bounds.isEmpty()) {
                                                mapRef.current.fitBounds(
                                                    bounds,
                                                    {
                                                        padding: 80,
                                                        maxZoom: 13.5,
                                                        duration: 500,
                                                    },
                                                );
                                            }
                                        }}
                                        className="bg-cyan-600 text-white hover:bg-cyan-500"
                                    >
                                        <Crosshair className="h-4 w-4" />
                                        Reset Area
                                    </Button>
                                </div>
                            </div>

                            <div className="grid items-stretch gap-4 xl:min-h-[calc(100vh-12rem)] xl:grid-cols-[minmax(0,1.65fr)_24rem]">
                                <section className="flex h-full flex-col">
                                    <div
                                        ref={mapPanelRef}
                                        className={`lokasi-map-panel flex h-full flex-1 flex-col overflow-hidden rounded-[2rem] border shadow-sm ${
                                            isDarkMode
                                                ? 'border-slate-800 bg-slate-900'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                    >
                                        <div
                                            className={`flex items-center justify-between border-b px-4 py-3 ${
                                                isDarkMode
                                                    ? 'border-slate-800 text-slate-100'
                                                    : 'border-slate-200 text-slate-900'
                                            }`}
                                        >
                                            <div>
                                                <p className="text-sm font-semibold">
                                                    {
                                                        resourceMeta.map_page_title
                                                    }
                                                </p>
                                                <p
                                                    className={`text-xs ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    Klik pin atau pilih lokasi
                                                    di panel kanan.
                                                </p>
                                            </div>
                                            <div
                                                className={`flex flex-wrap items-center justify-end gap-2 text-xs ${
                                                    isDarkMode
                                                        ? 'text-slate-400'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                <span
                                                    className={`rounded-full border px-3 py-1 ${
                                                        isDarkMode
                                                            ? 'border-slate-700 bg-slate-800 text-slate-300'
                                                            : 'border-slate-200 bg-slate-50'
                                                    }`}
                                                >
                                                    {validLokasi.length} titik
                                                </span>
                                                <span
                                                    className={`rounded-full border px-3 py-1 ${
                                                        isDarkMode
                                                            ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200'
                                                            : 'border-cyan-200 bg-cyan-50 text-cyan-700'
                                                    }`}
                                                >
                                                    Live Explorer
                                                </span>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => {
                                                        void toggleMapFullscreen();
                                                    }}
                                                    aria-label={
                                                        isMapFullscreen
                                                            ? 'Keluar dari layar penuh'
                                                            : 'Tampilkan peta layar penuh'
                                                    }
                                                    title={
                                                        isMapFullscreen
                                                            ? 'Keluar dari layar penuh'
                                                            : 'Layar penuh'
                                                    }
                                                    className={
                                                        isDarkMode
                                                            ? 'shrink-0 border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
                                                            : 'shrink-0 border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                                                    }
                                                >
                                                    {isMapFullscreen ? (
                                                        <Minimize2 className="h-4 w-4" />
                                                    ) : (
                                                        <Maximize2 className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        </div>

                                        {validLokasi.length ? (
                                            <div
                                                ref={mapContainerRef}
                                                className="lokasi-map-canvas min-h-[38rem] w-full flex-1 lg:min-h-[44rem]"
                                            />
                                        ) : (
                                            <div
                                                className={`flex min-h-[38rem] flex-1 items-center justify-center px-6 text-center text-sm lg:min-h-[44rem] ${
                                                    isDarkMode
                                                        ? 'text-slate-400'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                Tidak ada koordinat valid untuk
                                                ditampilkan di map.
                                            </div>
                                        )}

                                        {validLokasi.length ? (
                                            <div
                                                className={`border-t px-4 py-4 ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-950'
                                                        : 'border-slate-200 bg-slate-50'
                                                }`}
                                            >
                                                <div className="flex flex-wrap gap-2">
                                                    {validLokasi.map((item) => (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedLokasiId(
                                                                    item.id,
                                                                )
                                                            }
                                                            className={`rounded-full border px-3 py-2 text-sm font-medium transition ${
                                                                item.id ===
                                                                activeLokasiId
                                                                    ? isDarkMode
                                                                        ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                                                                        : 'border-cyan-300 bg-cyan-50 text-cyan-700'
                                                                    : isDarkMode
                                                                      ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white'
                                                                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950'
                                                            }`}
                                                        >
                                                            {item.nama_lokasi}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                </section>

                                <aside
                                    className={`flex h-full min-h-0 flex-col overflow-hidden rounded-[2rem] border shadow-sm ${
                                        isDarkMode
                                            ? 'border-slate-800 bg-slate-900'
                                            : 'border-slate-200 bg-white'
                                    }`}
                                >
                                    <div
                                        className={`border-b p-5 ${
                                            isDarkMode
                                                ? 'border-slate-800'
                                                : 'border-slate-200'
                                        }`}
                                    >
                                        <form
                                            onSubmit={submitSearch}
                                            className="space-y-3"
                                        >
                                            <div className="space-y-1">
                                                <p className="text-xs font-semibold tracking-[0.18em] text-cyan-700 uppercase dark:text-cyan-300">
                                                    Search Lokasi
                                                </p>
                                                <h2
                                                    className={`text-lg font-semibold ${
                                                        isDarkMode
                                                            ? 'text-slate-100'
                                                            : 'text-slate-900'
                                                    }`}
                                                >
                                                    Filter lokasi aktif
                                                </h2>
                                            </div>

                                            <div className="relative">
                                                <Search
                                                    className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${
                                                        isDarkMode
                                                            ? 'text-slate-500'
                                                            : 'text-slate-400'
                                                    }`}
                                                />
                                                <Input
                                                    value={searchInput}
                                                    onChange={(event) =>
                                                        setSearchInput(
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="Cari lokasi, perusahaan, topic MQTT..."
                                                    className={`pl-9 ${
                                                        isDarkMode
                                                            ? 'border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500'
                                                            : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400'
                                                    }`}
                                                />
                                            </div>

                                            <Button
                                                type="submit"
                                                className="w-full bg-cyan-600 text-white hover:bg-cyan-500"
                                            >
                                                <Search className="h-4 w-4" />
                                                Terapkan Filter
                                            </Button>
                                        </form>
                                    </div>

                                    <div className="min-h-0 flex-1 overflow-y-auto">
                                        <div
                                            className={`border-b p-5 ${
                                                isDarkMode
                                                    ? 'border-slate-800'
                                                    : 'border-slate-200'
                                            }`}
                                        >
                                            <p
                                                className={`text-xs font-semibold tracking-[0.18em] uppercase ${
                                                    isDarkMode
                                                        ? 'text-slate-400'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                Lokasi Terpilih
                                            </p>

                                            {activeLokasi ? (
                                                <div
                                                    className={`mt-3 rounded-[1.6rem] border p-4 shadow-sm ${
                                                        isDarkMode
                                                            ? 'border-slate-700 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40'
                                                            : 'border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50'
                                                    }`}
                                                >
                                                    <div className="mb-3 flex items-start gap-3">
                                                        <div
                                                            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                                                                isDarkMode
                                                                    ? 'bg-cyan-500/15 text-cyan-200'
                                                                    : 'bg-cyan-100 text-cyan-700'
                                                            }`}
                                                        >
                                                            <MapPin className="h-5 w-5" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p
                                                                className={`text-lg font-semibold ${
                                                                    isDarkMode
                                                                        ? 'text-slate-100'
                                                                        : 'text-slate-900'
                                                                }`}
                                                            >
                                                                {
                                                                    activeLokasi.nama_lokasi
                                                                }
                                                            </p>
                                                            <p
                                                                className={`text-sm ${
                                                                    isDarkMode
                                                                        ? 'text-slate-300'
                                                                        : 'text-slate-600'
                                                                }`}
                                                            >
                                                                {activeLokasi.perusahaan_name ??
                                                                    'Tanpa perusahaan'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div
                                                        className={`space-y-2 text-sm ${
                                                            isDarkMode
                                                                ? 'text-slate-300'
                                                                : 'text-slate-600'
                                                        }`}
                                                    >
                                                        <p>
                                                            {activeLokasi.deskripsi ||
                                                                'Belum ada deskripsi lokasi.'}
                                                        </p>
                                                        <p
                                                            className={`rounded-2xl border px-3 py-2 ${
                                                                isDarkMode
                                                                    ? 'border-slate-700 bg-slate-900 text-slate-200'
                                                                    : 'border-slate-200 bg-slate-50 text-slate-700'
                                                            }`}
                                                        >
                                                            {activeLokasi.alamat ||
                                                                'Belum ada alamat lokasi.'}
                                                        </p>
                                                        <p
                                                            className={`rounded-2xl border px-3 py-2 break-all ${
                                                                isDarkMode
                                                                    ? 'border-slate-700 bg-slate-950 text-slate-200'
                                                                    : 'border-slate-200 bg-white text-slate-700'
                                                            }`}
                                                        >
                                                            {activeLokasi.topic ||
                                                                'Tanpa topic MQTT'}
                                                        </p>
                                                        <p
                                                            className={`rounded-2xl border px-3 py-2 break-all ${
                                                                isDarkMode
                                                                    ? 'border-slate-700 bg-slate-950 text-slate-200'
                                                                    : 'border-slate-200 bg-white text-slate-700'
                                                            }`}
                                                        >
                                                            {activeLokasi.api_link ||
                                                                'Tanpa API link'}
                                                        </p>
                                                        <p
                                                            className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold uppercase ${
                                                                isDarkMode
                                                                    ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200'
                                                                    : 'border-cyan-200 bg-cyan-50 text-cyan-700'
                                                            }`}
                                                        >
                                                            {activeLokasi.protocol ||
                                                                'mqtt'}
                                                        </p>
                                                        <p
                                                            className={`text-xs ${
                                                                isDarkMode
                                                                    ? 'text-slate-400'
                                                                    : 'text-slate-500'
                                                            }`}
                                                        >
                                                            {
                                                                activeLokasi.koordinat_x
                                                            }
                                                            ,{' '}
                                                            {
                                                                activeLokasi.koordinat_y
                                                            }
                                                        </p>
                                                    </div>
                                                    <div className="mt-4">
                                                        {buildMonitoringHref(
                                                            activeLokasi.slug,
                                                            activeLokasi.topic,
                                                        ) ? (
                                                            <Button
                                                                asChild
                                                                type="button"
                                                                className={
                                                                    isDarkMode
                                                                        ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                                                                        : 'bg-cyan-600 text-white hover:bg-cyan-700'
                                                                }
                                                            >
                                                                <Link
                                                                    href={
                                                                        buildMonitoringHref(
                                                                            activeLokasi.slug,
                                                                            activeLokasi.topic,
                                                                        ) as string
                                                                    }
                                                                >
                                                                    Buka
                                                                    Monitoring
                                                                </Link>
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                type="button"
                                                                disabled
                                                                className="bg-slate-500 text-white opacity-70 hover:bg-slate-500"
                                                            >
                                                                Dashboard belum
                                                                terisi
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <p
                                                    className={`mt-3 text-sm ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    Belum ada lokasi yang bisa
                                                    dipilih.
                                                </p>
                                            )}
                                        </div>

                                        <div className="p-5">
                                            <div className="mb-3 flex items-center justify-between">
                                                <p
                                                    className={`text-sm font-semibold ${
                                                        isDarkMode
                                                            ? 'text-slate-100'
                                                            : 'text-slate-900'
                                                    }`}
                                                >
                                                    Daftar Lokasi
                                                </p>
                                                <span
                                                    className={`text-xs ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    {lokasi.length} hasil
                                                </span>
                                            </div>

                                            <div
                                                className={`overflow-hidden rounded-[1.6rem] border ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-950/70'
                                                        : 'border-slate-200 bg-slate-50'
                                                }`}
                                            >
                                                <div className="h-[25rem] overflow-y-auto p-3">
                                                    <div className="space-y-3">
                                                        {lokasi.length === 0 ? (
                                                            <div
                                                                className={`rounded-2xl border border-dashed px-4 py-8 text-center text-sm ${
                                                                    isDarkMode
                                                                        ? 'border-slate-700 bg-slate-900 text-slate-400'
                                                                        : 'border-slate-200 bg-white text-slate-500'
                                                                }`}
                                                            >
                                                                Tidak ada lokasi
                                                                yang cocok
                                                                dengan filter.
                                                            </div>
                                                        ) : (
                                                            lokasi.map(
                                                                (item) => (
                                                                    <div
                                                                        key={
                                                                            item.id
                                                                        }
                                                                        className={`w-full rounded-[1.4rem] border p-4 text-left transition ${
                                                                            item.id ===
                                                                            activeLokasiId
                                                                                ? isDarkMode
                                                                                    ? 'border-cyan-500/40 bg-cyan-500/10'
                                                                                    : 'border-cyan-300 bg-cyan-50'
                                                                                : isDarkMode
                                                                                  ? 'border-slate-700 bg-slate-900 hover:border-slate-600 hover:bg-slate-800/80'
                                                                                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                                                                        }`}
                                                                    >
                                                                        <div className="flex items-start gap-3">
                                                                            <div
                                                                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                                                                                    isDarkMode
                                                                                        ? 'bg-slate-800 text-cyan-200'
                                                                                        : 'bg-slate-100 text-cyan-700'
                                                                                }`}
                                                                            >
                                                                                <MapPinned className="h-5 w-5" />
                                                                            </div>
                                                                            <div className="min-w-0 flex-1">
                                                                                <div className="flex items-start justify-between gap-3">
                                                                                    <div>
                                                                                        <p
                                                                                            className={`font-semibold ${
                                                                                                isDarkMode
                                                                                                    ? 'text-slate-100'
                                                                                                    : 'text-slate-900'
                                                                                            }`}
                                                                                        >
                                                                                            {
                                                                                                item.nama_lokasi
                                                                                            }
                                                                                        </p>
                                                                                        <p
                                                                                            className={`mt-1 text-xs ${
                                                                                                isDarkMode
                                                                                                    ? 'text-slate-400'
                                                                                                    : 'text-slate-500'
                                                                                            }`}
                                                                                        >
                                                                                            {item.perusahaan_name ??
                                                                                                'Tanpa perusahaan'}
                                                                                        </p>
                                                                                    </div>
                                                                                    <span
                                                                                        className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${
                                                                                            isDarkMode
                                                                                                ? 'border-slate-700 bg-slate-800 text-slate-400'
                                                                                                : 'border-slate-200 bg-slate-50 text-slate-500'
                                                                                        }`}
                                                                                    >
                                                                                        ID
                                                                                        #
                                                                                        {
                                                                                            item.id
                                                                                        }
                                                                                    </span>
                                                                                </div>
                                                                                <p
                                                                                    className={`mt-3 line-clamp-2 text-sm ${
                                                                                        isDarkMode
                                                                                            ? 'text-slate-300'
                                                                                            : 'text-slate-600'
                                                                                    }`}
                                                                                >
                                                                                    {item.deskripsi ||
                                                                                        'Belum ada deskripsi lokasi.'}
                                                                                </p>
                                                                                <p
                                                                                    className={`mt-2 line-clamp-2 text-xs ${
                                                                                        isDarkMode
                                                                                            ? 'text-slate-400'
                                                                                            : 'text-slate-500'
                                                                                    }`}
                                                                                >
                                                                                    {item.alamat ||
                                                                                        'Belum ada alamat lokasi.'}
                                                                                </p>
                                                                                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                                                                    <span
                                                                                        className={`rounded-full border px-2.5 py-1 ${
                                                                                            isDarkMode
                                                                                                ? 'border-slate-700 bg-slate-800 text-slate-300'
                                                                                                : 'border-slate-200 bg-slate-50 text-slate-600'
                                                                                        }`}
                                                                                    >
                                                                                        {item.topic ||
                                                                                            'Tanpa topic MQTT'}
                                                                                    </span>
                                                                                    <span
                                                                                        className={`rounded-full border px-2.5 py-1 break-all ${
                                                                                            isDarkMode
                                                                                                ? 'border-slate-700 bg-slate-800 text-slate-300'
                                                                                                : 'border-slate-200 bg-slate-50 text-slate-600'
                                                                                        }`}
                                                                                    >
                                                                                        {item.api_link ||
                                                                                            'Tanpa API link'}
                                                                                    </span>
                                                                                    <span
                                                                                        className={`rounded-full border px-2.5 py-1 font-semibold uppercase ${
                                                                                            isDarkMode
                                                                                                ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200'
                                                                                                : 'border-cyan-200 bg-cyan-50 text-cyan-700'
                                                                                        }`}
                                                                                    >
                                                                                        {item.protocol ||
                                                                                            'mqtt'}
                                                                                    </span>
                                                                                    <span
                                                                                        className={`rounded-full border px-2.5 py-1 ${
                                                                                            isDarkMode
                                                                                                ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200'
                                                                                                : 'border-cyan-200 bg-cyan-50 text-cyan-700'
                                                                                        }`}
                                                                                    >
                                                                                        {
                                                                                            item.koordinat_x
                                                                                        }

                                                                                        ,{' '}
                                                                                        {
                                                                                            item.koordinat_y
                                                                                        }
                                                                                    </span>
                                                                                </div>
                                                                                <div className="mt-4 flex flex-wrap gap-2">
                                                                                    <Button
                                                                                        type="button"
                                                                                        variant={
                                                                                            item.id ===
                                                                                            activeLokasiId
                                                                                                ? 'default'
                                                                                                : 'outline'
                                                                                        }
                                                                                        className={
                                                                                            item.id ===
                                                                                            activeLokasiId
                                                                                                ? isDarkMode
                                                                                                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                                                                                                    : 'bg-cyan-600 text-white hover:bg-cyan-700'
                                                                                                : isDarkMode
                                                                                                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white'
                                                                                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                                                                                        }
                                                                                        onClick={() =>
                                                                                            setSelectedLokasiId(
                                                                                                item.id,
                                                                                            )
                                                                                        }
                                                                                    >
                                                                                        Pilih
                                                                                        Lokasi
                                                                                    </Button>
                                                                                    {buildMonitoringHref(
                                                                                        item.slug,
                                                                                        item.topic,
                                                                                    ) ? (
                                                                                        <Button
                                                                                            asChild
                                                                                            type="button"
                                                                                            className={
                                                                                                isDarkMode
                                                                                                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                                                                                                    : 'bg-cyan-600 text-white hover:bg-cyan-700'
                                                                                            }
                                                                                        >
                                                                                            <Link
                                                                                                href={
                                                                                                    buildMonitoringHref(
                                                                                                        item.slug,
                                                                                                        item.topic,
                                                                                                    ) as string
                                                                                                }
                                                                                            >
                                                                                                Ke
                                                                                                Monitoring
                                                                                            </Link>
                                                                                        </Button>
                                                                                    ) : (
                                                                                        <Button
                                                                                            type="button"
                                                                                            disabled
                                                                                            className="bg-slate-500 text-white opacity-70 hover:bg-slate-500"
                                                                                        >
                                                                                            Dashboard
                                                                                            belum
                                                                                            terisi
                                                                                        </Button>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </aside>
                            </div>
                        </div>
                    </>
                );
            }}
        </MainLayouts>
    );
}

function escapeHtml(value: string) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function buildMonitoringHref(lokasiSlug: string | null, topic: string | null) {
    if (!lokasiSlug || lokasiSlug.trim() === '') {
        return null;
    }

    if (!topic || topic.trim() === '' || topic.trim() === '-') {
        return null;
    }

    return `/monitoring/${encodeURIComponent(lokasiSlug)}`;
}
