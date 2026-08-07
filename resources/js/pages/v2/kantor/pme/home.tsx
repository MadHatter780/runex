import 'maplibre-gl/dist/maplibre-gl.css';

import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ChevronLeft,
    ChevronRight,
    Database,
    History,
    MapPin,
    Maximize2,
    Minimize2,
    Radio,
    RotateCcw,
    Search,
    Table2,
    X,
} from 'lucide-react';
import maplibregl from 'maplibre-gl';
import type { PointerEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
    type MqttPayloadData,
    type MqttStatus,
    useMqttTopicData,
} from '@/hooks/use-mqtt-current';
import MainLayouts from '@/pages/v2/layouts/main-layouts';

type HomeLokasi = {
    id: number;
    slug: string | null;
    nama_lokasi: string;
    deskripsi: string | null;
    alamat: string | null;
    is_portable: boolean;
    koordinat_x: number | null;
    koordinat_y: number | null;
    topic: string | null;
    api_link: string | null;
    protocol: string | null;
    perusahaan_name: string | null;
    latest_sensor: {
        id: number;
        parameter: string;
        value: number;
        satuan: string | null;
        measured_at: string | null;
    } | null;
};

type HomeProps = {
    lokasi?: HomeLokasi[];
};

type ValidLokasi = HomeLokasi & {
    koordinat_x: number;
    koordinat_y: number;
};

type PanelPosition = {
    x: number;
    y: number;
};

const DETAIL_PANEL_INITIAL_POSITION: PanelPosition = {
    x: 16,
    y: 96,
};

const MQTT_PANEL_INITIAL_POSITION: PanelPosition = {
    x: 420,
    y: 96,
};

export default function Home({ lokasi = [] }: HomeProps) {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [lokasiPage, setLokasiPage] = useState(1);
    const [lokasiSearch, setLokasiSearch] = useState('');
    const [showLokasiTable, setShowLokasiTable] = useState(false);
    const [selectedLokasi, setSelectedLokasi] = useState<ValidLokasi | null>(
        null,
    );
    const [mqttPanelLokasi, setMqttPanelLokasi] = useState<ValidLokasi | null>(
        null,
    );
    const [detailPanelPosition, setDetailPanelPosition] = useState(
        DETAIL_PANEL_INITIAL_POSITION,
    );
    const [mqttPanelPosition, setMqttPanelPosition] = useState(
        MQTT_PANEL_INITIAL_POSITION,
    );
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const detailPanelRef = useRef<HTMLDivElement | null>(null);
    const mqttPanelRef = useRef<HTMLElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const markerRefs = useRef<maplibregl.Marker[]>([]);
    const popupRef = useRef<maplibregl.Popup | null>(null);
    const detailDragRef = useRef<{
        pointerId: number;
        startX: number;
        startY: number;
        originX: number;
        originY: number;
    } | null>(null);
    const mqttDragRef = useRef<{
        pointerId: number;
        startX: number;
        startY: number;
        originX: number;
        originY: number;
    } | null>(null);
    const mqttTopic = mqttPanelLokasi?.topic?.trim() ?? '';
    const {
        payloadData: mqttPayloadData,
        rawPayload: mqttRawPayload,
        lastUpdatedAt: mqttLastUpdatedAt,
        mqttStatus,
        mqttError,
        topic: activeMqttTopic,
    } = useMqttTopicData({
        enabled: Boolean(mqttPanelLokasi && mqttTopic),
        logLabel: mqttPanelLokasi
            ? `Home lokasi ${mqttPanelLokasi.id}`
            : 'Home lokasi',
        minUpdateIntervalMs: 500,
        topic: mqttTopic || undefined,
    });
    const mqttPayloadEntries = useMemo(
        () => formatMqttPayloadEntries(mqttPayloadData),
        [mqttPayloadData],
    );

    const validLokasi = useMemo<ValidLokasi[]>(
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
                    (item): item is ValidLokasi =>
                        !item.is_portable &&
                        Number.isFinite(item.koordinat_x) &&
                        Number.isFinite(item.koordinat_y),
                ),
        [lokasi],
    );

    const center = useMemo<[number, number]>(() => {
        if (!validLokasi.length) {
            return [110.4203, -6.9667];
        }

        const total = validLokasi.reduce(
            (position, item) => ({
                lng: position.lng + item.koordinat_x,
                lat: position.lat + item.koordinat_y,
            }),
            { lng: 0, lat: 0 },
        );

        return [total.lng / validLokasi.length, total.lat / validLokasi.length];
    }, [validLokasi]);

    const filteredLokasi = useMemo(() => {
        const query = lokasiSearch.trim().toLowerCase();

        if (!query) {
            return validLokasi;
        }

        return validLokasi.filter((item) =>
            [
                item.nama_lokasi,
                item.perusahaan_name,
                item.alamat,
                item.topic,
                item.protocol,
                item.slug,
                item.latest_sensor?.parameter,
                item.latest_sensor?.satuan,
                item.latest_sensor?.value.toString(),
                item.latest_sensor?.measured_at,
                formatCoordinate(item.koordinat_x),
                formatCoordinate(item.koordinat_y),
            ]
                .filter(Boolean)
                .some((value) => value?.toLowerCase().includes(query)),
        );
    }, [lokasiSearch, validLokasi]);

    const lokasiPageSize = 5;
    const lokasiTotalPages = Math.max(
        1,
        Math.ceil(filteredLokasi.length / lokasiPageSize),
    );
    const paginatedLokasi = useMemo(
        () =>
            filteredLokasi.slice(
                (lokasiPage - 1) * lokasiPageSize,
                lokasiPage * lokasiPageSize,
            ),
        [filteredLokasi, lokasiPage],
    );

    useEffect(() => {
        if (lokasiPage > lokasiTotalPages) {
            setLokasiPage(lokasiTotalPages);
        }
    }, [lokasiPage, lokasiTotalPages]);

    useEffect(() => {
        setLokasiPage(1);
    }, [lokasiSearch]);

    useEffect(() => {
        const syncFullscreenState = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };

        document.addEventListener('fullscreenchange', syncFullscreenState);

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                syncFullscreenState,
            );
        };
    }, []);

    const handleToggleFullscreen = useCallback(() => {
        if (typeof document === 'undefined') {
            return;
        }

        if (isFullscreen) {
            setIsFullscreen(false);

            if (document.fullscreenElement) {
                void document.exitFullscreen();
            }

            return;
        }

        setIsFullscreen(true);
        const fullscreenRequest =
            document.documentElement.requestFullscreen?.();

        void fullscreenRequest?.catch(() => {
            setIsFullscreen(true);
        });
    }, [isFullscreen]);

    const handleFocusLokasi = useCallback((item: ValidLokasi) => {
        if (!mapRef.current) {
            return;
        }

        setSelectedLokasi(item);
        popupRef.current?.remove();
        mapRef.current.flyTo({
            center: [item.koordinat_x, item.koordinat_y],
            zoom: 14,
            essential: true,
        });
    }, []);

    const handleResetMap = useCallback(() => {
        if (!mapRef.current) {
            return;
        }

        popupRef.current?.remove();
        setSelectedLokasi(null);

        if (!validLokasi.length) {
            mapRef.current.flyTo({
                center,
                zoom: 5.2,
                essential: true,
            });

            return;
        }

        const bounds = new maplibregl.LngLatBounds();

        validLokasi.forEach((item) => {
            bounds.extend([item.koordinat_x, item.koordinat_y]);
        });

        if (!bounds.isEmpty()) {
            mapRef.current.fitBounds(bounds, {
                padding: 72,
                maxZoom: 13.5,
                duration: 500,
            });
        }
    }, [center, validLokasi]);

    const clampDetailPanelPosition = useCallback(
        (position: PanelPosition): PanelPosition => {
            const containerRect =
                mapContainerRef.current?.getBoundingClientRect();
            const panelRect = detailPanelRef.current?.getBoundingClientRect();
            const margin = 12;

            if (!containerRect || !panelRect) {
                return {
                    x: Math.max(margin, position.x),
                    y: Math.max(margin, position.y),
                };
            }

            const maxX = Math.max(
                margin,
                containerRect.width - panelRect.width - margin,
            );
            const maxY = Math.max(
                margin,
                containerRect.height - panelRect.height - margin,
            );

            return {
                x: Math.min(Math.max(position.x, margin), maxX),
                y: Math.min(Math.max(position.y, margin), maxY),
            };
        },
        [],
    );

    const getMqttPanelInitialPosition = useCallback((): PanelPosition => {
        const containerRect = mapContainerRef.current?.getBoundingClientRect();
        const panelWidth =
            mqttPanelRef.current?.getBoundingClientRect().width ?? 360;
        const margin = 16;

        if (!containerRect) {
            return MQTT_PANEL_INITIAL_POSITION;
        }

        return {
            x: Math.max(margin, containerRect.width - panelWidth - margin),
            y: 96,
        };
    }, []);

    const clampMqttPanelPosition = useCallback(
        (position: PanelPosition): PanelPosition => {
            const containerRect =
                mapContainerRef.current?.getBoundingClientRect();
            const panelRect = mqttPanelRef.current?.getBoundingClientRect();
            const margin = 12;

            if (!containerRect || !panelRect) {
                return {
                    x: Math.max(margin, position.x),
                    y: Math.max(margin, position.y),
                };
            }

            const maxX = Math.max(
                margin,
                containerRect.width - panelRect.width - margin,
            );
            const maxY = Math.max(
                margin,
                containerRect.height - panelRect.height - margin,
            );

            return {
                x: Math.min(Math.max(position.x, margin), maxX),
                y: Math.min(Math.max(position.y, margin), maxY),
            };
        },
        [],
    );

    const handleDetailPanelPointerDown = useCallback(
        (event: PointerEvent<HTMLDivElement>) => {
            if (event.button !== 0 || !detailPanelRef.current) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            detailPanelRef.current.setPointerCapture(event.pointerId);
            detailDragRef.current = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                originX: detailPanelPosition.x,
                originY: detailPanelPosition.y,
            };
        },
        [detailPanelPosition],
    );

    const handleDetailPanelPointerMove = useCallback(
        (event: PointerEvent<HTMLDivElement>) => {
            const drag = detailDragRef.current;

            if (!drag || drag.pointerId !== event.pointerId) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            setDetailPanelPosition(
                clampDetailPanelPosition({
                    x: drag.originX + event.clientX - drag.startX,
                    y: drag.originY + event.clientY - drag.startY,
                }),
            );
        },
        [clampDetailPanelPosition],
    );

    const handleDetailPanelPointerEnd = useCallback(
        (event: PointerEvent<HTMLDivElement>) => {
            const drag = detailDragRef.current;

            if (!drag || drag.pointerId !== event.pointerId) {
                return;
            }

            if (detailPanelRef.current?.hasPointerCapture(event.pointerId)) {
                detailPanelRef.current.releasePointerCapture(event.pointerId);
            }

            detailDragRef.current = null;
        },
        [],
    );

    const handleMqttPanelPointerDown = useCallback(
        (event: PointerEvent<HTMLDivElement>) => {
            if (event.button !== 0 || !mqttPanelRef.current) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            mqttPanelRef.current.setPointerCapture(event.pointerId);
            mqttDragRef.current = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                originX: mqttPanelPosition.x,
                originY: mqttPanelPosition.y,
            };
        },
        [mqttPanelPosition],
    );

    const handleMqttPanelPointerMove = useCallback(
        (event: PointerEvent<HTMLElement>) => {
            const drag = mqttDragRef.current;

            if (!drag || drag.pointerId !== event.pointerId) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            setMqttPanelPosition(
                clampMqttPanelPosition({
                    x: drag.originX + event.clientX - drag.startX,
                    y: drag.originY + event.clientY - drag.startY,
                }),
            );
        },
        [clampMqttPanelPosition],
    );

    const handleMqttPanelPointerEnd = useCallback(
        (event: PointerEvent<HTMLElement>) => {
            const drag = mqttDragRef.current;

            if (!drag || drag.pointerId !== event.pointerId) {
                return;
            }

            if (mqttPanelRef.current?.hasPointerCapture(event.pointerId)) {
                mqttPanelRef.current.releasePointerCapture(event.pointerId);
            }

            mqttDragRef.current = null;
        },
        [],
    );

    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) {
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
            zoom: validLokasi.length ? 11.2 : 5.2,
        });

        map.addControl(new maplibregl.NavigationControl(), 'top-right');

        popupRef.current = new maplibregl.Popup({
            closeButton: false,
            offset: 26,
            className: 'home-map-popup',
        });
        mapRef.current = map;

        const syncMarkerScale = () => {
            updateMarkerScale(map, markerRefs.current);
        };

        map.on('zoom', syncMarkerScale);
        map.on('zoomend', syncMarkerScale);

        const resizeObserver = new ResizeObserver(() => {
            map.resize();
        });

        resizeObserver.observe(mapContainerRef.current);

        return () => {
            resizeObserver.disconnect();
            map.off('zoom', syncMarkerScale);
            map.off('zoomend', syncMarkerScale);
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

        const map = mapRef.current;
        const markerScale = getMarkerScale(map.getZoom()).toString();
        const markerLabelOpacity = getMarkerLabelOpacity(
            map.getZoom(),
        ).toString();

        validLokasi.forEach((item) => {
            const markerElement = document.createElement('button');

            markerElement.type = 'button';
            markerElement.className = 'home-map-marker';
            markerElement.style.setProperty('--marker-scale', markerScale);
            markerElement.style.setProperty(
                '--marker-label-opacity',
                markerLabelOpacity,
            );
            markerElement.innerHTML = `
                <span class="home-map-marker__halo"></span>
                <span class="home-map-marker__core"></span>
                <span class="home-map-marker__label">${escapeHtml(item.nama_lokasi)}</span>
            `;

            markerElement.addEventListener('click', () => {
                if (!popupRef.current || !mapRef.current) {
                    return;
                }

                setSelectedLokasi(item);
                const popupContent = document.createElement('div');
                popupContent.className = 'home-map-popup-card';
                popupContent.innerHTML = `
                    <div class="home-map-popup-card__eyebrow">Lokasi Monitoring</div>
                    <h3>${escapeHtml(item.nama_lokasi)}</h3>
                    <p>${escapeHtml(item.perusahaan_name ?? 'Tanpa perusahaan')}</p>
                    <div class="home-map-popup-card__meta">
                        <span>${escapeHtml((item.protocol ?? 'mqtt').toUpperCase())}</span>
                        <span>${escapeHtml(item.topic ?? 'Topic belum diisi')}</span>
                    </div>
                `;

                popupRef.current
                    .setLngLat([item.koordinat_x, item.koordinat_y])
                    .setDOMContent(popupContent)
                    .addTo(mapRef.current);

                mapRef.current.flyTo({
                    center: [item.koordinat_x, item.koordinat_y],
                    zoom: 14,
                    essential: true,
                });
            });

            const marker = new maplibregl.Marker({
                element: markerElement,
                anchor: 'center',
            })
                .setLngLat([item.koordinat_x, item.koordinat_y])
                .addTo(mapRef.current as maplibregl.Map);

            markerRefs.current.push(marker);
        });

        updateMarkerScale(mapRef.current, markerRefs.current);

        const bounds = new maplibregl.LngLatBounds();

        validLokasi.forEach((item) => {
            bounds.extend([item.koordinat_x, item.koordinat_y]);
        });

        if (!bounds.isEmpty()) {
            mapRef.current.fitBounds(bounds, {
                padding: 72,
                maxZoom: 13.5,
                duration: 500,
            });
        }
    }, [validLokasi]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            mapRef.current?.resize();
        }, 80);

        return () => window.clearTimeout(timer);
    }, [isFullscreen]);

    useEffect(() => {
        if (!selectedLokasi) {
            setMqttPanelLokasi(null);

            return;
        }

        setDetailPanelPosition((position) =>
            clampDetailPanelPosition(position),
        );
    }, [clampDetailPanelPosition, isFullscreen, selectedLokasi]);

    useEffect(() => {
        if (!mqttPanelLokasi) {
            return;
        }

        setMqttPanelPosition((position) => clampMqttPanelPosition(position));
    }, [clampMqttPanelPosition, isFullscreen, mqttPanelLokasi]);

    return (
        <MainLayouts
            title="Map Monitoring"
            headerName="Map Monitoring"
            fullscreen={isFullscreen}
            optional="relative z-0 overflow-hidden"
        >
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title="Map Monitoring" />

                        <style>{`
                            .home-map-popup .maplibregl-popup-content {
                                overflow: hidden;
                                padding: 0;
                                border: 1px solid ${isDarkMode ? '#2a2a2a' : '#dbe3ee'};
                                border-radius: 16px;
                                background: ${isDarkMode ? '#111111' : '#ffffff'};
                                box-shadow: 0 18px 40px ${isDarkMode ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.18)'};
                            }

                            .home-map-popup .maplibregl-popup-tip {
                                border-top-color: ${isDarkMode ? '#111111' : '#ffffff'};
                            }

                            .home-map-popup-card {
                                min-width: 240px;
                                padding: 14px;
                                color: ${isDarkMode ? '#f4f5f8' : '#0f172a'};
                                font-family: ui-sans-serif, system-ui, sans-serif;
                            }

                            .home-map-popup-card__eyebrow {
                                margin-bottom: 7px;
                                color: #0891b2;
                                font-size: 10px;
                                font-weight: 800;
                                letter-spacing: .12em;
                                text-transform: uppercase;
                            }

                            .home-map-popup-card h3 {
                                margin: 0;
                                font-size: 17px;
                                line-height: 1.2;
                                font-weight: 800;
                            }

                            .home-map-popup-card p {
                                margin: 5px 0 0;
                                color: ${isDarkMode ? '#a6adbb' : '#475569'};
                                font-size: 12px;
                                font-weight: 600;
                            }

                            .home-map-popup-card__meta {
                                display: grid;
                                gap: 5px;
                                margin-top: 12px;
                            }

                            .home-map-popup-card__meta span {
                                overflow: hidden;
                                border-radius: 999px;
                                border: 1px solid ${isDarkMode ? '#2a2a2a' : '#dbe3ee'};
                                padding: 5px 9px;
                                color: ${isDarkMode ? '#d8dce3' : '#334155'};
                                font-size: 11px;
                                text-overflow: ellipsis;
                                white-space: nowrap;
                            }

                            .home-map-marker {
                                --marker-label-opacity: 1;
                                --marker-scale: 1;
                                position: relative;
                                width: 0;
                                height: 0;
                                border: 0;
                                background: transparent;
                                cursor: pointer;
                                transform: scale(var(--marker-scale));
                                transform-origin: center;
                                transition: transform 140ms ease-out;
                            }

                            .home-map-marker__core {
                                position: absolute;
                                top: 0;
                                left: 0;
                                z-index: 2;
                                width: 18px;
                                height: 18px;
                                border: 3px solid #ffffff;
                                border-radius: 999px;
                                background: linear-gradient(135deg, #06b6d4, #2563eb);
                                box-shadow: 0 12px 24px rgba(37, 99, 235, 0.34);
                                transform: translate(-50%, -50%);
                            }

                            .home-map-marker__halo {
                                position: absolute;
                                top: 0;
                                left: 0;
                                width: 38px;
                                height: 38px;
                                border-radius: 999px;
                                background: rgba(6, 182, 212, 0.18);
                                transform: translate(-50%, -50%);
                                animation: home-map-pulse 1.9s ease-out infinite;
                            }

                            .home-map-marker__label {
                                position: absolute;
                                top: -18px;
                                left: 0;
                                max-width: 150px;
                                overflow: hidden;
                                border: 1px solid rgba(148, 163, 184, 0.25);
                                border-radius: 10px;
                                background: rgba(15, 23, 42, 0.94);
                                color: #ffffff;
                                padding: 5px 9px;
                                font-size: 11px;
                                font-weight: 700;
                                opacity: var(--marker-label-opacity);
                                text-overflow: ellipsis;
                                white-space: nowrap;
                                box-shadow: 0 12px 24px rgba(2, 6, 23, 0.32);
                                pointer-events: none;
                                transform: translate(-50%, -100%);
                                transition: opacity 140ms ease-out;
                            }

                            @keyframes home-map-pulse {
                                0% {
                                    opacity: 0.72;
                                    transform: translate(-50%, -50%) scale(0.8);
                                }

                                100% {
                                    opacity: 0;
                                    transform: translate(-50%, -50%) scale(1.85);
                                }
                            }
                        `}</style>

                        <div
                            className={`relative h-full min-h-0 overflow-hidden p-0 ${
                                isDarkMode
                                    ? 'bg-[#090909] text-[#f4f5f8]'
                                    : 'bg-slate-100 text-slate-900'
                            }`}
                        >
                            {showLokasiTable ? (
                                <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-[9998]">
                                    <div
                                        className={`pointer-events-auto overflow-hidden rounded-2xl border shadow-[0_20px_55px_rgba(15,23,42,0.18)] backdrop-blur-xl ${
                                            isDarkMode
                                                ? 'border-slate-800/90 bg-slate-950/92 text-slate-100'
                                                : 'border-white/80 bg-white/94 text-slate-900'
                                        }`}
                                    >
                                        <div
                                            className={`flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                                                isDarkMode
                                                    ? 'border-slate-800'
                                                    : 'border-slate-200/80'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 text-white shadow-[0_10px_24px_rgba(8,145,178,0.28)]">
                                                    <MapPin className="h-4 w-4" />
                                                </span>
                                                <div>
                                                    <p className="text-sm font-semibold">
                                                        Tabel Titik Map
                                                    </p>
                                                    <p
                                                        className={`text-xs ${
                                                            isDarkMode
                                                                ? 'text-slate-400'
                                                                : 'text-slate-500'
                                                        }`}
                                                    >
                                                        {filteredLokasi.length}{' '}
                                                        dari{' '}
                                                        {validLokasi.length}{' '}
                                                        titik koordinat
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                <label
                                                    className={`relative block w-full sm:w-72 ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                                    <input
                                                        type="search"
                                                        value={lokasiSearch}
                                                        onChange={(event) =>
                                                            setLokasiSearch(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        placeholder="Cari lokasi, perusahaan, topic..."
                                                        className={`h-9 w-full rounded-xl border py-2 pr-3 pl-9 text-xs font-medium transition outline-none ${
                                                            isDarkMode
                                                                ? 'border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/15'
                                                                : 'border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100'
                                                        }`}
                                                    />
                                                </label>
                                                <div className="flex items-center gap-2 text-xs">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setLokasiPage(
                                                                (page) =>
                                                                    Math.max(
                                                                        1,
                                                                        page -
                                                                            1,
                                                                    ),
                                                            )
                                                        }
                                                        disabled={
                                                            lokasiPage === 1
                                                        }
                                                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                                            isDarkMode
                                                                ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50 hover:bg-slate-800'
                                                                : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'
                                                        }`}
                                                        aria-label="Halaman sebelumnya"
                                                    >
                                                        <ChevronLeft className="h-4 w-4" />
                                                    </button>
                                                    <span
                                                        className={`min-w-20 rounded-lg px-3 py-2 text-center font-semibold ${
                                                            isDarkMode
                                                                ? 'bg-slate-900 text-slate-200'
                                                                : 'bg-slate-100 text-slate-700'
                                                        }`}
                                                    >
                                                        {lokasiPage} /{' '}
                                                        {lokasiTotalPages}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setLokasiPage(
                                                                (page) =>
                                                                    Math.min(
                                                                        lokasiTotalPages,
                                                                        page +
                                                                            1,
                                                                    ),
                                                            )
                                                        }
                                                        disabled={
                                                            lokasiPage ===
                                                            lokasiTotalPages
                                                        }
                                                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                                            isDarkMode
                                                                ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50 hover:bg-slate-800'
                                                                : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'
                                                        }`}
                                                        aria-label="Halaman berikutnya"
                                                    >
                                                        <ChevronRight className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="max-h-60 overflow-auto">
                                            <table className="w-full table-fixed text-left text-xs">
                                                <thead
                                                    className={`sticky top-0 z-10 ${
                                                        isDarkMode
                                                            ? 'bg-slate-950/96 text-slate-400'
                                                            : 'bg-slate-50/96 text-slate-500'
                                                    }`}
                                                >
                                                    <tr>
                                                        <th className="w-[28%] px-4 py-2 font-semibold">
                                                            Lokasi
                                                        </th>
                                                        <th className="hidden w-[18%] px-4 py-2 font-semibold md:table-cell">
                                                            Perusahaan
                                                        </th>
                                                        <th className="w-[22%] px-4 py-2 font-semibold">
                                                            Koordinat
                                                        </th>
                                                        <th className="hidden w-[22%] px-4 py-2 font-semibold lg:table-cell">
                                                            Topic
                                                        </th>
                                                        <th className="w-[10%] px-4 py-2 text-right font-semibold">
                                                            Protocol
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody
                                                    className={
                                                        isDarkMode
                                                            ? 'divide-y divide-slate-800'
                                                            : 'divide-y divide-slate-200'
                                                    }
                                                >
                                                    {paginatedLokasi.length ? (
                                                        paginatedLokasi.map(
                                                            (item) => (
                                                                <tr
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    onClick={() =>
                                                                        handleFocusLokasi(
                                                                            item,
                                                                        )
                                                                    }
                                                                    className={`cursor-pointer transition ${
                                                                        isDarkMode
                                                                            ? 'hover:bg-cyan-400/10'
                                                                            : 'hover:bg-cyan-50/80'
                                                                    }`}
                                                                >
                                                                    <td className="px-4 py-3">
                                                                        <div className="truncate font-semibold">
                                                                            {
                                                                                item.nama_lokasi
                                                                            }
                                                                        </div>
                                                                        <div
                                                                            className={`mt-1 truncate md:hidden ${
                                                                                isDarkMode
                                                                                    ? 'text-slate-400'
                                                                                    : 'text-slate-500'
                                                                            }`}
                                                                        >
                                                                            {item.perusahaan_name ??
                                                                                'Tanpa perusahaan'}
                                                                        </div>
                                                                    </td>
                                                                    <td
                                                                        className={`hidden px-4 py-3 md:table-cell ${
                                                                            isDarkMode
                                                                                ? 'text-slate-300'
                                                                                : 'text-slate-600'
                                                                        }`}
                                                                    >
                                                                        <div className="truncate">
                                                                            {item.perusahaan_name ??
                                                                                'Tanpa perusahaan'}
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-4 py-3 font-mono text-[11px]">
                                                                        <div>
                                                                            {formatCoordinate(
                                                                                item.koordinat_y,
                                                                            )}
                                                                        </div>
                                                                        <div
                                                                            className={
                                                                                isDarkMode
                                                                                    ? 'text-cyan-300'
                                                                                    : 'text-cyan-700'
                                                                            }
                                                                        >
                                                                            {formatCoordinate(
                                                                                item.koordinat_x,
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                    <td
                                                                        className={`hidden px-4 py-3 lg:table-cell ${
                                                                            isDarkMode
                                                                                ? 'text-slate-400'
                                                                                : 'text-slate-500'
                                                                        }`}
                                                                    >
                                                                        <div className="truncate">
                                                                            {item.topic ??
                                                                                'Topic belum diisi'}
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-4 py-3 text-right">
                                                                        <span
                                                                            className={`inline-flex rounded-full px-2 py-1 text-[10px] font-bold tracking-wide uppercase ${
                                                                                isDarkMode
                                                                                    ? 'bg-cyan-400/10 text-cyan-200'
                                                                                    : 'bg-cyan-50 text-cyan-700'
                                                                            }`}
                                                                        >
                                                                            {item.protocol ??
                                                                                'mqtt'}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )
                                                    ) : (
                                                        <tr>
                                                            <td
                                                                colSpan={5}
                                                                className={`px-4 py-6 text-center ${
                                                                    isDarkMode
                                                                        ? 'text-slate-400'
                                                                        : 'text-slate-500'
                                                                }`}
                                                            >
                                                                {lokasiSearch.trim()
                                                                    ? 'Tidak ada titik map yang cocok dengan pencarian.'
                                                                    : 'Belum ada titik map yang valid.'}
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            ) : null}
                            <div className="fixed top-1/2 right-5 z-[9999] flex -translate-y-1/2 flex-col items-end gap-3">
                                <button
                                    type="button"
                                    onClick={handleToggleFullscreen}
                                    className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                                    aria-label={
                                        isFullscreen
                                            ? 'Keluar dari fullscreen map'
                                            : 'Buka fullscreen map'
                                    }
                                >
                                    <span className="pointer-events-none absolute top-1/2 right-full mr-2 flex min-w-max translate-x-2 -translate-y-1/2 flex-col items-start rounded-xl border border-white/80 bg-white/96 px-3 py-2 text-left leading-none text-slate-900 opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.18)] ring-1 ring-cyan-500/10 backdrop-blur-xl transition duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                                        <span className="text-sm font-semibold">
                                            {isFullscreen
                                                ? 'Exit Fullscreen'
                                                : 'Fullscreen'}
                                        </span>
                                        <span className="mt-1 text-[10px] font-medium tracking-wide text-cyan-700">
                                            Map view
                                        </span>
                                    </span>
                                    <span
                                        className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-[0_10px_24px_rgba(8,145,178,0.32)] ring-2 transition duration-200 group-hover:shadow-[0_12px_28px_rgba(6,182,212,0.38)] ${
                                            isDarkMode
                                                ? 'from-cyan-300 to-blue-500 ring-cyan-300/25 group-hover:from-cyan-200 group-hover:to-cyan-500 group-hover:ring-cyan-200/45'
                                                : 'from-cyan-400 to-sky-600 ring-cyan-700/18 group-hover:from-cyan-300 group-hover:to-cyan-500 group-hover:ring-cyan-500/30'
                                        }`}
                                    >
                                        {isFullscreen ? (
                                            <Minimize2 size={16} />
                                        ) : (
                                            <Maximize2 size={16} />
                                        )}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleResetMap}
                                    className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                                    aria-label="Reset tampilan map"
                                >
                                    <span className="pointer-events-none absolute top-1/2 right-full mr-2 flex min-w-max translate-x-2 -translate-y-1/2 flex-col items-start rounded-xl border border-white/80 bg-white/96 px-3 py-2 text-left leading-none text-slate-900 opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.18)] ring-1 ring-cyan-500/10 backdrop-blur-xl transition duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                                        <span className="text-sm font-semibold">
                                            Reset Map
                                        </span>
                                        <span className="mt-1 text-[10px] font-medium tracking-wide text-cyan-700">
                                            Semua titik
                                        </span>
                                    </span>
                                    <span
                                        className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-[0_10px_24px_rgba(8,145,178,0.28)] ring-2 transition duration-200 group-hover:rotate-[-35deg] group-hover:shadow-[0_12px_28px_rgba(6,182,212,0.34)] ${
                                            isDarkMode
                                                ? 'from-emerald-300 to-cyan-500 ring-emerald-300/25 group-hover:ring-cyan-200/45'
                                                : 'from-emerald-400 to-cyan-600 ring-cyan-700/18 group-hover:ring-cyan-500/30'
                                        }`}
                                    >
                                        <RotateCcw size={16} />
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowLokasiTable((show) => !show)
                                    }
                                    className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                                    aria-pressed={showLokasiTable}
                                    aria-label={
                                        showLokasiTable
                                            ? 'Sembunyikan tabel titik map'
                                            : 'Tampilkan tabel titik map'
                                    }
                                >
                                    <span className="pointer-events-none absolute top-1/2 right-full mr-2 flex min-w-max translate-x-2 -translate-y-1/2 flex-col items-start rounded-xl border border-white/80 bg-white/96 px-3 py-2 text-left leading-none text-slate-900 opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.18)] ring-1 ring-cyan-500/10 backdrop-blur-xl transition duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                                        <span className="text-sm font-semibold">
                                            {showLokasiTable
                                                ? 'Hide Table'
                                                : 'Show Table'}
                                        </span>
                                        <span className="mt-1 text-[10px] font-medium tracking-wide text-cyan-700">
                                            Titik map
                                        </span>
                                    </span>
                                    <span
                                        className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-[0_10px_24px_rgba(8,145,178,0.28)] ring-2 transition duration-200 group-hover:shadow-[0_12px_28px_rgba(6,182,212,0.34)] ${
                                            showLokasiTable
                                                ? 'from-sky-500 to-blue-600'
                                                : 'from-slate-500 to-slate-700'
                                        } ${
                                            isDarkMode
                                                ? 'ring-cyan-300/25 group-hover:ring-cyan-200/45'
                                                : 'ring-cyan-700/18 group-hover:ring-cyan-500/30'
                                        }`}
                                    >
                                        <Table2 size={16} />
                                    </span>
                                </button>
                            </div>
                            <section
                                className={`relative h-full min-h-0 overflow-hidden ${isDarkMode ? 'bg-[#111111]' : 'bg-white'}`}
                            >
                                <div
                                    ref={mapContainerRef}
                                    className="h-full w-full"
                                />

                                <div
                                    className={`pointer-events-none absolute top-4 left-4 rounded-xl border px-4 py-3 shadow-sm backdrop-blur ${
                                        isDarkMode
                                            ? 'border-[#2a2a2a] bg-[#111111]/92'
                                            : 'border-slate-200 bg-white/92'
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500 text-white">
                                            <MapPin className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold">
                                                Map Monitoring
                                            </p>
                                            <p
                                                className={`text-xs ${
                                                    isDarkMode
                                                        ? 'text-[#a6adbb]'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                {validLokasi.length} titik
                                                lokasi aktif
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {selectedLokasi ? (
                                    <div
                                        ref={detailPanelRef}
                                        onPointerMove={
                                            handleDetailPanelPointerMove
                                        }
                                        onPointerUp={
                                            handleDetailPanelPointerEnd
                                        }
                                        onPointerCancel={
                                            handleDetailPanelPointerEnd
                                        }
                                        style={{
                                            left: detailPanelPosition.x,
                                            top: detailPanelPosition.y,
                                        }}
                                        className={`absolute z-20 max-h-[calc(100%-1.5rem)] w-[min(380px,calc(100%-2rem))] overflow-hidden rounded-2xl border shadow-[0_20px_55px_rgba(15,23,42,0.2)] backdrop-blur-xl ${
                                            isDarkMode
                                                ? 'border-slate-800/90 bg-slate-950/92 text-slate-100'
                                                : 'border-white/80 bg-white/95 text-slate-900'
                                        }`}
                                    >
                                        <div
                                            onPointerDown={
                                                handleDetailPanelPointerDown
                                            }
                                            className={`flex items-start justify-between gap-3 border-b px-4 py-3 ${
                                                isDarkMode
                                                    ? 'cursor-grab touch-none border-slate-800 select-none active:cursor-grabbing'
                                                    : 'cursor-grab touch-none border-slate-200/80 select-none active:cursor-grabbing'
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <p
                                                    className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
                                                        isDarkMode
                                                            ? 'text-cyan-300'
                                                            : 'text-cyan-700'
                                                    }`}
                                                >
                                                    Detail Titik
                                                </p>
                                                <h3 className="mt-1 truncate text-base font-semibold">
                                                    {selectedLokasi.nama_lokasi}
                                                </h3>
                                                <p
                                                    className={`mt-1 truncate text-xs ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    {selectedLokasi.perusahaan_name ??
                                                        'Tanpa perusahaan'}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onPointerDown={(event) =>
                                                    event.stopPropagation()
                                                }
                                                onClick={() =>
                                                    setSelectedLokasi(null)
                                                }
                                                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                                                    isDarkMode
                                                        ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50 hover:bg-slate-800'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:bg-cyan-50'
                                                }`}
                                                aria-label="Tutup detail lokasi"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="grid max-h-[calc(100vh-15rem)] gap-3 overflow-y-auto px-4 py-4 text-xs">
                                            <div className="grid grid-cols-3 gap-2">
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        ID
                                                    </p>
                                                    <p className="mt-1 font-mono text-[11px]">
                                                        #{selectedLokasi.id}
                                                    </p>
                                                </div>
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        Status
                                                    </p>
                                                    <p
                                                        className={`mt-1 font-semibold ${
                                                            selectedLokasi.is_portable
                                                                ? 'text-amber-500'
                                                                : isDarkMode
                                                                  ? 'text-emerald-300'
                                                                  : 'text-emerald-600'
                                                        }`}
                                                    >
                                                        {selectedLokasi.is_portable
                                                            ? 'Portable'
                                                            : 'Fixed'}
                                                    </p>
                                                </div>
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        Protocol
                                                    </p>
                                                    <p
                                                        className={`mt-1 font-semibold uppercase ${
                                                            isDarkMode
                                                                ? 'text-cyan-200'
                                                                : 'text-cyan-700'
                                                        }`}
                                                    >
                                                        {selectedLokasi.protocol ??
                                                            'mqtt'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div
                                                className={`rounded-xl border p-3 ${
                                                    selectedLokasi.latest_sensor
                                                        ? isDarkMode
                                                            ? 'border-emerald-400/25 bg-emerald-400/10'
                                                            : 'border-emerald-200 bg-emerald-50/90'
                                                        : isDarkMode
                                                          ? 'border-amber-400/25 bg-amber-400/10'
                                                          : 'border-amber-200 bg-amber-50/90'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <p
                                                            className={`text-[10px] font-bold tracking-wide uppercase ${
                                                                selectedLokasi.latest_sensor
                                                                    ? isDarkMode
                                                                        ? 'text-emerald-200'
                                                                        : 'text-emerald-700'
                                                                    : isDarkMode
                                                                      ? 'text-amber-200'
                                                                      : 'text-amber-700'
                                                            }`}
                                                        >
                                                            Last Data Sensor
                                                        </p>
                                                        <p className="mt-1 text-sm font-semibold">
                                                            {selectedLokasi.latest_sensor
                                                                ? `${selectedLokasi.latest_sensor.parameter}: ${formatSensorValue(selectedLokasi.latest_sensor.value)}${selectedLokasi.latest_sensor.satuan ? ` ${selectedLokasi.latest_sensor.satuan}` : ''}`
                                                                : 'Belum ada data masuk'}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                                                            selectedLokasi.latest_sensor
                                                                ? isDarkMode
                                                                    ? 'bg-emerald-300/15 text-emerald-200'
                                                                    : 'bg-emerald-100 text-emerald-700'
                                                                : isDarkMode
                                                                  ? 'bg-amber-300/15 text-amber-200'
                                                                  : 'bg-amber-100 text-amber-700'
                                                        }`}
                                                    >
                                                        {selectedLokasi.latest_sensor
                                                            ? 'Ada Data'
                                                            : 'Kosong'}
                                                    </span>
                                                </div>
                                                <p
                                                    className={`mt-2 text-[11px] ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-600'
                                                    }`}
                                                >
                                                    {selectedLokasi.latest_sensor
                                                        ? `Waktu terakhir: ${selectedLokasi.latest_sensor.measured_at ?? 'Tidak tercatat'}`
                                                        : 'Database belum memiliki record value_sensor untuk lokasi ini.'}
                                                </p>
                                            </div>

                                            <div
                                                className={`rounded-xl border p-3 ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/90'
                                                }`}
                                            >
                                                <p
                                                    className={`text-[10px] font-bold tracking-wide uppercase ${
                                                        isDarkMode
                                                            ? 'text-slate-500'
                                                            : 'text-slate-400'
                                                    }`}
                                                >
                                                    Deskripsi
                                                </p>
                                                <p className="mt-1 leading-relaxed">
                                                    {selectedLokasi.deskripsi ??
                                                        'Deskripsi belum diisi'}
                                                </p>
                                            </div>

                                            <div
                                                className={`rounded-xl border p-3 ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/90'
                                                }`}
                                            >
                                                <p
                                                    className={`text-[10px] font-bold tracking-wide uppercase ${
                                                        isDarkMode
                                                            ? 'text-slate-500'
                                                            : 'text-slate-400'
                                                    }`}
                                                >
                                                    Alamat
                                                </p>
                                                <p className="mt-1 leading-relaxed">
                                                    {selectedLokasi.alamat ??
                                                        'Alamat belum diisi'}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        Latitude
                                                    </p>
                                                    <p className="mt-1 font-mono text-[11px]">
                                                        {formatCoordinate(
                                                            selectedLokasi.koordinat_y,
                                                        )}
                                                    </p>
                                                </div>
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        Longitude
                                                    </p>
                                                    <p className="mt-1 font-mono text-[11px]">
                                                        {formatCoordinate(
                                                            selectedLokasi.koordinat_x,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div
                                                className={`rounded-xl border p-3 ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/90'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        Topic
                                                    </p>
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                                                            isDarkMode
                                                                ? 'bg-cyan-400/10 text-cyan-200'
                                                                : 'bg-cyan-50 text-cyan-700'
                                                        }`}
                                                    >
                                                        {selectedLokasi.protocol ??
                                                            'mqtt'}
                                                    </span>
                                                </div>
                                                <p className="mt-2 truncate font-mono text-[11px]">
                                                    {selectedLokasi.topic ??
                                                        'Topic belum diisi'}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        Slug
                                                    </p>
                                                    <p className="mt-1 truncate font-mono text-[11px]">
                                                        {selectedLokasi.slug ??
                                                            'Slug belum diisi'}
                                                    </p>
                                                </div>
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-slate-800 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/90'
                                                    }`}
                                                >
                                                    <p
                                                        className={`text-[10px] font-bold tracking-wide uppercase ${
                                                            isDarkMode
                                                                ? 'text-slate-500'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        API Link
                                                    </p>
                                                    <p className="mt-1 truncate font-mono text-[11px]">
                                                        {selectedLokasi.api_link ??
                                                            'API belum diisi'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid w-full grid-cols-2 gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleFocusLokasi(
                                                            selectedLokasi,
                                                        )
                                                    }
                                                    className={`inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                                        isDarkMode
                                                            ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                                                            : 'bg-cyan-600 text-white hover:bg-cyan-500'
                                                    }`}
                                                >
                                                    <MapPin className="h-4 w-4" />
                                                    Fokus ke titik ini
                                                </button>
                                                {selectedLokasi.slug ? (
                                                    <>
                                                        <Link
                                                            href={`/monitoring/${selectedLokasi.slug}`}
                                                            className={`inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                                                isDarkMode
                                                                    ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                                                                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                                                            }`}
                                                        >
                                                            <Activity className="h-4 w-4" />
                                                            Dashboard
                                                        </Link>
                                                        <Link
                                                            href={`/history/${selectedLokasi.slug}`}
                                                            className={`inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                                                isDarkMode
                                                                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                                                                    : 'bg-amber-500 text-white hover:bg-amber-400'
                                                            }`}
                                                        >
                                                            <History className="h-4 w-4" />
                                                            History
                                                        </Link>
                                                    </>
                                                ) : null}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMqttPanelPosition(
                                                            getMqttPanelInitialPosition(),
                                                        );
                                                        setMqttPanelLokasi(
                                                            selectedLokasi,
                                                        );
                                                    }}
                                                    className={`inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                                        isDarkMode
                                                            ? 'bg-slate-800 text-cyan-200 hover:bg-slate-700'
                                                            : 'bg-slate-900 text-white hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <Radio className="h-4 w-4" />
                                                    Panggil data MQTT
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : null}

                                {mqttPanelLokasi ? (
                                    <aside
                                        ref={mqttPanelRef}
                                        onPointerMove={
                                            handleMqttPanelPointerMove
                                        }
                                        onPointerUp={handleMqttPanelPointerEnd}
                                        onPointerCancel={
                                            handleMqttPanelPointerEnd
                                        }
                                        style={{
                                            left: mqttPanelPosition.x,
                                            top: mqttPanelPosition.y,
                                        }}
                                        className={`absolute z-20 w-[min(360px,calc(100%-2rem))] overflow-hidden rounded-2xl border shadow-[0_20px_55px_rgba(15,23,42,0.2)] backdrop-blur-xl ${
                                            isDarkMode
                                                ? 'border-slate-800/90 bg-slate-950/92 text-slate-100'
                                                : 'border-white/80 bg-white/95 text-slate-900'
                                        }`}
                                    >
                                        <div
                                            onPointerDown={
                                                handleMqttPanelPointerDown
                                            }
                                            className={`flex items-start justify-between gap-3 border-b px-4 py-3 ${
                                                isDarkMode
                                                    ? 'cursor-grab touch-none border-slate-800 select-none active:cursor-grabbing'
                                                    : 'cursor-grab touch-none border-slate-200/80 select-none active:cursor-grabbing'
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <p
                                                    className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
                                                        isDarkMode
                                                            ? 'text-cyan-300'
                                                            : 'text-cyan-700'
                                                    }`}
                                                >
                                                    Data MQTT
                                                </p>
                                                <h3 className="mt-1 truncate text-base font-semibold">
                                                    {
                                                        mqttPanelLokasi.nama_lokasi
                                                    }
                                                </h3>
                                                <p
                                                    className={`mt-1 truncate text-xs ${
                                                        isDarkMode
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    {mqttPanelLokasi.perusahaan_name ??
                                                        'Tanpa perusahaan'}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onPointerDown={(event) =>
                                                    event.stopPropagation()
                                                }
                                                onClick={() =>
                                                    setMqttPanelLokasi(null)
                                                }
                                                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                                                    isDarkMode
                                                        ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50 hover:bg-slate-800'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:bg-cyan-50'
                                                }`}
                                                aria-label="Tutup data MQTT"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="grid max-h-[calc(100vh-15rem)] min-w-0 gap-3 overflow-x-hidden overflow-y-auto px-4 py-4 text-xs">
                                            <div
                                                className={`rounded-xl border p-3 ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/90'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                                                                mqttStatus ===
                                                                'connected'
                                                                    ? 'bg-emerald-500 text-white'
                                                                    : mqttStatus ===
                                                                        'error'
                                                                      ? 'bg-rose-500 text-white'
                                                                      : 'bg-amber-400 text-slate-950'
                                                            }`}
                                                        >
                                                            <Radio className="h-4 w-4" />
                                                        </span>
                                                        <div>
                                                            <p
                                                                className={`text-[10px] font-bold tracking-wide uppercase ${
                                                                    isDarkMode
                                                                        ? 'text-slate-500'
                                                                        : 'text-slate-400'
                                                                }`}
                                                            >
                                                                Status
                                                            </p>
                                                            <p className="mt-1 font-semibold">
                                                                {getMqttStatusLabel(
                                                                    mqttStatus,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                                                            mqttStatus ===
                                                            'connected'
                                                                ? isDarkMode
                                                                    ? 'bg-emerald-400/10 text-emerald-200'
                                                                    : 'bg-emerald-50 text-emerald-700'
                                                                : mqttStatus ===
                                                                    'error'
                                                                  ? isDarkMode
                                                                      ? 'bg-rose-400/10 text-rose-200'
                                                                      : 'bg-rose-50 text-rose-700'
                                                                  : isDarkMode
                                                                    ? 'bg-amber-400/10 text-amber-200'
                                                                    : 'bg-amber-50 text-amber-700'
                                                        }`}
                                                    >
                                                        {mqttStatus}
                                                    </span>
                                                </div>
                                            </div>

                                            <div
                                                className={`rounded-xl border p-3 ${
                                                    isDarkMode
                                                        ? 'border-slate-800 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/90'
                                                }`}
                                            >
                                                <p
                                                    className={`text-[10px] font-bold tracking-wide uppercase ${
                                                        isDarkMode
                                                            ? 'text-slate-500'
                                                            : 'text-slate-400'
                                                    }`}
                                                >
                                                    Topic MQTT
                                                </p>
                                                <p className="mt-2 font-mono text-[11px] break-all">
                                                    {activeMqttTopic ||
                                                        mqttTopic ||
                                                        'Topic belum diisi'}
                                                </p>
                                            </div>

                                            {mqttTopic ? (
                                                <>
                                                    <div
                                                        className={`rounded-xl border p-3 ${
                                                            isDarkMode
                                                                ? 'border-slate-800 bg-slate-900/70'
                                                                : 'border-slate-200 bg-slate-50/90'
                                                        }`}
                                                    >
                                                        <div className="flex min-w-0 items-center justify-between gap-3">
                                                            <div className="flex min-w-0 items-center gap-2">
                                                                <Database className="h-4 w-4 text-cyan-500" />
                                                                <p
                                                                    className={`text-[10px] font-bold tracking-wide uppercase ${
                                                                        isDarkMode
                                                                            ? 'text-slate-500'
                                                                            : 'text-slate-400'
                                                                    }`}
                                                                >
                                                                    Payload
                                                                    Terakhir
                                                                </p>
                                                            </div>
                                                            <span
                                                                className={`text-[10px] ${
                                                                    isDarkMode
                                                                        ? 'text-slate-500'
                                                                        : 'text-slate-400'
                                                                }`}
                                                            >
                                                                {mqttRawPayload
                                                                    ? mqttLastUpdatedAt.toLocaleString(
                                                                          'id-ID',
                                                                      )
                                                                    : 'Menunggu data'}
                                                            </span>
                                                        </div>

                                                        {mqttPayloadEntries.length ? (
                                                            <div className="mt-3 grid min-w-0 gap-2">
                                                                {mqttPayloadEntries.map(
                                                                    (item) => (
                                                                        <div
                                                                            key={
                                                                                item.key
                                                                            }
                                                                            className={`grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-3 rounded-lg px-3 py-2 ${
                                                                                isDarkMode
                                                                                    ? 'bg-slate-950/70'
                                                                                    : 'bg-white'
                                                                            }`}
                                                                        >
                                                                            <span
                                                                                className={`min-w-0 font-medium break-all ${
                                                                                    isDarkMode
                                                                                        ? 'text-slate-400'
                                                                                        : 'text-slate-500'
                                                                                }`}
                                                                            >
                                                                                {
                                                                                    item.key
                                                                                }
                                                                            </span>
                                                                            <span className="min-w-0 text-right font-mono text-[11px] font-semibold break-all">
                                                                                {
                                                                                    item.value
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                    ),
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div
                                                                className={`mt-3 rounded-lg px-3 py-4 text-center ${
                                                                    isDarkMode
                                                                        ? 'bg-slate-950/70 text-slate-400'
                                                                        : 'bg-white text-slate-500'
                                                                }`}
                                                            >
                                                                Belum ada
                                                                payload MQTT
                                                                masuk.
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div
                                                        className={`rounded-xl border p-3 ${
                                                            isDarkMode
                                                                ? 'border-slate-800 bg-slate-900/70'
                                                                : 'border-slate-200 bg-slate-50/90'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Activity className="h-4 w-4 text-cyan-500" />
                                                            <p
                                                                className={`text-[10px] font-bold tracking-wide uppercase ${
                                                                    isDarkMode
                                                                        ? 'text-slate-500'
                                                                        : 'text-slate-400'
                                                                }`}
                                                            >
                                                                Raw Message
                                                            </p>
                                                        </div>
                                                        <pre
                                                            className={`mt-3 max-h-36 min-w-0 overflow-x-hidden overflow-y-auto rounded-lg p-3 font-mono text-[11px] break-all whitespace-pre-wrap ${
                                                                isDarkMode
                                                                    ? 'bg-slate-950/80 text-slate-200'
                                                                    : 'bg-white text-slate-800'
                                                            }`}
                                                        >
                                                            {mqttRawPayload ??
                                                                'Belum ada pesan.'}
                                                        </pre>
                                                    </div>
                                                </>
                                            ) : (
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-amber-400/30 bg-amber-400/10 text-amber-100'
                                                            : 'border-amber-200 bg-amber-50 text-amber-800'
                                                    }`}
                                                >
                                                    Lokasi ini belum punya topic
                                                    MQTT, jadi data realtime
                                                    belum bisa dipanggil.
                                                </div>
                                            )}

                                            {mqttError ? (
                                                <div
                                                    className={`rounded-xl border p-3 ${
                                                        isDarkMode
                                                            ? 'border-rose-400/30 bg-rose-400/10 text-rose-100'
                                                            : 'border-rose-200 bg-rose-50 text-rose-800'
                                                    }`}
                                                >
                                                    {mqttError}
                                                </div>
                                            ) : null}
                                        </div>
                                    </aside>
                                ) : null}

                                {!validLokasi.length ? (
                                    <div
                                        className={`absolute inset-0 flex items-center justify-center px-6 text-center text-sm ${
                                            isDarkMode
                                                ? 'text-[#a6adbb]'
                                                : 'text-slate-500'
                                        }`}
                                    >
                                        Tidak ada koordinat lokasi yang bisa
                                        ditampilkan di map.
                                    </div>
                                ) : null}
                            </section>
                        </div>
                    </>
                );
            }}
        </MainLayouts>
    );
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function getMqttStatusLabel(status: MqttStatus): string {
    if (status === 'connected') {
        return 'Terhubung ke broker';
    }

    if (status === 'connecting') {
        return 'Menghubungkan MQTT';
    }

    if (status === 'error') {
        return 'Koneksi bermasalah';
    }

    return 'Belum dipanggil';
}

function formatMqttPayloadEntries(
    payloadData: MqttPayloadData,
): { key: string; value: string }[] {
    if (payloadData === null) {
        return [];
    }

    if (typeof payloadData === 'number') {
        return [{ key: 'value', value: formatSensorValue(payloadData) }];
    }

    return Object.entries(payloadData)
        .slice(0, 12)
        .map(([key, value]) => ({
            key,
            value: formatMqttPayloadValue(value),
        }));
}

function formatMqttPayloadValue(value: unknown): string {
    if (value === null) {
        return 'null';
    }

    if (typeof value === 'number') {
        return formatSensorValue(value);
    }

    if (typeof value === 'string' || typeof value === 'boolean') {
        return String(value);
    }

    return JSON.stringify(value);
}

function formatCoordinate(value: number): string {
    return value.toFixed(6);
}

function formatSensorValue(value: number): string {
    return Number.isInteger(value) ? value.toString() : value.toFixed(2);
}

function getMarkerScale(zoom: number): number {
    if (zoom < 5.5) {
        return 0.42;
    }

    if (zoom < 7) {
        return 0.52;
    }

    if (zoom < 9) {
        return 0.68;
    }

    if (zoom < 11) {
        return 0.84;
    }

    return 1;
}

function getMarkerLabelOpacity(zoom: number): number {
    return zoom < 9 ? 0 : 1;
}

function updateMarkerScale(
    map: maplibregl.Map,
    markers: maplibregl.Marker[],
): void {
    const scale = getMarkerScale(map.getZoom()).toString();
    const labelOpacity = getMarkerLabelOpacity(map.getZoom()).toString();

    markers.forEach((marker) => {
        const element = marker.getElement();

        element.style.setProperty('--marker-scale', scale);
        element.style.setProperty('--marker-label-opacity', labelOpacity);
    });
}
