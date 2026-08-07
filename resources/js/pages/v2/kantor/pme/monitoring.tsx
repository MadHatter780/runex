import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    Clock,
    Maximize2,
    Minimize2,
    Minus,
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
    MiniTrendChart,
    PowerMetricRealtimeChart,
} from './monitoring/charts';
import {
    HOURLY_KWH_ALERT_THRESHOLD,
    HOURLY_KWH_AXIS_TICKS,
    HOURLY_KWH_LAST_HOUR,
    REVEAL_DELAYS_MS,
    TIMELAPSE_COMPACT_MARKER_HOURS,
    TIMELAPSE_MARKER_HOURS,
} from './monitoring/constants';
import { useMonitoringDashboardData } from './monitoring/dashboard-data';
import {
    formatDurationMinutes,
    formatHourlyRangeLabel,
    formatHourlyTimeLabel,
    formatIdr,
    formatMetric,
    formatTimeMarker,
} from './monitoring/formatters';
import './monitoring/styles.css';

type MonitoringPageProps = {
    initialTopic: string;
    initialLokasiName?: string | null;
    initialLokasiSlug: string;
    initialMonitoringType?: string | null;
    initialHourlyKwhPeaks?: Array<{
        hour: number;
        value: number;
    }>;
};

export default function Monitoring({
    initialTopic,
    initialLokasiName,
    initialLokasiSlug,
    initialMonitoringType,
    initialHourlyKwhPeaks = [],
}: MonitoringPageProps) {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const {
        currentMetric,
        frequencyMetric,
        hourlyKwh,
        kwhMetric,
        mqttTopic,
        powerMetric,
        timeLapse,
        voltageMetric,
    } = useMonitoringDashboardData(
        initialTopic,
        initialLokasiSlug,
        initialHourlyKwhPeaks,
    );
    const frequencyDisplayValue = formatMetric(frequencyMetric.value);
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

    return (
        <MainLayouts fullscreen={isFullscreen} optional="relative z-0">
            <div
                className={`monitoring-page px-2 pt-2 sm:px-4 ${
                    isFullscreen ? 'min-h-screen pb-4' : ''
                }`}
            >
                <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="group fixed right-5 bottom-5 z-[9999] inline-flex items-center gap-3 rounded-full border border-slate-200/90 bg-white/95 px-3 py-2 text-sm font-semibold text-slate-800 shadow-[0_18px_48px_rgba(15,23,42,0.14)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-cyan-200 hover:bg-cyan-50 hover:text-slate-950 hover:shadow-[0_22px_56px_rgba(8,145,178,0.18)] dark:border-[#2f3542] dark:bg-[#181b1f]/92 dark:text-[#f4f5f8] dark:shadow-[0_18px_52px_rgba(0,0,0,0.5)] dark:hover:border-cyan-400/45 dark:hover:bg-[#20242b]"
                    aria-label={
                        isFullscreen
                            ? 'Keluar dari fullscreen monitoring'
                            : 'Buka fullscreen monitoring'
                    }
                    title={
                        isFullscreen
                            ? 'Keluar fullscreen'
                            : 'Fullscreen monitoring'
                    }
                >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500 text-white shadow-lg shadow-cyan-500/25 transition group-hover:bg-cyan-600 dark:bg-cyan-400 dark:text-slate-950 dark:shadow-cyan-500/20 dark:group-hover:bg-cyan-300">
                        {isFullscreen ? (
                            <Minimize2 size={16} />
                        ) : (
                            <Maximize2 size={16} />
                        )}
                    </span>
                    <span className="flex flex-col items-start pr-1 leading-none">
                        <span>
                            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                        </span>
                        <span className="mt-1 text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
                            Monitoring view
                        </span>
                    </span>
                </button>
                <div className="mb-2">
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
                                <span>Sekarang {timeLapse.nowText} WIB</span>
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
                                    {TIMELAPSE_MARKER_HOURS.slice(1, -1).map(
                                        (markerHour) => (
                                            <div
                                                key={`timelapse-grid-${markerHour}`}
                                                className="absolute top-0 h-full w-px bg-emerald-900/15"
                                                style={{
                                                    left: `${(markerHour / 24) * 100}%`,
                                                }}
                                            />
                                        ),
                                    )}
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
                                    Last Data {timeLapse.mqttLatestTimeText} WIB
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
                                            {formatTimeMarker(markerHour)} WIB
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
                                Tick per 3 jam untuk monitoring progres harian.
                            </div>
                        </div>
                    </Card>
                </div>
                <div className="flex w-full flex-col gap-2 xl:flex-row xl:items-stretch">
                    <div className="flex w-full flex-col gap-2 xl:w-1/2">
                        <Card
                            title="Power KWH"
                            subtitle="Realtime Power KWH"
                            logo={<Activity size={15} className="mt-1" />}
                            fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                        >
                            <div className="-mt-1 flex w-full items-end gap-x-4">
                                <div className="relative flex-1">
                                    <div className="flex w-full items-center justify-between">
                                        <div className="">
                                            <div className="mt-2 flex gap-x-1 text-base font-semibold text-slate-700">
                                                <div>
                                                    {formatMetric(
                                                        kwhMetric.value,
                                                    )}{' '}
                                                    kWh
                                                </div>
                                                <div
                                                    className={
                                                        kwhMetric.deltaColorClass
                                                    }
                                                >
                                                    {kwhMetric.deltaText}
                                                </div>
                                            </div>
                                            <div className="-mt-0.5 flex items-center gap-2 text-xs font-thin">
                                                <span>
                                                    Latest Update{' '}
                                                    {kwhMetric.latestTimeText}{' '}
                                                    WIB
                                                </span>
                                            </div>
                                        </div>
                                        <div
                                            className={`mt-2 flex h-10 w-10 items-center justify-center rounded-full border ${kwhMetric.trendIndicatorClass}`}
                                        >
                                            {kwhMetric.trendState === 'up' ? (
                                                <ArrowUpRight
                                                    size={18}
                                                    strokeWidth={2.4}
                                                />
                                            ) : kwhMetric.trendState ===
                                              'down' ? (
                                                <ArrowDownRight
                                                    size={18}
                                                    strokeWidth={2.4}
                                                />
                                            ) : (
                                                <Minus
                                                    size={18}
                                                    strokeWidth={2.4}
                                                />
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-2">
                                        {' '}
                                        <MiniTrendChart
                                            accentColor={
                                                kwhMetric.chartAccentColor
                                            }
                                            data={kwhMetric.trendData}
                                            heightClassName="h-[220px] sm:h-[260px] xl:h-[300px]"
                                            showAxes
                                            unit="kWh"
                                            enableTooltip
                                        />
                                    </div>
                                </div>
                            </div>
                        </Card>
                        <div className="xl:min-h-[620px]">
                            <Card
                                title="Power"
                                subtitle="Calculate Apparent, Active & Reactive Power"
                                logo={<Activity size={15} className="mt-1" />}
                                fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                className="h-full"
                            >
                                <PowerMetricRealtimeChart
                                    apparentValue={powerMetric.apparentValue}
                                    activeValue={powerMetric.activeValue}
                                    reactiveValue={powerMetric.reactiveValue}
                                    apparentTrendData={
                                        powerMetric.apparentTrendData
                                    }
                                    activeTrendData={
                                        powerMetric.activeTrendData
                                    }
                                    reactiveTrendData={
                                        powerMetric.reactiveTrendData
                                    }
                                    latestTimeText={powerMetric.latestTimeText}
                                />
                            </Card>
                        </div>
                    </div>
                    <div className="flex w-full flex-col xl:flex-1">
                        <div className="flex w-full flex-col gap-2 lg:flex-row">
                            <div className="w-full">
                                <Card
                                    title="Current"
                                    subtitle="Realtime Current"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.current}
                                >
                                    <div className="-mt-1 flex w-full items-end gap-x-4">
                                        <div className="relative flex-1">
                                            <div className="absolute flex w-full items-center justify-between">
                                                <div>
                                                    <div className="mt-2 flex gap-x-1 text-base font-semibold text-slate-700">
                                                        <div>
                                                            {formatMetric(
                                                                currentMetric.value,
                                                            )}{' '}
                                                            Amp
                                                        </div>
                                                        <div
                                                            className={
                                                                currentMetric.deltaColorClass
                                                            }
                                                        >
                                                            {
                                                                currentMetric.deltaText
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="-mt-0.5 flex items-center gap-2 text-xs font-thin">
                                                        <span>
                                                            Latest Update{' '}
                                                            {
                                                                currentMetric.latestTimeText
                                                            }{' '}
                                                            WIB
                                                        </span>
                                                    </div>
                                                </div>
                                                <div
                                                    className={`mt-2 flex h-10 w-10 items-center justify-center rounded-full border ${currentMetric.trendIndicatorClass}`}
                                                >
                                                    {currentMetric.trendState ===
                                                    'up' ? (
                                                        <ArrowUpRight
                                                            size={18}
                                                            strokeWidth={2.4}
                                                        />
                                                    ) : currentMetric.trendState ===
                                                      'down' ? (
                                                        <ArrowDownRight
                                                            size={18}
                                                            strokeWidth={2.4}
                                                        />
                                                    ) : (
                                                        <Minus
                                                            size={18}
                                                            strokeWidth={2.4}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                            <MiniTrendChart
                                                accentColor={
                                                    currentMetric.chartAccentColor
                                                }
                                                data={currentMetric.trendData}
                                                heightClassName="h-[180px] sm:h-[200px]"
                                                chartMarginTop={52}
                                                unit="Amp"
                                                enableTooltip
                                            />
                                        </div>
                                    </div>
                                </Card>
                            </div>
                            <div className="w-full">
                                <Card
                                    title="Voltage"
                                    subtitle="Realtime Voltage"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.voltage}
                                >
                                    <div className="-mt-1 flex w-full items-end gap-x-4">
                                        <div className="relative flex-1">
                                            <div className="absolute flex w-full items-center justify-between">
                                                <div>
                                                    <div className="mt-2 flex gap-x-1 text-base font-semibold text-slate-700">
                                                        <div>
                                                            {formatMetric(
                                                                voltageMetric.value,
                                                            )}{' '}
                                                            Volt
                                                        </div>
                                                        <div
                                                            className={
                                                                voltageMetric.deltaColorClass
                                                            }
                                                        >
                                                            {
                                                                voltageMetric.deltaText
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="-mt-0.5 flex items-center gap-2 text-xs font-thin">
                                                        <span>
                                                            Latest Update{' '}
                                                            {
                                                                voltageMetric.latestTimeText
                                                            }{' '}
                                                            WIB
                                                        </span>
                                                    </div>
                                                </div>
                                                <div
                                                    className={`mt-2 flex h-10 w-10 items-center justify-center rounded-full border ${voltageMetric.trendIndicatorClass}`}
                                                >
                                                    {voltageMetric.trendState ===
                                                    'up' ? (
                                                        <ArrowUpRight
                                                            size={18}
                                                            strokeWidth={2.4}
                                                        />
                                                    ) : voltageMetric.trendState ===
                                                      'down' ? (
                                                        <ArrowDownRight
                                                            size={18}
                                                            strokeWidth={2.4}
                                                        />
                                                    ) : (
                                                        <Minus
                                                            size={18}
                                                            strokeWidth={2.4}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                            <MiniTrendChart
                                                accentColor={
                                                    voltageMetric.chartAccentColor
                                                }
                                                data={voltageMetric.trendData}
                                                heightClassName="h-[180px] sm:h-[200px]"
                                                chartMarginTop={52}
                                                unit="Volt"
                                                enableTooltip
                                                domainPaddingRatio={0.0005}
                                                domainSpreadRatio={0.04}
                                                domainMinPadding={0.02}
                                                clampMinToZero={false}
                                                minDomainRangeRatio={0.02}
                                                minDomainRangeFloor={1.8}
                                            />
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                        <div className="pt-2 pb-1">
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
                        <div className="mt-2 grid w-full grid-cols-1 gap-2 md:grid-cols-2">
                            <div className="w-full">
                                <Card
                                    title="Frequency"
                                    subtitle="Realtime Frequency"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="min-h-[210px] sm:h-56"
                                >
                                    <div className="flex min-h-[130px] w-full items-center justify-center sm:min-h-[150px]">
                                        <div className="flex w-full flex-col items-center justify-center">
                                            <div className="flex items-end justify-center gap-1">
                                                <div className="frequency-electro-number bg-gradient-to-b from-sky-800 via-cyan-700 to-blue-700 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl lg:text-7xl dark:from-cyan-100 dark:via-slate-100 dark:to-slate-300">
                                                    {frequencyDisplayValue}
                                                </div>
                                                <div className="mb-1 text-xs font-semibold tracking-[0.12em] text-cyan-700 uppercase dark:text-cyan-200/90">
                                                    Hz
                                                </div>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 dark:drop-shadow-[0_1px_1px_rgba(2,6,23,0.5)]">
                                                Latest Update{' '}
                                                {frequencyMetric.latestTimeText}{' '}
                                                WIB
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                            <div className="w-full">
                                <Card
                                    title="Apparent Value"
                                    subtitle="Realtime Apparent Value"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="min-h-[210px] sm:h-56"
                                >
                                    <div className="flex min-h-[130px] w-full items-center justify-center sm:min-h-[150px]">
                                        <div className="flex w-full flex-col items-center justify-center">
                                            <div className="flex items-end justify-center gap-1">
                                                <div className="frequency-electro-number bg-gradient-to-b from-sky-800 via-cyan-700 to-blue-700 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl lg:text-7xl dark:from-cyan-100 dark:via-slate-100 dark:to-slate-300">
                                                    {formatMetric(
                                                        powerMetric.apparentValue,
                                                    )}
                                                </div>
                                                <div className="mb-1 text-xs font-semibold tracking-[0.12em] text-cyan-700 uppercase dark:text-cyan-200/90">
                                                    VA
                                                </div>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 dark:drop-shadow-[0_1px_1px_rgba(2,6,23,0.5)]">
                                                Latest Update{' '}
                                                {powerMetric.latestTimeText} WIB
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                            <div className="w-full">
                                <Card
                                    title="Active Value"
                                    subtitle="Realtime Active Value"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="min-h-[210px] sm:h-56"
                                >
                                    <div className="flex min-h-[130px] w-full items-center justify-center sm:min-h-[150px]">
                                        <div className="flex w-full flex-col items-center justify-center">
                                            <div className="flex items-end justify-center gap-1">
                                                <div className="frequency-electro-number bg-gradient-to-b from-sky-800 via-cyan-700 to-blue-700 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl lg:text-7xl dark:from-cyan-100 dark:via-slate-100 dark:to-slate-300">
                                                    {formatMetric(
                                                        powerMetric.activeValue,
                                                    )}
                                                </div>
                                                <div className="mb-1 text-xs font-semibold tracking-[0.12em] text-cyan-700 uppercase dark:text-cyan-200/90">
                                                    W
                                                </div>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 dark:drop-shadow-[0_1px_1px_rgba(2,6,23,0.5)]">
                                                Latest Update{' '}
                                                {powerMetric.latestTimeText} WIB
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                            <div className="w-full">
                                <Card
                                    title="Reactive Value"
                                    subtitle="Realtime Reactive Value"
                                    logo={
                                        <Activity size={15} className="mt-1" />
                                    }
                                    fadeUpDelayMs={REVEAL_DELAYS_MS.powerKwh}
                                    className="min-h-[210px] sm:h-56"
                                >
                                    <div className="flex min-h-[130px] w-full items-center justify-center sm:min-h-[150px]">
                                        <div className="flex w-full flex-col items-center justify-center">
                                            <div className="flex items-end justify-center gap-1">
                                                <div className="frequency-electro-number bg-gradient-to-b from-sky-800 via-cyan-700 to-blue-700 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl lg:text-7xl dark:from-cyan-100 dark:via-slate-100 dark:to-slate-300">
                                                    {formatMetric(
                                                        powerMetric.reactiveValue,
                                                    )}
                                                </div>
                                                <div className="mb-1 text-xs font-semibold tracking-[0.12em] text-cyan-700 uppercase dark:text-cyan-200/90">
                                                    VAR
                                                </div>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 dark:drop-shadow-[0_1px_1px_rgba(2,6,23,0.5)]">
                                                Latest Update{' '}
                                                {powerMetric.latestTimeText} WIB
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="-mt-3 w-full">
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
                                        Timeline realisasi kWh harian per jam
                                        (peak dari sensor kwh_total).
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                        {hourlyKwh.isDataEmpty
                                            ? 'Data lokasi ini belum terisi.'
                                            : 'Data jam yang belum ada bacaan akan ditampilkan kosong.'}
                                    </div>
                                </div>
                                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold text-cyan-700">
                                    Realtime jam {hourlyKwh.realtimeHourText}{' '}
                                    WIB
                                </div>
                            </div>

                            <div className="h-[240px] w-full sm:h-[290px]">
                                <ResponsiveContainer width="100%" height="100%">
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
                                            domain={[0, HOURLY_KWH_LAST_HOUR]}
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
                                            x={hourlyKwh.realtimeHourPosition}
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
                                        Terisi {hourlyKwh.filledHourSlots}/24
                                        slot jam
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
                                        {hourlyKwh.remainingHourSlots} slot jam
                                    </div>
                                </div>
                                <div className="rounded-lg border border-slate-200 bg-white/60 px-3 py-2">
                                    <div className="tracking-[0.12em] text-slate-500 uppercase">
                                        Estimasi Biaya Jam Ini
                                    </div>
                                    <div className="mt-1 font-semibold text-slate-700">
                                        {formatIdr(hourlyKwh.dummyRealtimeCost)}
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
                                    {formatMetric(hourlyKwh.dummyDailyTotalKwh)}{' '}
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
                                    {formatMetric(HOURLY_KWH_ALERT_THRESHOLD)}{' '}
                                    kWh
                                </span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayouts>
    );
}
