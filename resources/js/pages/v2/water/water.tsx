import MainLayouts from '@/pages/v2/layouts/main-layouts';
import { Clock, Droplets } from 'lucide-react';
import { useState } from 'react';
import Card from '../component/card';
import {
    REVEAL_DELAYS_MS,
    TIMELAPSE_COMPACT_MARKER_HOURS,
    TIMELAPSE_MARKER_HOURS,
} from '../kantor/pme/monitoring/constants';
import { useMonitoringDashboardData } from '../kantor/pme/monitoring/dashboard-data';
import {
    formatDurationMinutes,
    formatTimeMarker,
} from '../kantor/pme/monitoring/formatters';
import '../kantor/pme/monitoring/styles.css';

type MonitoringPageProps = {
    initialTopic?: string;
    initialLokasiName?: string | null;
    initialLokasiSlug?: string;
    initialMonitoringType?: string | null;
    initialHourlyKwhPeaks?: Array<{
        hour: number;
        value: number;
    }>;
};

export default function Monitoring({
    initialTopic = '',
    initialLokasiName,
    initialLokasiSlug = '',
    initialMonitoringType,
    initialHourlyKwhPeaks = [],
}: MonitoringPageProps) {
    const { mqttTopic, timeLapse } = useMonitoringDashboardData(
        initialTopic,
        initialLokasiSlug,
        initialHourlyKwhPeaks,
    );
    const [tankLevelPercent, setTankLevelPercent] = useState(68);
    const tankStatus =
        tankLevelPercent >= 85
            ? 'Hampir Penuh'
            : tankLevelPercent <= 25
              ? 'Level Rendah'
              : 'Mengisi Stabil';

    return (
        <MainLayouts optional="relative z-0">
            <div className="monitoring-page mb-2 px-2 pt-2 sm:px-4">
                <Card
                    title="Time Lapse"
                    subtitle="Data perangkat diperbarui otomatis"
                    logo={<Clock size={15} className="mt-1" />}
                    fadeUpDelayMs={REVEAL_DELAYS_MS.timeLapse}
                >
                    <div className="mt-2 w-full">
                        <div className="mb-2 text-[11px] tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                            {initialLokasiName
                                ? `Lokasi: ${initialLokasiName} - `
                                : ''}
                            {initialMonitoringType
                                ? `Tipe: ${initialMonitoringType} - `
                                : ''}
                            Topic aktif: {mqttTopic || '-'}
                        </div>
                        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                            <span>Sekarang {timeLapse.nowText} WIB</span>
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                                {timeLapse.progressPercent.toFixed(2)}%
                            </span>
                        </div>
                        <div className="relative h-16 w-full rounded-lg border border-slate-300 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-950/80 dark:shadow-slate-950/20">
                            <div className="relative h-full w-full overflow-hidden rounded-md bg-[#4ade80]/35 dark:bg-emerald-500/20">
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
                                            className="absolute top-0 h-full w-px bg-emerald-900/15 dark:bg-emerald-200/10"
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
                        <div className="mt-1 flex flex-col gap-1 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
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
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-sky-500" />
                                Marker sekarang
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-amber-500" />
                                Marker data terakhir
                            </span>
                        </div>
                        <div className="mt-1 hidden grid-cols-9 gap-0 text-[10px] text-slate-500 sm:grid dark:text-slate-400">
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
                        <div className="mt-1 grid grid-cols-5 gap-0 text-[10px] text-slate-500 sm:hidden dark:text-slate-400">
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
                        <div className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                            Tick per 3 jam untuk monitoring progres harian.
                        </div>
                    </div>
                </Card>

                <div className="mt-2">
                    <Card
                        title="Water Tank"
                        subtitle="Simulasi level air dalam tangki 2D"
                        logo={<Droplets size={15} className="mt-1" />}
                        fadeUpDelayMs={REVEAL_DELAYS_MS.timeLapse + 80}
                    >
                        <div className="">
                            <div className="flex min-h-[300px] items-center rounded-lg border border-slate-200 bg-sky-50/60 p-4 dark:border-slate-700 dark:bg-slate-950/50">
                                <div className="water-tank-scene">
                                    <div className="water-tank-pipe water-tank-pipe-in" />
                                    <div className="water-tank-pipe water-tank-pipe-out" />

                                    <div className="water-tank-shell">
                                        <div className="water-tank-glass" />

                                        <div
                                            className="water-tank-fill"
                                            style={{
                                                height: `${tankLevelPercent}%`,
                                            }}
                                        >
                                            <div className="water-tank-wave water-tank-wave-back" />
                                            <div className="water-tank-wave water-tank-wave-front" />
                                        </div>

                                        <div className="water-tank-percent">
                                            {tankLevelPercent}%
                                        </div>
                                    </div>

                                    <div className="water-tank-base" />
                                </div>
                            </div>

                            <div className="grid gap-3 text-xs">
                                <div className="rounded-lg border border-slate-200 bg-white/70 px-3 py-3 dark:border-slate-700 dark:bg-slate-900/70">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                            Level Air
                                        </div>
                                        <div className="font-semibold text-sky-700 dark:text-sky-200">
                                            {tankLevelPercent}%
                                        </div>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="1"
                                        value={tankLevelPercent}
                                        onChange={(event) =>
                                            setTankLevelPercent(
                                                Number(event.target.value),
                                            )
                                        }
                                        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-sky-500 outline-none dark:bg-slate-700"
                                        aria-label="Atur volume air"
                                    />
                                    <div className="mt-2 flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
                                        <span>0%</span>
                                        <span>50%</span>
                                        <span>100%</span>
                                    </div>
                                </div>
                                <div className="rounded-lg border border-slate-200 bg-white/70 px-3 py-3 dark:border-slate-700 dark:bg-slate-900/70">
                                    <div className="tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                        Status
                                    </div>
                                    <div className="mt-1 font-semibold text-emerald-700 dark:text-emerald-200">
                                        {tankStatus}
                                    </div>
                                </div>
                                <div className="rounded-lg border border-slate-200 bg-white/70 px-3 py-3 dark:border-slate-700 dark:bg-slate-900/70">
                                    <div className="tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                        Animasi
                                    </div>
                                    <div className="mt-1 text-slate-700 dark:text-slate-200">
                                        Wave bergerak dan level air berosilasi
                                        halus.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayouts>
    );
}
