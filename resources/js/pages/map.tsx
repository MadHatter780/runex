import 'leaflet/dist/leaflet.css';
import {
    Factory,
    GraduationCap,
    Landmark,
    Trees,
    type LucideIcon,
} from 'lucide-react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useMemo, useRef, useState } from 'react';

const SEMARANG_CENTER: [number, number] = [110.4203, -6.9667];
const POLINES_COORDS: [number, number] = [110.4351, -7.0523];
const SEMARANG_BOUNDS: [[number, number], [number, number]] = [
    [110.29, -7.12],
    [110.54, -6.89],
];

const LOCATION_POINTS: Array<{
    id: string;
    name: string;
    subtitle: string;
    category: 'Kampus' | 'Industri' | 'Taman' | 'Landmark';
    logo: string;
    coords: [number, number];
}> = [
    {
        id: 'polines',
        name: 'POLINES',
        subtitle: 'Politeknik Negeri Semarang',
        category: 'Kampus',
        logo: 'PL',
        coords: POLINES_COORDS,
    },
    {
        id: 'smkn7',
        name: 'SMK N 7 Semarang',
        subtitle: 'Sekolah vokasi teknologi',
        category: 'Kampus',
        logo: 'S7',
        coords: [110.3981, -7.0081],
    },
    {
        id: 'ki-candi',
        name: 'Kawasan Industri Candi',
        subtitle: 'Zona industri dan manufaktur',
        category: 'Industri',
        logo: 'IN',
        coords: [110.3567, -6.9932],
    },
    {
        id: 'taman-indonesia-kaya',
        name: 'Taman Indonesia Kaya',
        subtitle: 'Ruang hijau dan budaya',
        category: 'Taman',
        logo: 'TM',
        coords: [110.4197, -6.9894],
    },
    {
        id: 'simpang-lima',
        name: 'Simpang Lima',
        subtitle: 'Ikon pusat kota Semarang',
        category: 'Landmark',
        logo: 'LM',
        coords: [110.4226, -6.9901],
    },
    {
        id: 'lawang-sewu',
        name: 'Lawang Sewu',
        subtitle: 'Bangunan bersejarah',
        category: 'Landmark',
        logo: 'LS',
        coords: [110.4104, -6.9839],
    },
    {
        id: 'tugu-muda',
        name: 'Tugu Muda',
        subtitle: 'Monumen kota Semarang',
        category: 'Landmark',
        logo: 'TG',
        coords: [110.4098, -6.9849],
    },
];

export default function MapPage() {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const fallbackContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const leafletMapRef = useRef<any>(null);
    const webglLostTimerRef = useRef<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeLocationId, setActiveLocationId] = useState('polines');
    const [mapPosition, setMapPosition] = useState(SEMARANG_CENTER);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [useFallbackMap, setUseFallbackMap] = useState(false);
    const [fallbackCenter, setFallbackCenter] = useState(SEMARANG_CENTER);

    const filteredLocations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) {
            return LOCATION_POINTS;
        }

        return LOCATION_POINTS.filter(
            (location) =>
                location.name.toLowerCase().includes(q) ||
                location.subtitle.toLowerCase().includes(q),
        );
    }, [searchQuery]);

    const focusLocation = (coords: [number, number], zoom = 16.8) => {
        setFallbackCenter(coords);
        if (useFallbackMap && leafletMapRef.current) {
            leafletMapRef.current.setView(
                [coords[1], coords[0]],
                Math.max(13, Math.min(18, zoom)),
            );
            return;
        }
        mapRef.current?.flyTo({
            center: coords,
            zoom,
            pitch: 55,
            bearing: -20,
            essential: true,
        });
    };

    const activeLocation =
        LOCATION_POINTS.find((location) => location.id === activeLocationId) ??
        LOCATION_POINTS[0];
    const categoryStyle = (
        category: (typeof LOCATION_POINTS)[number]['category'],
    ) => {
        if (category === 'Kampus') {
            return {
                chip: 'bg-blue-600/90 text-blue-50',
                logo: 'from-blue-700 to-indigo-700 text-blue-50',
                line: 'bg-blue-500',
                marker: '#1d4ed8',
                Icon: GraduationCap as LucideIcon,
            };
        }
        if (category === 'Industri') {
            return {
                chip: 'bg-amber-600/90 text-amber-50',
                logo: 'from-amber-600 to-orange-700 text-amber-50',
                line: 'bg-amber-500',
                marker: '#d97706',
                Icon: Factory as LucideIcon,
            };
        }
        if (category === 'Taman') {
            return {
                chip: 'bg-emerald-600/90 text-emerald-50',
                logo: 'from-emerald-600 to-teal-700 text-emerald-50',
                line: 'bg-emerald-500',
                marker: '#059669',
                Icon: Trees as LucideIcon,
            };
        }

        return {
            chip: 'bg-slate-700/90 text-slate-100',
            logo: 'from-slate-700 to-slate-900 text-slate-100',
            line: 'bg-slate-500',
            marker: '#334155',
            Icon: Landmark as LucideIcon,
        };
    };

    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) {
            return;
        }

        let map: maplibregl.Map;
        let didLoad = false;

        try {
            map = new maplibregl.Map({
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
                        openfreemap: {
                            type: 'vector',
                            url: 'https://tiles.openfreemap.org/planet',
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
                center: SEMARANG_CENTER,
                zoom: 15.5,
                minZoom: 14.2,
                maxZoom: 18.5,
                maxBounds: SEMARANG_BOUNDS,
                pitch: 45,
                bearing: -17.6,
                dragRotate: true,
                pitchWithRotate: true,
            });
        } catch {
            setUseFallbackMap(true);
            return;
        }

        map.addControl(
            new maplibregl.NavigationControl({ visualizePitch: true }),
            'top-right',
        );
        map.touchZoomRotate.enableRotation();

        map.on('load', () => {
            didLoad = true;
            setUseFallbackMap(false);

            if (map.getLayer('semarang-3d-buildings')) {
                return;
            }

            map.addLayer({
                id: 'semarang-3d-buildings',
                type: 'fill-extrusion',
                source: 'openfreemap',
                'source-layer': 'building',
                minzoom: 15,
                filter: ['!=', ['get', 'hide_3d'], true],
                paint: {
                    'fill-extrusion-color': [
                        'interpolate',
                        ['linear'],
                        [
                            'coalesce',
                            ['get', 'render_height'],
                            ['get', 'height'],
                            0,
                        ],
                        0,
                        '#d8dee8',
                        20,
                        '#b8c5d6',
                        60,
                        '#8aa1bf',
                        120,
                        '#5f7fa8',
                        220,
                        '#355f98',
                    ],
                    'fill-extrusion-opacity': 0.95,
                    'fill-extrusion-vertical-gradient': true,
                    'fill-extrusion-height': [
                        'interpolate',
                        ['linear'],
                        ['zoom'],
                        15,
                        0,
                        16,
                        [
                            'coalesce',
                            ['get', 'render_height'],
                            ['get', 'height'],
                            18,
                        ],
                    ],
                    'fill-extrusion-base': [
                        'interpolate',
                        ['linear'],
                        ['zoom'],
                        15,
                        0,
                        16,
                        [
                            'coalesce',
                            ['get', 'render_min_height'],
                            ['get', 'min_height'],
                            0,
                        ],
                    ],
                },
            });

            map.addLayer({
                id: 'semarang-building-outline',
                type: 'line',
                source: 'openfreemap',
                'source-layer': 'building',
                minzoom: 16,
                paint: {
                    'line-color': '#f8fbff',
                    'line-width': [
                        'interpolate',
                        ['linear'],
                        ['zoom'],
                        16,
                        0.6,
                        18,
                        1.4,
                    ],
                    'line-opacity': 0.65,
                },
            });

            map.addLayer({
                id: 'semarang-building-roof',
                type: 'fill',
                source: 'openfreemap',
                'source-layer': 'building',
                minzoom: 16,
                paint: {
                    'fill-color': '#ffffff',
                    'fill-opacity': 0.18,
                },
            });

            LOCATION_POINTS.forEach((location) => {
                const popupContent = document.createElement('div');
                popupContent.className = 'polines-popup-card';
                popupContent.innerHTML = `
                    <div class="polines-popup-top">
                        <div class="polines-seal">${location.logo}</div>
                        <div>
                            <div class="polines-badge">${location.category.toUpperCase()}</div>
                            <h3>${location.name}</h3>
                        </div>
                    </div>
                    <p>${location.subtitle}</p>
                    <span>Semarang, Jawa Tengah</span>
                `;

                const popup = new maplibregl.Popup({
                    offset: 25,
                    closeButton: false,
                    className: 'polines-popup',
                }).setDOMContent(popupContent);

                const marker = new maplibregl.Marker({
                    color: categoryStyle(location.category).marker,
                    scale: 1.08,
                })
                    .setLngLat(location.coords)
                    .setPopup(popup)
                    .addTo(map);

                if (location.id === 'polines') {
                    marker.togglePopup();
                }
            });
        });

        map.on('moveend', () => {
            const center = map.getCenter();
            const nextCenter: [number, number] = [center.lng, center.lat];
            setMapPosition(nextCenter);
            setFallbackCenter(nextCenter);
        });

        map.on('error', (event) => {
            const errMessage = String((event as any)?.error?.message ?? '');
            if (errMessage.toLowerCase().includes('webgl') || !didLoad) {
                setUseFallbackMap(true);
            }
        });

        // Keep the map alive when browser/GPU temporarily loses WebGL context.
        const handleWebglContextLost = (event: Event) => {
            event.preventDefault();
            if (webglLostTimerRef.current) {
                window.clearTimeout(webglLostTimerRef.current);
            }
            webglLostTimerRef.current = window.setTimeout(() => {
                setUseFallbackMap(true);
            }, 1200);
        };
        const handleWebglContextRestored = () => {
            if (webglLostTimerRef.current) {
                window.clearTimeout(webglLostTimerRef.current);
                webglLostTimerRef.current = null;
            }
            setUseFallbackMap(false);
            map.resize();
        };
        map.on('webglcontextlost', handleWebglContextLost);
        map.on('webglcontextrestored', handleWebglContextRestored);

        const resizeTimer = window.setTimeout(() => {
            map.resize();
        }, 0);
        const loadGuardTimer = window.setTimeout(() => {
            if (!didLoad) {
                setUseFallbackMap(true);
            }
        }, 2500);

        const handleResize = () => map.resize();
        window.addEventListener('resize', handleResize);

        mapRef.current = map;

        return () => {
            window.clearTimeout(resizeTimer);
            window.clearTimeout(loadGuardTimer);
            if (webglLostTimerRef.current) {
                window.clearTimeout(webglLostTimerRef.current);
                webglLostTimerRef.current = null;
            }
            window.removeEventListener('resize', handleResize);
            map.off('webglcontextlost', handleWebglContextLost);
            map.off('webglcontextrestored', handleWebglContextRestored);
            mapRef.current?.remove();
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (
            !useFallbackMap ||
            !fallbackContainerRef.current ||
            leafletMapRef.current
        ) {
            return;
        }

        let disposed = false;

        void import('leaflet').then((L) => {
            if (disposed || !fallbackContainerRef.current) {
                return;
            }

            const leafMap = L.map(fallbackContainerRef.current, {
                zoomControl: true,
            }).setView([fallbackCenter[1], fallbackCenter[0]], 16);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 19,
            }).addTo(leafMap);

            LOCATION_POINTS.forEach((location) => {
                const markerColor = categoryStyle(location.category).marker;
                L.circleMarker([location.coords[1], location.coords[0]], {
                    radius: 8,
                    color: markerColor,
                    fillColor: markerColor,
                    fillOpacity: 0.9,
                })
                    .addTo(leafMap)
                    .bindPopup(`${location.name} - ${location.subtitle}`);
            });

            leafletMapRef.current = leafMap;
        });

        return () => {
            disposed = true;
            if (leafletMapRef.current) {
                leafletMapRef.current.remove();
                leafletMapRef.current = null;
            }
        };
    }, [useFallbackMap, fallbackCenter]);

    useEffect(() => {
        if (useFallbackMap && leafletMapRef.current) {
            leafletMapRef.current.setView([
                fallbackCenter[1],
                fallbackCenter[0],
            ]);
        }
    }, [fallbackCenter, useFallbackMap]);

    return (
        <div className="flex h-screen w-full flex-col">
            <style>{`
                .maplibregl-popup {
                    z-index: 40 !important;
                }
                .polines-popup .maplibregl-popup-content {
                    border-radius: 14px;
                    padding: 0;
                    border: 1px solid rgba(59, 130, 246, 0.25);
                    box-shadow: 0 18px 28px rgba(15, 23, 42, 0.22);
                    overflow: hidden;
                }
                .polines-popup .maplibregl-popup-tip {
                    border-top-color: #1d4ed8;
                }
                .polines-popup-card {
                    min-width: 220px;
                    padding: 14px 14px 12px;
                    background: linear-gradient(145deg, #f8fbff 0%, #dbeafe 42%, #bfdbfe 100%);
                    color: #0f172a;
                    font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
                }
                .polines-popup-top {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                }
                .polines-seal {
                    display: grid;
                    place-items: center;
                    width: 28px;
                    height: 28px;
                    border-radius: 9px;
                    font-size: 11px;
                    font-weight: 800;
                    color: #dbeafe;
                    background: linear-gradient(135deg, #1d4ed8, #1e3a8a);
                    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25);
                }
                .polines-popup-card .polines-badge {
                    display: inline-block;
                    margin-bottom: 4px;
                    padding: 2px 8px;
                    border-radius: 9999px;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    color: #eff6ff;
                    background: #1e40af;
                }
                .polines-popup-card h3 {
                    margin: 0;
                    font-size: 22px;
                    line-height: 1.1;
                    color: #1e3a8a;
                }
                .polines-popup-card p {
                    margin: 4px 0 0;
                    font-size: 13px;
                    font-weight: 600;
                }
                .polines-popup-card span {
                    display: inline-block;
                    margin-top: 8px;
                    font-size: 11px;
                    color: #334155;
                }
            `}</style>
            <nav className="z-20 flex h-14 items-center justify-between border-b border-white/20 bg-gradient-to-r from-slate-900/90 via-blue-900/85 to-slate-900/90 px-3 text-white backdrop-blur md:px-5">
                <div className="flex items-center gap-2.5">
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan-300 to-blue-600 text-xs font-black text-slate-950 shadow-md shadow-blue-900/30">
                        SM
                    </div>
                    <p className="text-[10px] tracking-[0.16em] text-blue-200 uppercase">
                        Semarang Smart Map
                    </p>
                    <p className="text-base leading-tight font-bold">
                        3D City Explorer
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        setSearchQuery('');
                        focusLocation(SEMARANG_CENTER, 15.5);
                    }}
                    className="rounded-md border border-white/30 bg-white/10 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-white/20"
                >
                    Reset View
                </button>
            </nav>
            <div className="relative min-h-0 flex-1">
                {useFallbackMap && (
                    <div className="absolute inset-x-3 top-3 z-40 rounded-lg border border-amber-300 bg-amber-50/95 px-3 py-2 text-xs text-amber-900 shadow">
                        WebGL bermasalah di browser. Mode fallback 2D aktif.
                    </div>
                )}
                <button
                    type="button"
                    onClick={() => setIsSidebarOpen((prev) => !prev)}
                    className="absolute top-3 left-3 z-30 rounded-md bg-blue-700 px-3 py-1.5 text-[11px] font-bold tracking-wide text-white shadow-lg transition hover:bg-blue-800"
                >
                    {isSidebarOpen ? 'Tutup Panel' : 'Buka Search'}
                </button>
                {isSidebarOpen && (
                    <aside className="absolute top-12 bottom-3 left-3 z-20 w-[min(19rem,calc(100%-1.5rem))] overflow-hidden rounded-xl border border-white/55 bg-white/88 shadow-xl backdrop-blur">
                        <div className="relative border-b border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-white">
                            <div className="pointer-events-none absolute -top-5 -right-6 h-16 w-16 rounded-full bg-cyan-300/25 blur-xl" />
                            <div className="pointer-events-none absolute -bottom-6 left-10 h-14 w-14 rounded-full bg-indigo-200/25 blur-xl" />
                            <div className="relative flex items-start justify-between">
                                <div>
                                    <p className="text-xs tracking-[0.14em] uppercase">
                                        Search Lokasi
                                    </p>
                                    <p className="text-sm font-semibold">
                                        Pilih titik penting Semarang
                                    </p>
                                </div>
                                <div className="grid h-9 w-9 place-items-center rounded-full border border-white/45 bg-white/15 text-xs font-black">
                                    PL
                                </div>
                            </div>
                            <div className="relative mt-2 flex items-center gap-2 text-[10px]">
                                <span className="rounded-full bg-white/20 px-2 py-1 font-semibold">
                                    {LOCATION_POINTS.length} Lokasi
                                </span>
                                <span className="rounded-full bg-white/20 px-2 py-1 font-semibold">
                                    Smart Guide
                                </span>
                            </div>
                        </div>
                        <div className="flex h-[calc(100%-4.25rem)] flex-col p-3">
                            <input
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                                placeholder="Cari: POLINES, Industri Candi, Taman Indonesia Kaya..."
                                className="w-full rounded-lg border border-slate-300 bg-white/95 px-3 py-2 text-sm text-slate-700 ring-blue-500 transition outline-none focus:ring-2"
                            />
                            <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-auto pr-1">
                                {filteredLocations.length === 0 ? (
                                    <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-500">
                                        Lokasi tidak ditemukan.
                                    </p>
                                ) : (
                                    filteredLocations.map((location) => {
                                        const categoryMeta = categoryStyle(
                                            location.category,
                                        );
                                        const Icon = categoryMeta.Icon;

                                        return (
                                            <button
                                                key={location.id}
                                                type="button"
                                                onClick={() => {
                                                    setActiveLocationId(
                                                        location.id,
                                                    );
                                                    focusLocation(
                                                        location.coords,
                                                    );
                                                }}
                                                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-left transition hover:border-blue-300 hover:bg-blue-50"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-start gap-2.5">
                                                        <span
                                                            className={`inline-grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br ${categoryMeta.logo}`}
                                                        >
                                                            <Icon size={15} />
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-800">
                                                                {location.name}
                                                            </p>
                                                            <p className="text-xs text-slate-600">
                                                                {
                                                                    location.subtitle
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-[10px] font-bold ${categoryMeta.chip}`}
                                                    >
                                                        {location.category}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </aside>
                )}
                <button
                    type="button"
                    onClick={() => {
                        setActiveLocationId('polines');
                        focusLocation(POLINES_COORDS);
                    }}
                    className="absolute top-3 right-3 z-20 hidden w-80 overflow-hidden rounded-2xl border border-white/60 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-left text-white shadow-2xl md:block"
                >
                    <div className="absolute -top-14 right-6 h-28 w-28 rounded-full bg-cyan-300/20 blur-2xl" />
                    <div className="absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-indigo-400/20 blur-2xl" />
                    <div className="relative p-5">
                        {(() => {
                            const ActiveIcon = categoryStyle(
                                activeLocation.category,
                            ).Icon;
                            return (
                                <>
                                    <p className="inline-block rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-cyan-100 uppercase">
                                        Signature Card
                                    </p>
                                    <div className="mt-3 flex items-start gap-3">
                                        <div
                                            className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${categoryStyle(activeLocation.category).logo}`}
                                        >
                                            <ActiveIcon size={20} />
                                        </div>
                                        <div>
                                            <p className="text-2xl font-black tracking-tight text-white">
                                                {activeLocation.name}
                                            </p>
                                            <p className="text-sm font-semibold text-slate-200">
                                                {activeLocation.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                </>
                            );
                        })()}
                        <div className="mt-3 flex items-center gap-2">
                            <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${categoryStyle(activeLocation.category).chip}`}
                            >
                                {activeLocation.category}
                            </span>
                            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-slate-200">
                                Elegance View
                            </span>
                        </div>
                        <p className="mt-3 text-xs text-slate-300">
                            Klik untuk fokus otomatis ke titik pilihan dengan
                            sudut 3D terbaik.
                        </p>
                    </div>
                </button>
                <div className="absolute top-[15rem] right-3 z-20 hidden w-72 overflow-hidden rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 shadow-xl md:block">
                    <div className="p-4">
                        <p className="inline-block rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-emerald-50 uppercase">
                            Posisi Map
                        </p>
                        <p className="mt-2 text-sm font-bold text-emerald-900">
                            Lon: {mapPosition[0].toFixed(5)} | Lat:{' '}
                            {mapPosition[1].toFixed(5)}
                        </p>
                        <p className="mt-1 text-xs text-slate-700">
                            Target aktif:{' '}
                            <span className="font-semibold">
                                {activeLocation.name}
                            </span>
                        </p>
                        <button
                            type="button"
                            onClick={() => focusLocation(activeLocation.coords)}
                            className="mt-3 w-full rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold tracking-wide text-white transition hover:bg-emerald-800"
                        >
                            Arahkan ke titik tepatnya
                        </button>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => focusLocation(activeLocation.coords)}
                    className="absolute right-3 bottom-3 z-20 rounded-lg bg-emerald-700/95 px-3 py-2 text-xs font-bold text-white shadow-lg md:hidden"
                >
                    Arahkan ke {activeLocation.name}
                </button>
                <div
                    ref={mapContainerRef}
                    className={`absolute inset-0 ${useFallbackMap ? 'pointer-events-none opacity-0' : ''}`}
                />
                {useFallbackMap && (
                    <div
                        ref={fallbackContainerRef}
                        className="absolute inset-0 z-10"
                    />
                )}
            </div>
        </div>
    );
}
