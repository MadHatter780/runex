import {
    Activity,
    Clock,
    Maximize2,
    Minimize2,
    MonitorUp,
    Plus,
    Settings,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ReferenceArea,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import Card from '@/pages/v2/component/card';
import MainLayouts from '@/pages/v2/layouts/main-layouts';

import {
    HourlyKwhTooltip,
    PowerMetricThreePhaseChart,
} from '../kantor/pme/monitoring/charts';
import {
    HOURLY_KWH_ALERT_THRESHOLD,
    HOURLY_KWH_AXIS_TICKS,
    HOURLY_KWH_LAST_HOUR,
    REVEAL_DELAYS_MS,
    TIMELAPSE_COMPACT_MARKER_HOURS,
    TIMELAPSE_MARKER_HOURS,
} from '../kantor/pme/monitoring/constants';
import { useMonitoringDashboardData } from '../kantor/pme/monitoring/dashboard-data';
import {
    formatDurationMinutes,
    formatHourlyRangeLabel,
    formatHourlyTimeLabel,
    formatIdr,
    formatMetric,
    formatTimeMarker,
} from '../kantor/pme/monitoring/formatters';
import '../kantor/pme/monitoring/styles.css';
import AngleFromYAxis from '../kantor/pme/monitoring/triangle';

type MonitoringPageProps = {
    initialTopic?: string | null;
    initialLokasiName?: string | null;
    initialLokasiSlug: string;
    initialMonitoringType?: string | null;
    initialHourlyKwhPeaks?: Array<{
        hour: number;
        value: number;
    }>;
};

type TvDisplayPreset =
    | 'auto'
    | '32-hd'
    | '43-55-full-hd'
    | '65-plus-4k'
    | 'custom';

const TV_DISPLAY_PREFERENCE_KEY = 'three-phase-tv-display-preference';
const TV_LAYOUT_IS_ENABLED = false;
const TIME_LAPSE_IS_VISIBLE = false;
const TV_DISPLAY_PRESETS: Array<{
    value: TvDisplayPreset;
    label: string;
    resolution: string;
}> = [
    {
        value: 'auto',
        label: 'Deteksi Otomatis',
        resolution: 'Mengikuti viewport browser',
    },
    {
        value: '32-hd',
        label: 'TV 32″',
        resolution: 'HD · 1366 × 768',
    },
    {
        value: '43-55-full-hd',
        label: 'TV 43–55″',
        resolution: 'Full HD · 1920 × 1080',
    },
    {
        value: '65-plus-4k',
        label: 'TV 65″+',
        resolution: '4K · 3840 × 2160',
    },
    {
        value: 'custom',
        label: 'Monitor Custom',
        resolution: 'Atur resolusi sendiri',
    },
];

function getStoredTvDisplayPreference(): {
    autoFitEnabled: boolean;
    customHeight: number;
    customWidth: number;
    preset: TvDisplayPreset;
} {
    if (typeof window === 'undefined') {
        return {
            autoFitEnabled: true,
            customHeight: 1080,
            customWidth: 1920,
            preset: 'auto',
        };
    }

    try {
        const storedPreference = JSON.parse(
            window.localStorage.getItem(TV_DISPLAY_PREFERENCE_KEY) ?? '{}',
        ) as {
            autoFitEnabled?: boolean;
            customHeight?: number;
            customWidth?: number;
            preset?: TvDisplayPreset;
        };
        const isKnownPreset = TV_DISPLAY_PRESETS.some(
            ({ value }) => value === storedPreference.preset,
        );

        return {
            autoFitEnabled: storedPreference.autoFitEnabled ?? true,
            customHeight:
                typeof storedPreference.customHeight === 'number' &&
                storedPreference.customHeight > 0
                    ? storedPreference.customHeight
                    : 1080,
            customWidth:
                typeof storedPreference.customWidth === 'number' &&
                storedPreference.customWidth > 0
                    ? storedPreference.customWidth
                    : 1920,
            preset: isKnownPreset
                ? (storedPreference.preset as TvDisplayPreset)
                : 'auto',
        };
    } catch {
        return {
            autoFitEnabled: true,
            customHeight: 1080,
            customWidth: 1920,
            preset: 'auto',
        };
    }
}

function formatAspectRatio(width: number, height: number): string {
    if (width <= 0 || height <= 0) {
        return '-';
    }

    const numericRatio = width / height;
    const knownRatios = [
        { label: '4:3', value: 4 / 3 },
        { label: '16:10', value: 16 / 10 },
        { label: '16:9', value: 16 / 9 },
        { label: '21:9', value: 21 / 9 },
        { label: '32:9', value: 32 / 9 },
    ];
    const nearestKnownRatio = knownRatios.find(
        ({ value }) => Math.abs(value - numericRatio) / value < 0.03,
    );

    return nearestKnownRatio?.label ?? numericRatio.toFixed(2);
}

export default function Monitoring({
    initialTopic = '',
    initialLokasiName,
    initialLokasiSlug,
    initialMonitoringType,
    initialHourlyKwhPeaks = [],
}: MonitoringPageProps) {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isFloatingMenuOpen, setIsFloatingMenuOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAutoFitEnabled, setIsAutoFitEnabled] = useState(
        () => getStoredTvDisplayPreference().autoFitEnabled,
    );
    const [tvDisplayPreset, setTvDisplayPreset] = useState<TvDisplayPreset>(
        () => getStoredTvDisplayPreference().preset,
    );
    const [customDisplayWidth, setCustomDisplayWidth] = useState(
        () => getStoredTvDisplayPreference().customWidth,
    );
    const [customDisplayHeight, setCustomDisplayHeight] = useState(
        () => getStoredTvDisplayPreference().customHeight,
    );
    const {
        currentMetric,
        hourlyKwh,
        mqttTopic,
        powerMetric,
        timeLapse,
        voltageMetric,
    } = useMonitoringDashboardData(
        initialTopic,
        initialLokasiSlug,
        initialHourlyKwhPeaks,
    );
    const clampedPowerFactorA = Math.max(
        0,
        Math.min(1, powerMetric.powerFactorA),
    );
    const phaseAngleRad = Math.acos(clampedPowerFactorA);
    const phaseAngleDeg = (phaseAngleRad * 180) / Math.PI;
    const phaseAnglePercent = Math.max(
        0,
        Math.min(100, (phaseAngleDeg / 90) * 100),
    );
    const rstMetricCards = [
        {
            key: 'voltage-r',
            title: 'R Voltage',
            subtitle: 'Realtime phase R voltage',
            value: voltageMetric.value,
            unit: 'V',
            latestTimeText: voltageMetric.latestTimeText,
        },
        {
            key: 'voltage-s',
            title: 'S Voltage',
            subtitle: 'Realtime phase S voltage',
            value: voltageMetric.value,
            unit: 'V',
            latestTimeText: voltageMetric.latestTimeText,
        },
        {
            key: 'voltage-t',
            title: 'T Voltage',
            subtitle: 'Realtime phase T voltage',
            value: voltageMetric.value,
            unit: 'V',
            latestTimeText: voltageMetric.latestTimeText,
        },
        {
            key: 'current-r',
            title: 'R Current',
            subtitle: 'Realtime phase R current',
            value: currentMetric.value,
            unit: 'A',
            latestTimeText: currentMetric.latestTimeText,
        },
        {
            key: 'current-s',
            title: 'S Current',
            subtitle: 'Realtime phase S current',
            value: currentMetric.value,
            unit: 'A',
            latestTimeText: currentMetric.latestTimeText,
        },
        {
            key: 'current-t',
            title: 'T Current',
            subtitle: 'Realtime phase T current',
            value: currentMetric.value,
            unit: 'A',
            latestTimeText: currentMetric.latestTimeText,
        },
    ];

    useEffect(() => {
        const syncFullscreenState = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
            setIsFloatingMenuOpen(false);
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
        if (document.fullscreenElement) {
            void document.exitFullscreen();
            return;
        }

        void document.documentElement.requestFullscreen().catch(() => {
            setIsFullscreen(false);
        });
    }, []);

    const isTvFitActive =
        TV_LAYOUT_IS_ENABLED && isFullscreen && isAutoFitEnabled;
    const selectedTvDisplayPreset = TV_DISPLAY_PRESETS.find(
        ({ value }) => value === tvDisplayPreset,
    );
    const customAspectRatio = formatAspectRatio(
        customDisplayWidth,
        customDisplayHeight,
    );

    useEffect(() => {
        window.localStorage.setItem(
            TV_DISPLAY_PREFERENCE_KEY,
            JSON.stringify({
                autoFitEnabled: isAutoFitEnabled,
                customHeight: customDisplayHeight,
                customWidth: customDisplayWidth,
                preset: tvDisplayPreset,
            }),
        );
    }, [
        customDisplayHeight,
        customDisplayWidth,
        isAutoFitEnabled,
        tvDisplayPreset,
    ]);

    useEffect(() => {
        if (!isSettingsOpen) {
            return;
        }

        const closeSettingsOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsSettingsOpen(false);
            }
        };

        document.addEventListener('keydown', closeSettingsOnEscape);

        return () => {
            document.removeEventListener('keydown', closeSettingsOnEscape);
        };
    }, [isSettingsOpen]);

    return (
        <MainLayouts fullscreen={isFullscreen} optional="relative z-0">
            <div
                className={`monitoring-page ${
                    isTvFitActive ? 'h-dvh overflow-hidden' : ''
                }`}
            >
                <div
                    className="fixed right-4 bottom-4 z-[9999] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6"
                    data-testid="monitoring-floating-menu"
                >
                    <div
                        id="monitoring-floating-actions"
                        className={`flex flex-col items-end gap-3 transition duration-200 ease-out ${
                            isFloatingMenuOpen
                                ? 'visible translate-y-0 opacity-100'
                                : 'pointer-events-none invisible translate-y-3 opacity-0'
                        }`}
                    >
                        {TV_LAYOUT_IS_ENABLED ? (
                            <div className="flex items-center gap-2">
                                <span className="rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-slate-900">
                                    Settings
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsFloatingMenuOpen(false);
                                        setIsSettingsOpen(true);
                                    }}
                                    aria-label="Buka settings tampilan TV"
                                    title="Settings tampilan TV"
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/90 bg-white/95 text-slate-600 shadow-[0_10px_28px_rgba(15,23,42,0.2)] ring-1 ring-slate-400/10 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                >
                                    <Settings className="h-5 w-5" />
                                </button>
                            </div>
                        ) : null}

                        <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-slate-900">
                                {isFullscreen
                                    ? 'Keluar fullscreen'
                                    : 'Fullscreen'}
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsFloatingMenuOpen(false);
                                    handleToggleFullscreen();
                                }}
                                aria-label={
                                    isFullscreen
                                        ? 'Keluar dari fullscreen monitoring tiga fase'
                                        : 'Buka fullscreen monitoring tiga fase'
                                }
                                aria-pressed={isFullscreen}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cyan-200/80 bg-white/95 text-cyan-700 shadow-[0_10px_28px_rgba(8,145,178,0.28)] ring-1 ring-cyan-500/10 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-cyan-50 hover:text-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-cyan-400/25 dark:bg-slate-900/95 dark:text-cyan-300 dark:hover:bg-slate-800 dark:hover:text-cyan-200"
                            >
                                {isFullscreen ? (
                                    <Minimize2 className="h-5 w-5" />
                                ) : (
                                    <Maximize2 className="h-5 w-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setIsFloatingMenuOpen((isOpen) => !isOpen)
                        }
                        aria-label={
                            isFloatingMenuOpen
                                ? 'Tutup menu monitoring'
                                : 'Buka menu monitoring'
                        }
                        aria-expanded={isFloatingMenuOpen}
                        aria-controls="monitoring-floating-actions"
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-cyan-200/80 bg-white/95 text-cyan-700 shadow-[0_14px_36px_rgba(8,145,178,0.28)] ring-1 ring-cyan-500/10 backdrop-blur-xl transition duration-200 hover:-translate-y-1 hover:bg-cyan-50 hover:text-cyan-800 hover:shadow-[0_18px_44px_rgba(8,145,178,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-cyan-400/25 dark:bg-slate-900/95 dark:text-cyan-300 dark:ring-cyan-300/15 dark:hover:bg-slate-800 dark:hover:text-cyan-200"
                    >
                        <Plus
                            className={`h-5 w-5 transition-transform duration-200 ${
                                isFloatingMenuOpen ? 'rotate-45' : ''
                            }`}
                        />
                    </button>
                </div>

                {TV_LAYOUT_IS_ENABLED && isSettingsOpen ? (
                    <div
                        className="fixed inset-0 z-[10000] flex items-end justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
                        onMouseDown={(event) => {
                            if (event.currentTarget === event.target) {
                                setIsSettingsOpen(false);
                            }
                        }}
                    >
                        <section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="tv-display-settings-title"
                            className="w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.35)] dark:border-slate-700 dark:bg-slate-900"
                        >
                            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
                                <div className="flex items-start gap-3">
                                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300">
                                        <MonitorUp className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <h2
                                            id="tv-display-settings-title"
                                            className="font-semibold text-slate-900 dark:text-white"
                                        >
                                            Tampilan Layar TV
                                        </h2>
                                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                            Sesuaikan seluruh dashboard agar
                                            muat satu layar saat fullscreen.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsSettingsOpen(false)}
                                    aria-label="Tutup settings tampilan TV"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:hover:bg-slate-800 dark:hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="space-y-5 p-5">
                                <div className="flex items-center justify-between gap-4 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 dark:border-cyan-400/20 dark:bg-cyan-400/10">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                            Auto Fit tanpa scroll
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                                            Komponen disusun ulang agar tetap
                                            besar dan muat satu layar TV.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={isAutoFitEnabled}
                                        onClick={() =>
                                            setIsAutoFitEnabled(
                                                (isEnabled) => !isEnabled,
                                            )
                                        }
                                        className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${
                                            isAutoFitEnabled
                                                ? 'bg-cyan-600'
                                                : 'bg-slate-300 dark:bg-slate-700'
                                        }`}
                                    >
                                        <span
                                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                                                isAutoFitEnabled
                                                    ? 'translate-x-6'
                                                    : 'translate-x-1'
                                            }`}
                                        />
                                    </button>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
                                        Preset layar
                                    </p>
                                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        {TV_DISPLAY_PRESETS.map((preset) => (
                                            <button
                                                key={preset.value}
                                                type="button"
                                                onClick={() =>
                                                    setTvDisplayPreset(
                                                        preset.value,
                                                    )
                                                }
                                                aria-pressed={
                                                    tvDisplayPreset ===
                                                    preset.value
                                                }
                                                className={`rounded-2xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${
                                                    tvDisplayPreset ===
                                                    preset.value
                                                        ? 'border-cyan-400 bg-cyan-50 ring-1 ring-cyan-400/30 dark:border-cyan-400/50 dark:bg-cyan-400/10'
                                                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                                                    {preset.label}
                                                </span>
                                                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                                                    {preset.resolution}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {tvDisplayPreset === 'custom' ? (
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                                    Resolusi custom
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    Cocok untuk monitor,
                                                    projector, dan videowall.
                                                </p>
                                            </div>
                                            <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300">
                                                Rasio {customAspectRatio}
                                            </span>
                                        </div>
                                        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
                                            <label className="grid gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                                                Lebar
                                                <input
                                                    type="number"
                                                    min="320"
                                                    max="7680"
                                                    step="1"
                                                    value={customDisplayWidth}
                                                    onChange={(event) =>
                                                        setCustomDisplayWidth(
                                                            Number(
                                                                event.target
                                                                    .value,
                                                            ),
                                                        )
                                                    }
                                                    onBlur={() =>
                                                        setCustomDisplayWidth(
                                                            (width) =>
                                                                Math.min(
                                                                    7680,
                                                                    Math.max(
                                                                        320,
                                                                        width ||
                                                                            1920,
                                                                    ),
                                                                ),
                                                        )
                                                    }
                                                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 transition outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                    aria-label="Lebar resolusi custom"
                                                />
                                            </label>
                                            <span className="pb-3 text-sm font-semibold text-slate-400">
                                                ×
                                            </span>
                                            <label className="grid gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                                                Tinggi
                                                <input
                                                    type="number"
                                                    min="240"
                                                    max="4320"
                                                    step="1"
                                                    value={customDisplayHeight}
                                                    onChange={(event) =>
                                                        setCustomDisplayHeight(
                                                            Number(
                                                                event.target
                                                                    .value,
                                                            ),
                                                        )
                                                    }
                                                    onBlur={() =>
                                                        setCustomDisplayHeight(
                                                            (height) =>
                                                                Math.min(
                                                                    4320,
                                                                    Math.max(
                                                                        240,
                                                                        height ||
                                                                            1080,
                                                                    ),
                                                                ),
                                                        )
                                                    }
                                                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 transition outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                    aria-label="Tinggi resolusi custom"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                ) : null}

                                <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    <span>
                                        {selectedTvDisplayPreset?.label ??
                                            'Deteksi Otomatis'}
                                    </span>
                                    <span className="font-semibold text-cyan-700 dark:text-cyan-300">
                                        {isTvFitActive
                                            ? 'Layout TV aktif'
                                            : 'Aktif saat fullscreen'}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsSettingsOpen(false)}
                                    className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-cyan-600 px-4 text-sm font-semibold text-white transition hover:bg-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                                >
                                    Simpan dan tutup
                                </button>
                            </div>
                        </section>
                    </div>
                ) : null}

                <div
                    className={
                        isTvFitActive
                            ? 'grid h-dvh grid-cols-12 grid-rows-[minmax(0,1.4fr)_minmax(0,1.25fr)_minmax(0,0.85fr)] gap-2 overflow-hidden p-2'
                            : 'px-2 pt-2 pb-20 sm:px-4'
                    }
                    data-tv-layout={isTvFitActive ? 'remapped' : undefined}
                >
                    <div
                        data-tv-panel="time-lapse"
                        className={
                            !TIME_LAPSE_IS_VISIBLE
                                ? 'hidden'
                                : isTvFitActive
                                  ? 'col-span-12 min-h-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full'
                                  : 'mb-2'
                        }
                    >
                        <Card
                            title="Time Lapse"
                            subtitle="Data perangkat diperbarui otomatis"
                            logo={<Clock size={15} className="mt-1" />}
                            fadeUpDelayMs={REVEAL_DELAYS_MS.timeLapse}
                        >
                            <div className="mt-2 w-full">
                                <div className="mb-2 text-[11px] tracking-[0.14em] text-slate-500 uppercase">
                                    {initialLokasiName
                                        ? `Lokasi: ${initialLokasiName} - `
                                        : ''}
                                    {initialMonitoringType
                                        ? `Tipe: ${initialMonitoringType} - `
                                        : ''}
                                    Topic aktif: {mqttTopic}
                                </div>
                                <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-600">
                                    <span>
                                        Sekarang {timeLapse.nowText} WIB
                                    </span>
                                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                        {timeLapse.progressPercent.toFixed(2)}%
                                    </span>
                                </div>
                                <div className="relative h-16 w-full rounded-lg border border-slate-300 bg-white p-1 shadow-sm">
                                    <div className="relative h-full w-full overflow-hidden rounded-md bg-[#4ade80]/35">
                                        <div
                                            className="absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
                                            style={{
                                                width: `${timeLapse.progressPercent}%`,
                                            }}
                                        >
                                            <div className="timelapse-stripes h-full w-full" />
                                        </div>
                                        {TIMELAPSE_MARKER_HOURS.slice(
                                            1,
                                            -1,
                                        ).map((markerHour) => (
                                            <div
                                                key={`timelapse-grid-${markerHour}`}
                                                className="absolute top-0 h-full w-px bg-emerald-900/15"
                                                style={{
                                                    left: `${(markerHour / 24) * 100}%`,
                                                }}
                                            />
                                        ))}
                                        <div
                                            className="absolute inset-y-0 z-20 w-[2px] bg-sky-500/95"
                                            style={{
                                                left: `${timeLapse.progressPercent}%`,
                                            }}
                                        />
                                        <div
                                            className="absolute inset-y-0 z-20 w-[2px] bg-amber-500/95"
                                            style={{
                                                left: `${timeLapse.mqttProgressPercent}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="mt-1 flex flex-col gap-1 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                                    <span>
                                        Elapsed{' '}
                                        {formatDurationMinutes(
                                            timeLapse.elapsedMinutes,
                                        )}
                                    </span>
                                    <span>
                                        Last Data {timeLapse.mqttLatestTimeText}{' '}
                                        WIB
                                    </span>
                                    <span>
                                        Sisa{' '}
                                        {formatDurationMinutes(
                                            timeLapse.remainingMinutes,
                                        )}
                                    </span>
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                        <span className="h-2 w-2 rounded-full bg-sky-500" />
                                        Marker sekarang
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                                        Marker data terakhir
                                    </span>
                                </div>
                                <div className="mt-1 hidden grid-cols-9 gap-0 text-[10px] text-slate-500 sm:grid">
                                    {TIMELAPSE_MARKER_HOURS.map(
                                        (markerHour, markerIndex) => (
                                            <div
                                                key={`timelapse-label-${markerHour}`}
                                                className={
                                                    markerIndex === 0
                                                        ? 'text-left'
                                                        : markerIndex ===
                                                            TIMELAPSE_MARKER_HOURS.length -
                                                                1
                                                          ? 'text-right'
                                                          : 'text-center'
                                                }
                                            >
                                                {formatTimeMarker(markerHour)}{' '}
                                                WIB
                                            </div>
                                        ),
                                    )}
                                </div>
                                <div className="mt-1 grid grid-cols-5 gap-0 text-[10px] text-slate-500 sm:hidden">
                                    {TIMELAPSE_COMPACT_MARKER_HOURS.map(
                                        (markerHour, markerIndex) => (
                                            <div
                                                key={`timelapse-compact-label-${markerHour}`}
                                                className={
                                                    markerIndex === 0
                                                        ? 'text-left'
                                                        : markerIndex ===
                                                            TIMELAPSE_COMPACT_MARKER_HOURS.length -
                                                                1
                                                          ? 'text-right'
                                                          : 'text-center'
                                                }
                                            >
                                                {formatTimeMarker(markerHour)}
                                            </div>
                                        ),
                                    )}
                                </div>
                                <div className="mt-1 text-[10px] text-slate-400">
                                    Tick per 3 jam untuk monitoring progres
                                    harian.
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div
                        data-tv-panel="daily-kwh"
                        className={
                            isTvFitActive
                                ? 'col-span-8 row-start-1 min-h-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full'
                                : 'pb-2'
                        }
                    >
                        {' '}
                        <Card
                            title="KWH Estimate"
                            subtitle="Per jam 00:00 - 23:59"
                            logo={<Activity size={15} className="mt-1" />}
                            fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                        >
                            <div className="space-y-3">
                                <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
                                    <div className="space-y-1">
                                        <div className="text-slate-500">
                                            Timeline realisasi kWh harian per
                                            jam (peak dari sensor kwh_total).
                                        </div>
                                        <div className="text-[11px] text-slate-400">
                                            {hourlyKwh.isDataEmpty
                                                ? 'Data lokasi ini belum terisi.'
                                                : 'Data jam yang belum ada bacaan akan ditampilkan kosong.'}
                                        </div>
                                    </div>
                                    <div
                                        className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-cyan-200/80 bg-gradient-to-br from-white to-cyan-50 px-3 py-2 text-cyan-800 shadow-sm ring-1 shadow-cyan-900/5 ring-cyan-100/70 dark:border-cyan-400/20 dark:from-slate-900 dark:to-cyan-950/60 dark:text-cyan-100 dark:ring-cyan-400/10"
                                        data-testid="realtime-hour-badge"
                                    >
                                        <span className="relative flex h-2 w-2">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100 dark:ring-emerald-950" />
                                        </span>
                                        <span className="text-[10px] font-semibold tracking-[0.14em] text-cyan-600 uppercase dark:text-cyan-300">
                                            Realtime
                                        </span>
                                        <span className="h-4 w-px bg-cyan-200 dark:bg-cyan-700/70" />
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tabular-nums">
                                            <Clock className="h-3.5 w-3.5" />
                                            {hourlyKwh.realtimeHourText} WIB
                                        </span>
                                    </div>
                                </div>

                                <div
                                    className={
                                        isTvFitActive
                                            ? 'h-[clamp(160px,18vh,195px)] w-full'
                                            : 'h-[240px] w-full sm:h-[290px]'
                                    }
                                >
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <AreaChart
                                            data={hourlyKwh.data}
                                            margin={{
                                                top: 16,
                                                right: 10,
                                                bottom: 10,
                                                left: 4,
                                            }}
                                        >
                                            <defs>
                                                <linearGradient
                                                    id="kwhEstimateDummyGradient"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#22d3ee"
                                                        stopOpacity={0.38}
                                                    />
                                                    <stop
                                                        offset="100%"
                                                        stopColor="#22d3ee"
                                                        stopOpacity={0.04}
                                                    />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid
                                                stroke="#334155"
                                                strokeDasharray="3 3"
                                                strokeOpacity={0.35}
                                                vertical={false}
                                            />
                                            <XAxis
                                                type="number"
                                                dataKey="hour"
                                                domain={[
                                                    0,
                                                    HOURLY_KWH_LAST_HOUR,
                                                ]}
                                                ticks={HOURLY_KWH_AXIS_TICKS}
                                                tickLine={false}
                                                axisLine={{ stroke: '#334155' }}
                                                tickFormatter={
                                                    formatHourlyTimeLabel
                                                }
                                                tick={{
                                                    fontSize: 10,
                                                    fill: '#94a3b8',
                                                }}
                                            />
                                            <YAxis
                                                tickLine={false}
                                                axisLine={{ stroke: '#334155' }}
                                                width={44}
                                                tick={{
                                                    fontSize: 10,
                                                    fill: '#94a3b8',
                                                }}
                                            />
                                            <ReferenceLine
                                                y={HOURLY_KWH_ALERT_THRESHOLD}
                                                stroke="#f59e0b"
                                                strokeDasharray="6 4"
                                                strokeWidth={1.6}
                                                strokeOpacity={0.95}
                                                ifOverflow="extendDomain"
                                                label={{
                                                    value: `Garis Ambang ${formatMetric(HOURLY_KWH_ALERT_THRESHOLD)} kWh`,
                                                    position: 'insideTopRight',
                                                    fill: '#fbbf24',
                                                    fontSize: 10,
                                                }}
                                            />
                                            <Tooltip
                                                cursor={{
                                                    stroke: '#22d3ee',
                                                    strokeOpacity: 0.25,
                                                    strokeWidth: 1,
                                                }}
                                                content={<HourlyKwhTooltip />}
                                            />
                                            {hourlyKwh.hasFutureWindow ? (
                                                <ReferenceArea
                                                    x1={
                                                        hourlyKwh.realtimeHourPosition
                                                    }
                                                    x2={HOURLY_KWH_LAST_HOUR}
                                                    fill="#0f172a"
                                                    fillOpacity={0.36}
                                                    ifOverflow="extendDomain"
                                                />
                                            ) : null}
                                            <ReferenceLine
                                                x={
                                                    hourlyKwh.realtimeHourPosition
                                                }
                                                stroke="#22d3ee"
                                                strokeDasharray="4 3"
                                                strokeWidth={2}
                                                ifOverflow="extendDomain"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="value"
                                                stroke="#22d3ee"
                                                fill="url(#kwhEstimateDummyGradient)"
                                                strokeWidth={2.6}
                                                dot={false}
                                                activeDot={{
                                                    r: 4,
                                                    fill: '#fff',
                                                    stroke: '#22d3ee',
                                                    strokeWidth: 2,
                                                }}
                                                connectNulls={false}
                                                isAnimationActive={false}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 xl:grid-cols-4">
                                    <div className="rounded-lg border border-slate-200 bg-white/60 px-3 py-2">
                                        <div className="tracking-[0.12em] text-slate-500 uppercase">
                                            Slot Jam Aktif
                                        </div>
                                        <div className="mt-1 font-semibold text-slate-700">
                                            {formatHourlyRangeLabel(
                                                hourlyKwh.realtimeHour,
                                            )}
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-slate-500">
                                            Terisi {hourlyKwh.filledHourSlots}
                                            /24 slot jam
                                        </div>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-white/60 px-3 py-2">
                                        <div className="tracking-[0.12em] text-slate-500 uppercase">
                                            kWh Jam Ini
                                        </div>
                                        <div className="mt-1 font-semibold text-slate-700">
                                            {formatMetric(
                                                hourlyKwh.currentHourKwhValue,
                                            )}{' '}
                                            kWh
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-slate-500">
                                            Progress jam aktif{' '}
                                            {hourlyKwh.hourlyProgressPercent.toFixed(
                                                1,
                                            )}
                                            %
                                        </div>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-white/60 px-3 py-2">
                                        <div className="tracking-[0.12em] text-slate-500 uppercase">
                                            Akumulasi Realisasi
                                        </div>
                                        <div className="mt-1 font-semibold text-slate-700">
                                            {formatMetric(
                                                hourlyKwh.realizedDummyTotalKwh,
                                            )}{' '}
                                            kWh
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-slate-500">
                                            Sisa waktu{' '}
                                            {hourlyKwh.remainingHourSlots} slot
                                            jam
                                        </div>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-white/60 px-3 py-2">
                                        <div className="tracking-[0.12em] text-slate-500 uppercase">
                                            Estimasi Biaya Jam Ini
                                        </div>
                                        <div className="mt-1 font-semibold text-slate-700">
                                            {formatIdr(
                                                hourlyKwh.dummyRealtimeCost,
                                            )}
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-slate-500">
                                            Potensi sisa hari{' '}
                                            {formatIdr(
                                                hourlyKwh.remainingDummyCost,
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="text-[11px] text-slate-500">
                                    Total 24 jam:{' '}
                                    <span className="font-semibold text-slate-700">
                                        {formatMetric(
                                            hourlyKwh.dummyDailyTotalKwh,
                                        )}{' '}
                                        kWh
                                    </span>{' '}
                                    - Realisasi s/d saat ini:{' '}
                                    <span className="font-semibold text-slate-700">
                                        {formatMetric(
                                            hourlyKwh.realizedDummyTotalKwh,
                                        )}{' '}
                                        kWh
                                    </span>{' '}
                                    - Sisa estimasi:{' '}
                                    <span className="font-semibold text-slate-700">
                                        {formatMetric(
                                            hourlyKwh.remainingDummyTotalKwh,
                                        )}{' '}
                                        kWh
                                    </span>{' '}
                                    - Ambang per jam:{' '}
                                    <span className="font-semibold text-amber-600">
                                        {formatMetric(
                                            HOURLY_KWH_ALERT_THRESHOLD,
                                        )}{' '}
                                        kWh
                                    </span>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div
                        data-tv-panel="power-summary"
                        className={isTvFitActive ? 'contents' : 'flex pb-2'}
                    >
                        <div
                            className={
                                isTvFitActive
                                    ? 'col-span-3 row-start-2 min-w-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full'
                                    : 'flex-1'
                            }
                        >
                            <Card
                                title="KWH Estimate"
                                subtitle="Dummy per jam 00:00 - 23:59"
                                logo={<Activity size={15} className="mt-1" />}
                                fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                className=""
                            >
                                <div className="relative h-13 w-full overflow-hidden rounded-xl [mask-image:repeating-linear-gradient(90deg,#000_0px,#000_4px,transparent_4px,transparent_8px)] [-webkit-mask-image:repeating-linear-gradient(90deg,#000_0px,#000_4px,transparent_4px,transparent_8px)]">
                                    <div className="absolute inset-0 rounded-xl bg-[linear-gradient(90deg,rgba(239,68,68,0.94)_0%,rgba(251,191,36,0.88)_46%,rgba(74,222,128,0.92)_72%,rgba(74,222,128,0.92)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_18px_rgba(148,163,184,0.06)]"></div>
                                    <div
                                        className="absolute inset-y-0 right-0 z-10 rounded-r-xl bg-[linear-gradient(90deg,rgb(248,250,252)_0%,rgb(226,232,240)_28%,rgb(203,213,225)_62%,rgb(148,163,184)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_24px_rgba(148,163,184,0.08)]"
                                        style={{
                                            width: `${powerMetric.powerFactorAMaskWidthPercent}%`,
                                        }}
                                    ></div>
                                </div>
                                <div className="mt-2 flex items-center justify-between text-xs">
                                    <span className="text-slate-500 dark:text-slate-400">
                                        Power Factor A
                                    </span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {powerMetric.powerFactorA.toFixed(4)} (
                                        {(
                                            powerMetric.powerFactorA * 100
                                        ).toFixed(2)}
                                        %)
                                    </span>
                                </div>

                                <div className="mt-2 flex w-full items-center justify-center gap-6">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="text-4xl font-semibold text-slate-800 dark:text-slate-100">
                                            {powerMetric.powerFactorA.toFixed(
                                                2,
                                            )}
                                        </div>
                                        <div className="text-xs font-thin text-slate-600 dark:text-slate-300">
                                            Power Factor
                                        </div>
                                    </div>
                                    <div className="h-16 w-px bg-slate-300 dark:bg-slate-600/70" />
                                    <div className="flex flex-col items-center justify-center gap-1">
                                        <div
                                            className="relative grid h-24 w-24 place-items-center rounded-full"
                                            style={{
                                                background: `conic-gradient(#22d3ee ${phaseAnglePercent}%, rgba(51,65,85,0.55) ${phaseAnglePercent}% 100%)`,
                                            }}
                                        >
                                            <div className="grid h-18 w-18 place-items-center rounded-full bg-slate-100/95 ring-1 ring-slate-300 dark:bg-slate-900/95 dark:ring-slate-700/70">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-lg font-semibold text-slate-900 dark:text-cyan-100">
                                                        {phaseAngleDeg.toFixed(
                                                            1,
                                                        )}
                                                        °
                                                    </span>
                                                    <span className="text-[10px] text-slate-600 dark:text-cyan-200/85">
                                                        {phaseAngleRad.toFixed(
                                                            3,
                                                        )}{' '}
                                                        rad
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-xs font-thin text-slate-600 dark:text-slate-300">
                                            Angle Phase
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                        <div
                            className={
                                isTvFitActive ? 'contents' : 'flex flex-1'
                            }
                        >
                            <div
                                className={
                                    isTvFitActive
                                        ? 'col-span-3 row-start-2 min-w-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full'
                                        : 'w-full px-1'
                                }
                            >
                                <Card
                                    title="Triangle Power Factor"
                                    subtitle="Display Data as a Triangle Angle"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="h-full"
                                >
                                    <div className="h-full w-full">
                                        <AngleFromYAxis />
                                    </div>
                                </Card>
                            </div>
                            <div
                                className={
                                    isTvFitActive
                                        ? 'col-span-4 col-start-9 row-start-1 min-w-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full'
                                        : 'w-full'
                                }
                            >
                                <Card
                                    key="Frequency"
                                    title="Frequency"
                                    subtitle="Frequency Realtime"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={
                                        REVEAL_DELAYS_MS.powerKwh + 1 * 40
                                    }
                                    className="min-h-[270px]"
                                >
                                    <div className="flex min-h-[200px] w-full items-center justify-center">
                                        <div className="flex w-full flex-col items-center justify-center">
                                            <div className="relative flex w-full justify-center">
                                                <div className="frequency-electro-number bg-gradient-to-b from-sky-800 via-cyan-700 to-blue-700 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl lg:text-7xl dark:from-cyan-100 dark:via-slate-100 dark:to-slate-300">
                                                    22.0
                                                </div>
                                                <div className="absolute bottom-2 left-[calc(50%+4.4rem)] text-xs font-semibold tracking-[0.12em] text-cyan-700 uppercase dark:text-cyan-200/90">
                                                    Hz
                                                </div>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 dark:drop-shadow-[0_1px_1px_rgba(2,6,23,0.5)]">
                                                Latest Update WIB
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>
                    <div
                        data-tv-panel="phase-charts"
                        className={
                            isTvFitActive
                                ? 'contents'
                                : 'flex w-full flex-col gap-2 xl:flex-row xl:items-stretch'
                        }
                    >
                        <div
                            className={
                                isTvFitActive
                                    ? 'col-span-3 row-start-2 min-w-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full [&>div>div>div]:h-full'
                                    : 'flex w-full flex-col gap-2 xl:w-1/2'
                            }
                        >
                            <div className="">
                                <Card
                                    title="Voltage Three Phase"
                                    subtitle="Calculate Apparent, Active & Reactive Power"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="h-full"
                                >
                                    <PowerMetricThreePhaseChart
                                        apparentValue={
                                            powerMetric.apparentValue
                                        }
                                        activeValue={powerMetric.activeValue}
                                        reactiveValue={
                                            powerMetric.reactiveValue
                                        }
                                        apparentTrendData={
                                            powerMetric.apparentTrendData
                                        }
                                        activeTrendData={
                                            powerMetric.activeTrendData
                                        }
                                        reactiveTrendData={
                                            powerMetric.reactiveTrendData
                                        }
                                        latestTimeText={
                                            powerMetric.latestTimeText
                                        }
                                        phaseUnit="V"
                                        chartHeightClassName={
                                            isTvFitActive
                                                ? 'mt-1 h-[clamp(175px,21vh,225px)] w-full'
                                                : 'mt-2 h-[220px] w-full sm:h-[260px] xl:h-[320px]'
                                        }
                                    />
                                </Card>
                            </div>
                        </div>
                        <div
                            className={
                                isTvFitActive
                                    ? 'col-span-3 row-start-2 min-w-0 overflow-hidden [&>div]:h-full [&>div>div]:h-full [&>div>div>div]:h-full'
                                    : 'flex w-full flex-col xl:flex-1'
                            }
                        >
                            <div className="">
                                <Card
                                    title="Current Three Phase"
                                    subtitle="R, S, T phase in one shared axis"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="h-full"
                                >
                                    <PowerMetricThreePhaseChart
                                        apparentValue={
                                            powerMetric.apparentValue
                                        }
                                        activeValue={powerMetric.activeValue}
                                        reactiveValue={
                                            powerMetric.reactiveValue
                                        }
                                        apparentTrendData={
                                            powerMetric.apparentTrendData
                                        }
                                        activeTrendData={
                                            powerMetric.activeTrendData
                                        }
                                        reactiveTrendData={
                                            powerMetric.reactiveTrendData
                                        }
                                        latestTimeText={
                                            powerMetric.latestTimeText
                                        }
                                        phaseUnit="A"
                                        chartHeightClassName={
                                            isTvFitActive
                                                ? 'mt-1 h-[clamp(175px,21vh,225px)] w-full'
                                                : 'mt-2 h-[220px] w-full sm:h-[260px] xl:h-[320px]'
                                        }
                                    />
                                </Card>
                            </div>
                        </div>
                    </div>

                    <div
                        data-tv-panel="phase-metrics"
                        className={
                            isTvFitActive
                                ? 'col-span-12 row-start-3 min-h-0 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-[#2a2a2a] dark:bg-[#111111]'
                                : 'mt-2'
                        }
                    >
                        <div
                            className={
                                isTvFitActive
                                    ? 'grid h-full grid-cols-6 divide-x divide-slate-200 dark:divide-[#2a2a2a] [&>div]:h-full [&>div>div]:h-full'
                                    : 'grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3'
                            }
                        >
                            {rstMetricCards.map((card, index) => (
                                <Card
                                    key={card.key}
                                    title={card.title}
                                    subtitle={card.subtitle}
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={
                                        REVEAL_DELAYS_MS.powerKwh + index * 40
                                    }
                                    className={
                                        isTvFitActive
                                            ? 'h-full min-h-0 overflow-hidden rounded-none border-0 bg-transparent shadow-none'
                                            : 'min-h-[210px] sm:h-56'
                                    }
                                >
                                    <div
                                        className={`flex w-full items-center justify-center ${
                                            isTvFitActive
                                                ? 'h-[clamp(110px,14vh,150px)] min-h-0'
                                                : 'min-h-[130px] sm:min-h-[150px]'
                                        }`}
                                    >
                                        <div className="flex w-full flex-col items-center justify-center">
                                            <div className="flex items-end justify-center gap-1">
                                                <div className="frequency-electro-number bg-gradient-to-b from-sky-800 via-cyan-700 to-blue-700 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl lg:text-7xl dark:from-cyan-100 dark:via-slate-100 dark:to-slate-300">
                                                    {formatMetric(card.value)}
                                                </div>
                                                <div className="mb-1 text-xs font-semibold tracking-[0.12em] text-cyan-700 uppercase dark:text-cyan-200/90">
                                                    {card.unit}
                                                </div>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 dark:drop-shadow-[0_1px_1px_rgba(2,6,23,0.5)]">
                                                Latest Update{' '}
                                                {card.latestTimeText} WIB
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </MainLayouts>
    );
}
