import { router } from '@inertiajs/react';
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    FileSpreadsheet,
    FileText,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import MainLayouts from '@/pages/v2/layouts/main-layouts';

type HistoryPageProps = {
    headerName?: string;
    lokasiName?: string | null;
    lokasiSlug?: string | null;
    filters?: {
        start_date?: string | null;
        end_date?: string | null;
        detail_level?: 'jam' | 'hari' | null;
    };
    showData?: boolean;
    tableData?: HistoryTablePayload | null;
};

type HistoryKwhPoint = {
    label: string;
    values: Record<string, number | null>;
};

type HistoryTableRow = {
    measured_at: string;
    values: Record<string, number | null>;
};

type HistoryTablePayload = {
    columns: string[];
    units: Record<string, string>;
    data: HistoryTableRow[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
};

const CHART_COLORS = [
    '#22d3ee',
    '#f59e0b',
    '#a78bfa',
    '#34d399',
    '#f87171',
    '#60a5fa',
    '#f472b6',
    '#facc15',
];

const DEFAULT_PARAMETER_UNITS: Record<string, string> = {
    kwh_total: 'kWh',
    frequency: 'Hz',
    voltageA: 'V',
    currentA: 'A',
    powerA: 'W',
    apparentPowerA: 'VA',
    reactivePowerA: 'VAR',
    powerFactorA: 'PF',
};

const EXPORT_OPTIONS = [
    {
        key: 'csv',
        label: 'Export CSV',
        description: 'Format ringan untuk analisis cepat.',
        icon: FileText,
        tone: 'from-cyan-500/25 to-blue-500/10',
        border: 'border-cyan-400/40 dark:border-cyan-400/30',
    },
    {
        key: 'excel',
        label: 'Export Excel',
        description: 'Buka langsung di Microsoft Excel.',
        icon: FileSpreadsheet,
        tone: 'from-emerald-500/25 to-teal-500/10',
        border: 'border-emerald-400/40 dark:border-emerald-400/30',
    },
] as const;
type ExportFormat = (typeof EXPORT_OPTIONS)[number]['key'];

export default function History({
    headerName = 'History',
    lokasiName,
    lokasiSlug,
    filters,
    showData = false,
    tableData,
}: HistoryPageProps) {
    const [startDate, setStartDate] = useState(filters?.start_date ?? '');
    const [endDate, setEndDate] = useState(filters?.end_date ?? '');
    const [detailLevel, setDetailLevel] = useState<'jam' | 'hari'>(
        filters?.detail_level === 'hari' ? 'hari' : 'jam',
    );
    const [pickerTarget, setPickerTarget] = useState<'start' | 'end' | null>(
        null,
    );
    const hasFilledDateRange = startDate !== '' && endDate !== '';
    const isDateOrderValid =
        !hasFilledDateRange ||
        parseIsoDate(startDate).getTime() <= parseIsoDate(endDate).getTime();
    const rangeSpanDays = getRangeSpanDays(startDate, endDate);
    const allowedDetailLevels = getAllowedDetailLevels(rangeSpanDays);
    const canApplyFilter = hasFilledDateRange && isDateOrderValid;
    const [kwhChartData, setKwhChartData] = useState<HistoryKwhPoint[]>([]);
    const [isChartLoading, setIsChartLoading] = useState(false);
    const [chartErrorMessage, setChartErrorMessage] = useState<string | null>(
        null,
    );
    const [chartAvailableParameters, setChartAvailableParameters] = useState<
        string[]
    >([]);
    const [chartSelectedParameters, setChartSelectedParameters] = useState<
        string[]
    >(['kwh_total']);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [preferredExportFormat, setPreferredExportFormat] =
        useState<ExportFormat>('csv');
    const [selectedExportParameter, setSelectedExportParameter] =
        useState('kwh_total');
    const [exportStartDate, setExportStartDate] = useState(
        filters?.start_date ?? formatIsoDate(new Date()),
    );
    const [exportEndDate, setExportEndDate] = useState(
        filters?.end_date ?? formatIsoDate(new Date()),
    );
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof document === 'undefined') {
            return false;
        }

        return document.documentElement.classList.contains('dark');
    });
    const tableRows = tableData?.data ?? [];
    const tableMeta = tableData?.meta ?? null;
    const parameterUnits = useMemo(() => {
        const mergedUnits = { ...DEFAULT_PARAMETER_UNITS };
        const apiUnits = tableData?.units ?? {};

        for (const [parameter, unit] of Object.entries(apiUnits)) {
            const normalizedUnit = unit.trim();
            if (normalizedUnit !== '') {
                mergedUnits[parameter] = normalizedUnit;
            }
        }

        return mergedUnits;
    }, [tableData?.units]);
    const chartPalette = useMemo(
        () =>
            isDarkMode
                ? {
                      gridStroke: '#64748b',
                      axisStroke: '#475569',
                      tickColor: '#cbd5e1',
                      tooltipBackground: '#0f172a',
                      tooltipBorder: '#334155',
                      tooltipText: '#e2e8f0',
                  }
                : {
                      gridStroke: '#94a3b8',
                      axisStroke: '#cbd5e1',
                      tickColor: '#1e293b',
                      tooltipBackground: '#ffffff',
                      tooltipBorder: '#cbd5e1',
                      tooltipText: '#0f172a',
                  },
        [isDarkMode],
    );
    const exportParameterOptions = useMemo(() => {
        if (chartAvailableParameters.length > 0) {
            return chartAvailableParameters;
        }

        return tableData?.columns ?? [];
    }, [chartAvailableParameters, tableData?.columns]);

    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        const root = document.documentElement;
        const updateDarkModeState = () => {
            setIsDarkMode(root.classList.contains('dark'));
        };
        const observer = new MutationObserver(() => {
            updateDarkModeState();
        });

        updateDarkModeState();
        observer.observe(root, {
            attributes: true,
            attributeFilter: ['class'],
        });

        return () => {
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        if (!allowedDetailLevels.includes(detailLevel)) {
            setDetailLevel(allowedDetailLevels[0]);
        }
    }, [allowedDetailLevels, detailLevel]);

    useEffect(() => {
        if (!lokasiSlug || !showData || !canApplyFilter) {
            setKwhChartData([]);
            setChartErrorMessage(null);
            setIsChartLoading(false);
            return;
        }

        let isCancelled = false;
        const fetchChartData = async () => {
            setIsChartLoading(true);
            setChartErrorMessage(null);

            try {
                const query = new URLSearchParams({
                    start_date: startDate,
                    end_date: endDate,
                    detail_level: detailLevel,
                    parameters: chartSelectedParameters.join(','),
                });
                const response = await fetch(
                    `/api/history/${encodeURIComponent(lokasiSlug)}/kwh-chart?${query.toString()}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        credentials: 'same-origin',
                        cache: 'no-store',
                    },
                );

                if (!response.ok) {
                    const errorPayload = (await response
                        .json()
                        .catch(() => null)) as { message?: string } | null;
                    const message =
                        errorPayload?.message?.trim() !== ''
                            ? errorPayload?.message
                            : `HTTP ${response.status}`;
                    throw new Error(message);
                }

                const payload = (await response.json()) as {
                    data?: HistoryKwhPoint[];
                    parameters?: {
                        available?: string[];
                        selected?: string[];
                    };
                };

                if (!isCancelled) {
                    setKwhChartData(
                        Array.isArray(payload.data) ? payload.data : [],
                    );
                    setChartAvailableParameters(
                        Array.isArray(payload.parameters?.available)
                            ? payload.parameters.available
                            : [],
                    );
                }
            } catch (error) {
                if (!isCancelled) {
                    const fallbackMessage =
                        'Gagal mengambil data chart KWH dari API.';
                    setChartErrorMessage(
                        error instanceof Error && error.message.trim() !== ''
                            ? `${fallbackMessage} (${error.message})`
                            : fallbackMessage,
                    );
                    setKwhChartData([]);
                    setChartAvailableParameters([]);
                }
            } finally {
                if (!isCancelled) {
                    setIsChartLoading(false);
                }
            }
        };

        void fetchChartData();

        return () => {
            isCancelled = true;
        };
    }, [
        canApplyFilter,
        chartSelectedParameters,
        detailLevel,
        endDate,
        lokasiSlug,
        showData,
        startDate,
    ]);

    useEffect(() => {
        if (chartAvailableParameters.length === 0) {
            return;
        }

        setChartSelectedParameters((previous) => {
            const filtered = previous.filter((parameter) =>
                chartAvailableParameters.includes(parameter),
            );

            if (
                filtered.length > 0 &&
                filtered.length === previous.length &&
                filtered.every((value, index) => value === previous[index])
            ) {
                return previous;
            }

            if (filtered.length > 0) {
                return filtered;
            }

            if (previous[0] === chartAvailableParameters[0]) {
                return previous;
            }

            return [chartAvailableParameters[0]];
        });
    }, [chartAvailableParameters]);

    useEffect(() => {
        if (exportParameterOptions.length === 0) {
            return;
        }

        if (exportParameterOptions.includes(selectedExportParameter)) {
            return;
        }

        if (exportParameterOptions.includes('kwh_total')) {
            setSelectedExportParameter('kwh_total');
            return;
        }

        setSelectedExportParameter(exportParameterOptions[0]);
    }, [exportParameterOptions, selectedExportParameter]);

    const toggleChartParameter = (parameter: string) => {
        setChartSelectedParameters((previous) => {
            if (previous.includes(parameter)) {
                if (previous.length <= 1) {
                    return previous;
                }

                return previous.filter((item) => item !== parameter);
            }

            return [...previous, parameter];
        });
    };

    const isExportDateOrderValid =
        isIsoDate(exportStartDate) &&
        isIsoDate(exportEndDate) &&
        parseIsoDate(exportStartDate).getTime() <=
            parseIsoDate(exportEndDate).getTime();

    const applyFilter = () => {
        if (!lokasiSlug || !canApplyFilter) {
            return;
        }

        router.get(
            `/history/${encodeURIComponent(lokasiSlug)}`,
            {
                start_date: startDate,
                end_date: endDate,
                detail_level: detailLevel,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const goToPage = (page: number) => {
        if (!lokasiSlug || !canApplyFilter || page < 1) {
            return;
        }

        router.get(
            `/history/${encodeURIComponent(lokasiSlug)}`,
            {
                start_date: startDate,
                end_date: endDate,
                detail_level: detailLevel,
                page,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const resetFilter = () => {
        if (!lokasiSlug) {
            return;
        }

        setStartDate('');
        setEndDate('');
        setDetailLevel('jam');
        router.get(
            `/history/${encodeURIComponent(lokasiSlug)}`,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const openExportModal = (format: ExportFormat) => {
        if (!lokasiSlug) {
            return;
        }

        setExportStartDate(
            startDate !== '' ? startDate : formatIsoDate(new Date()),
        );
        setExportEndDate(endDate !== '' ? endDate : formatIsoDate(new Date()));
        setPreferredExportFormat(format);
        setIsExportModalOpen(true);
    };

    const downloadExport = (format: ExportFormat) => {
        if (!lokasiSlug || !isExportDateOrderValid) {
            return;
        }

        const query = new URLSearchParams({
            start_date: exportStartDate,
            end_date: exportEndDate,
            format,
        });
        if (selectedExportParameter.trim() !== '') {
            query.set('parameters', selectedExportParameter);
        }

        window.location.href = `/api/history/${encodeURIComponent(lokasiSlug)}/export?${query.toString()}`;
        setIsExportModalOpen(false);
    };

    return (
        <MainLayouts optional="relative z-0">
            <main className="px-3 py-3 sm:px-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100">
                    <h1 className="text-lg font-semibold">{headerName}</h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Lokasi: {lokasiName ?? '-'}
                    </p>
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                        {EXPORT_OPTIONS.map((option) => {
                            const Icon = option.icon;
                            return (
                                <Button
                                    key={option.key}
                                    type="button"
                                    onClick={() => openExportModal(option.key)}
                                    disabled={!lokasiSlug}
                                    className={`h-auto flex-col items-start gap-3 rounded-2xl border bg-gradient-to-br px-4 py-4 text-left text-slate-800 transition hover:-translate-y-0.5 hover:shadow-lg dark:text-slate-100 ${option.border} ${option.tone}`}
                                >
                                    <div className="flex w-full items-start justify-between">
                                        <div className="flex items-center gap-2">
                                            <img
                                                src="/runex.svg"
                                                alt="RUNEX"
                                                className="h-6 w-6 rounded-md border border-white/20 bg-slate-900/30 p-0.5"
                                            />
                                            <span className="text-sm font-semibold">
                                                {option.label}
                                            </span>
                                        </div>
                                        <Icon className="h-5 w-5 opacity-90" />
                                    </div>
                                    <div className="text-xs text-slate-600 dark:text-slate-300">
                                        {option.description}
                                    </div>
                                </Button>
                            );
                        })}
                    </div>

                    <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800/90 dark:bg-slate-900/70">
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500 uppercase dark:text-slate-400">
                                Tanggal Mulai
                            </label>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPickerTarget('start')}
                                className="w-full justify-between border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
                            >
                                {formatDateLabel(startDate)}
                                <CalendarDays className="h-4 w-4 opacity-70" />
                            </Button>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500 uppercase dark:text-slate-400">
                                Tanggal Akhir
                            </label>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPickerTarget('end')}
                                className="w-full justify-between border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
                            >
                                {formatDateLabel(endDate)}
                                <CalendarDays className="h-4 w-4 opacity-70" />
                            </Button>
                        </div>
                        <div className="flex items-end gap-2 sm:col-span-2 lg:justify-end">
                            <Button
                                type="button"
                                onClick={applyFilter}
                                disabled={!canApplyFilter}
                                className="bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                            >
                                Terapkan Filter
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetFilter}
                                className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Reset
                            </Button>
                        </div>
                    </div>

                    {!isDateOrderValid ? (
                        <div className="mt-3 rounded-xl border border-rose-300/70 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-200">
                            Tanggal akhir harus sama atau setelah tanggal mulai.
                        </div>
                    ) : null}

                    {hasFilledDateRange ? (
                        <div className="mt-3 rounded-xl border border-sky-300/70 bg-sky-50 p-3 text-sm text-sky-700 dark:border-sky-700/40 dark:bg-sky-500/10 dark:text-sky-200">
                            <div className="mb-2 text-xs text-sky-600 dark:text-sky-200/90">
                                {rangeSpanDays === 1
                                    ? 'Pengaturan ini khusus untuk chart. Rentang 1 hari: pilihannya hanya Jam.'
                                    : rangeSpanDays === 2
                                      ? 'Pengaturan ini khusus untuk chart. Rentang 2 hari: pilih Jam atau Hari.'
                                      : 'Pengaturan ini khusus untuk chart. Rentang > 2 hari: otomatis Hari.'}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {allowedDetailLevels.includes('jam') ? (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDetailLevel('jam')}
                                        className={
                                            detailLevel === 'jam'
                                                ? 'border-cyan-300 bg-cyan-300 text-slate-950 hover:bg-cyan-200'
                                                : 'border-cyan-200/70 bg-transparent text-cyan-100 hover:bg-cyan-400/20'
                                        }
                                    >
                                        Detail Jam
                                    </Button>
                                ) : null}
                                {allowedDetailLevels.includes('hari') ? (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDetailLevel('hari')}
                                        className={
                                            detailLevel === 'hari'
                                                ? 'border-cyan-300 bg-cyan-300 text-slate-950 hover:bg-cyan-200'
                                                : 'border-cyan-200/70 bg-transparent text-cyan-100 hover:bg-cyan-400/20'
                                        }
                                    >
                                        Detail Hari
                                    </Button>
                                ) : null}
                            </div>
                        </div>
                    ) : null}

                    {showData ? (
                        <div className="mt-4 rounded-xl border border-emerald-300/70 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-700/40 dark:bg-emerald-500/10 dark:text-emerald-200">
                            Filter tanggal sudah diterapkan. Data history siap
                            ditampilkan.
                        </div>
                    ) : (
                        <div className="mt-4 rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-700/40 dark:bg-amber-500/10 dark:text-amber-100">
                            Pilih tanggal dulu, lalu klik "Terapkan Filter"
                            sebelum menampilkan data history.
                        </div>
                    )}

                    {showData ? (
                        <div className="mt-4 rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                            <div className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                                Chart Parameter (
                                {detailLevel === 'jam'
                                    ? 'Detail Jam'
                                    : 'Detail Hari'}
                                )
                            </div>
                            <div className="mb-3 flex flex-wrap gap-2">
                                {chartAvailableParameters.map((parameter) => (
                                    <Button
                                        key={parameter}
                                        type="button"
                                        variant="outline"
                                        onClick={() =>
                                            toggleChartParameter(parameter)
                                        }
                                        className={
                                            chartSelectedParameters.includes(
                                                parameter,
                                            )
                                                ? 'h-8 border-cyan-300 bg-cyan-300 px-3 text-slate-950 hover:bg-cyan-200'
                                                : 'h-8 border-slate-500/50 bg-transparent px-3 text-slate-300 hover:bg-slate-500/20'
                                        }
                                    >
                                        + {parameter}
                                    </Button>
                                ))}
                            </div>
                            {isChartLoading ? (
                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                                    Memuat chart parameter...
                                </div>
                            ) : chartErrorMessage ? (
                                <div className="rounded-lg border border-rose-300/70 bg-rose-50 px-3 py-4 text-sm text-rose-700 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-200">
                                    {chartErrorMessage}
                                </div>
                            ) : kwhChartData.length === 0 ? (
                                <div className="rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-4 text-sm text-amber-700 dark:border-amber-700/40 dark:bg-amber-500/10 dark:text-amber-100">
                                    Belum ada data parameter untuk lokasi{' '}
                                    {lokasiName ?? '-'} pada rentang tanggal
                                    ini.
                                </div>
                            ) : (
                                <div className="h-[280px] w-full">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <AreaChart
                                            data={kwhChartData}
                                            margin={{
                                                top: 12,
                                                right: 8,
                                                bottom: 8,
                                                left: 2,
                                            }}
                                        >
                                            <defs>
                                                <linearGradient
                                                    id="historyKwhAreaGradient"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#22d3ee"
                                                        stopOpacity={0.4}
                                                    />
                                                    <stop
                                                        offset="100%"
                                                        stopColor="#22d3ee"
                                                        stopOpacity={0.06}
                                                    />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid
                                                stroke={chartPalette.gridStroke}
                                                strokeDasharray="3 3"
                                                strokeOpacity={
                                                    isDarkMode ? 0.25 : 0.4
                                                }
                                                vertical={false}
                                            />
                                            <XAxis
                                                dataKey="label"
                                                tickLine={false}
                                                axisLine={{
                                                    stroke: chartPalette.axisStroke,
                                                    strokeWidth: 1.2,
                                                }}
                                                tick={{
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    fill: chartPalette.tickColor,
                                                }}
                                                tickMargin={8}
                                                tickFormatter={(value) =>
                                                    formatChartXAxisLabel(
                                                        String(value ?? ''),
                                                        detailLevel,
                                                    )
                                                }
                                                minTickGap={28}
                                            />
                                            <YAxis
                                                tickLine={false}
                                                axisLine={{
                                                    stroke: chartPalette.axisStroke,
                                                }}
                                                tick={{
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    fill: chartPalette.tickColor,
                                                }}
                                                tickMargin={8}
                                                width={58}
                                                tickFormatter={(value) =>
                                                    formatChartYAxisLabel(value)
                                                }
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor:
                                                        chartPalette.tooltipBackground,
                                                    border: `1px solid ${chartPalette.tooltipBorder}`,
                                                    borderRadius: '10px',
                                                    color: chartPalette.tooltipText,
                                                }}
                                                labelStyle={{
                                                    color: chartPalette.tooltipText,
                                                }}
                                                formatter={(
                                                    value:
                                                        | number
                                                        | string
                                                        | undefined,
                                                    name:
                                                        | string
                                                        | number
                                                        | undefined,
                                                ) => [
                                                    Number.isFinite(
                                                        Number(value),
                                                    )
                                                        ? Number(value).toFixed(
                                                              2,
                                                          )
                                                        : '-',
                                                    (() => {
                                                        const parameterName =
                                                            String(name ?? '-');
                                                        const unit =
                                                            resolveParameterUnit(
                                                                parameterName,
                                                                parameterUnits,
                                                            );

                                                        if (unit === '') {
                                                            return parameterName;
                                                        }

                                                        return `${parameterName} (${unit})`;
                                                    })(),
                                                ]}
                                            />
                                            {chartSelectedParameters.map(
                                                (parameter, index) => (
                                                    <Area
                                                        key={parameter}
                                                        type="monotone"
                                                        dataKey={`values.${parameter}`}
                                                        name={parameter}
                                                        stroke={
                                                            CHART_COLORS[
                                                                index %
                                                                    CHART_COLORS.length
                                                            ]
                                                        }
                                                        strokeWidth={2.4}
                                                        fill="none"
                                                        dot={false}
                                                        isAnimationActive={
                                                            false
                                                        }
                                                        connectNulls
                                                    />
                                                ),
                                            )}
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    ) : null}

                    {showData ? (
                        <div className="mt-4 rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                            <div className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                                Tabel Data Sensor Lokasi (ikut filter tanggal)
                            </div>
                            {tableRows.length === 0 ||
                            (tableData?.columns?.length ?? 0) === 0 ? (
                                <div className="rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-4 text-sm text-amber-700 dark:border-amber-700/40 dark:bg-amber-500/10 dark:text-amber-100">
                                    Data tabel belum tersedia untuk filter ini.
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                                        <table className="min-w-full text-sm">
                                            <thead className="bg-slate-100 dark:bg-slate-900/80">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-slate-600 dark:text-slate-300">
                                                        Waktu Ukur
                                                    </th>
                                                    {tableData?.columns.map(
                                                        (column) => (
                                                            <th
                                                                key={column}
                                                                className="px-3 py-2 text-right text-slate-600 dark:text-slate-300"
                                                            >
                                                                {column}
                                                                {(() => {
                                                                    const unit =
                                                                        resolveParameterUnit(
                                                                            column,
                                                                            parameterUnits,
                                                                        );

                                                                    if (
                                                                        unit ===
                                                                        ''
                                                                    ) {
                                                                        return '';
                                                                    }

                                                                    return ` (${unit})`;
                                                                })()}
                                                            </th>
                                                        ),
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {tableRows.map((row) => (
                                                    <tr
                                                        key={row.measured_at}
                                                        className="border-t border-slate-200 dark:border-slate-800"
                                                    >
                                                        <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                                                            {formatDateTimeLabel(
                                                                row.measured_at,
                                                            )}
                                                        </td>
                                                        {tableData?.columns.map(
                                                            (column) => {
                                                                const value =
                                                                    row.values[
                                                                        column
                                                                    ];
                                                                return (
                                                                    <td
                                                                        key={`${row.measured_at}-${column}`}
                                                                        className="px-3 py-2 text-right font-medium text-cyan-600 dark:text-cyan-300"
                                                                    >
                                                                        {value ===
                                                                        null
                                                                            ? '-'
                                                                            : value.toFixed(
                                                                                  2,
                                                                              )}
                                                                    </td>
                                                                );
                                                            },
                                                        )}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    {tableMeta ? (
                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            <div>
                                                Total {tableMeta.total} data,
                                                halaman {tableMeta.current_page}
                                                /{tableMeta.last_page}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    disabled={
                                                        tableMeta.current_page <=
                                                        1
                                                    }
                                                    onClick={() =>
                                                        goToPage(
                                                            tableMeta.current_page -
                                                                1,
                                                        )
                                                    }
                                                    className="h-8 border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    Sebelumnya
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    disabled={
                                                        tableMeta.current_page >=
                                                        tableMeta.last_page
                                                    }
                                                    onClick={() =>
                                                        goToPage(
                                                            tableMeta.current_page +
                                                                1,
                                                        )
                                                    }
                                                    className="h-8 border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    Berikutnya
                                                </Button>
                                            </div>
                                        </div>
                                    ) : null}
                                </>
                            )}
                        </div>
                    ) : null}
                </div>
                <DatePickerModal
                    key={`${pickerTarget ?? 'none'}-${startDate}-${endDate}`}
                    open={pickerTarget !== null}
                    selectedDate={
                        pickerTarget === 'start'
                            ? startDate
                            : pickerTarget === 'end'
                              ? endDate
                              : ''
                    }
                    title={
                        pickerTarget === 'start'
                            ? 'Pilih Tanggal Mulai'
                            : 'Pilih Tanggal Akhir'
                    }
                    rangeStart={startDate}
                    rangeEnd={
                        pickerTarget === 'end'
                            ? endDate || formatIsoDate(new Date())
                            : endDate
                    }
                    showRealtimeRangeHint={
                        pickerTarget === 'end' &&
                        startDate !== '' &&
                        endDate === ''
                    }
                    onOpenChange={(open) => {
                        if (!open) {
                            setPickerTarget(null);
                        }
                    }}
                    onSelectDate={(value) => {
                        if (pickerTarget === 'start') {
                            setStartDate(value);
                        } else if (pickerTarget === 'end') {
                            setEndDate(value);
                        }
                        setPickerTarget(null);
                    }}
                />
                <Dialog
                    open={isExportModalOpen}
                    onOpenChange={setIsExportModalOpen}
                >
                    <DialogContent className="max-w-2xl border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
                        <DialogHeader>
                            <DialogTitle>
                                Pilih 1 Parameter Untuk Export
                            </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                                Filter tanggal khusus export:{' '}
                                <span className="font-semibold">
                                    {formatDateLabel(exportStartDate)} -{' '}
                                    {formatDateLabel(exportEndDate)}
                                </span>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-500 uppercase dark:text-slate-400">
                                        Tanggal Mulai Export
                                    </label>
                                    <input
                                        type="date"
                                        value={exportStartDate}
                                        onChange={(event) =>
                                            setExportStartDate(
                                                event.target.value,
                                            )
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-500 uppercase dark:text-slate-400">
                                        Tanggal Akhir Export
                                    </label>
                                    <input
                                        type="date"
                                        value={exportEndDate}
                                        onChange={(event) =>
                                            setExportEndDate(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                    />
                                </div>
                            </div>
                            {!isExportDateOrderValid ? (
                                <div className="rounded-lg border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-200">
                                    Tanggal export tidak valid. Tanggal akhir
                                    harus setelah/sama dengan tanggal mulai.
                                </div>
                            ) : null}
                            <div>
                                <div className="mb-2 text-sm font-medium">
                                    Parameter
                                </div>
                                <select
                                    value={selectedExportParameter}
                                    onChange={(event) =>
                                        setSelectedExportParameter(
                                            event.target.value,
                                        )
                                    }
                                    disabled={
                                        exportParameterOptions.length === 0
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {exportParameterOptions.length === 0 ? (
                                        <option value="">
                                            Parameter tidak tersedia
                                        </option>
                                    ) : null}
                                    {exportParameterOptions.map((parameter) => (
                                        <option
                                            key={parameter}
                                            value={parameter}
                                        >
                                            {parameter}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <div className="mb-2 text-sm font-medium">
                                    Generate File
                                </div>
                                <div className="grid gap-2 sm:grid-cols-3">
                                    {EXPORT_OPTIONS.map((option) => (
                                        <Button
                                            key={option.key}
                                            type="button"
                                            onClick={() =>
                                                downloadExport(option.key)
                                            }
                                            disabled={
                                                selectedExportParameter.trim() ===
                                                    '' ||
                                                !isExportDateOrderValid
                                            }
                                            className={`justify-center ${
                                                preferredExportFormat ===
                                                option.key
                                                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                                                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            Generate {option.key.toUpperCase()}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </main>
        </MainLayouts>
    );
}

type DatePickerModalProps = {
    open: boolean;
    selectedDate: string;
    title: string;
    rangeStart?: string;
    rangeEnd?: string;
    showRealtimeRangeHint?: boolean;
    onOpenChange: (open: boolean) => void;
    onSelectDate: (value: string) => void;
};

function DatePickerModal({
    open,
    selectedDate,
    title,
    rangeStart,
    rangeEnd,
    showRealtimeRangeHint = false,
    onOpenChange,
    onSelectDate,
}: DatePickerModalProps) {
    const [monthCursor, setMonthCursor] = useState(() =>
        selectedDate ? parseIsoDate(selectedDate) : new Date(),
    );

    const daysGrid = useMemo(() => {
        const year = monthCursor.getFullYear();
        const month = monthCursor.getMonth();
        const firstDate = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startIndex = firstDate.getDay();
        const cells: Array<number | null> = [];

        for (let i = 0; i < startIndex; i += 1) {
            cells.push(null);
        }

        for (let date = 1; date <= daysInMonth; date += 1) {
            cells.push(date);
        }

        while (cells.length % 7 !== 0) {
            cells.push(null);
        }

        return cells;
    }, [monthCursor]);

    const selectedDateValue = selectedDate || '';
    const normalizedRangeStart =
        rangeStart && isIsoDate(rangeStart) ? rangeStart : '';
    const normalizedRangeEnd = rangeEnd && isIsoDate(rangeEnd) ? rangeEnd : '';
    const hasRange =
        normalizedRangeStart !== '' &&
        normalizedRangeEnd !== '' &&
        normalizedRangeStart <= normalizedRangeEnd;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                    {showRealtimeRangeHint ? (
                        <div className="mb-3 rounded-lg border border-cyan-300/70 bg-cyan-100 px-3 py-2 text-xs text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-500/10 dark:text-cyan-200">
                            Area biru menandakan rentang dari tanggal awal
                            sampai hari ini.
                        </div>
                    ) : null}
                    <div className="mb-4 flex items-center justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setMonthCursor(
                                    new Date(
                                        monthCursor.getFullYear(),
                                        monthCursor.getMonth() - 1,
                                        1,
                                    ),
                                )
                            }
                            className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="text-lg font-semibold text-cyan-700 dark:text-cyan-200">
                            {monthCursor.toLocaleString('id-ID', {
                                month: 'long',
                                year: 'numeric',
                            })}
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setMonthCursor(
                                    new Date(
                                        monthCursor.getFullYear(),
                                        monthCursor.getMonth() + 1,
                                        1,
                                    ),
                                )
                            }
                            className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
                        {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(
                            (label) => (
                                <div key={label} className="py-1">
                                    {label}
                                </div>
                            ),
                        )}
                    </div>

                    <div className="mt-2 grid grid-cols-7 gap-2">
                        {daysGrid.map((date, index) => {
                            if (date === null) {
                                return (
                                    <div
                                        key={`empty-${index}`}
                                        className="h-12 rounded-md border border-transparent"
                                    />
                                );
                            }

                            const dayDate = new Date(
                                monthCursor.getFullYear(),
                                monthCursor.getMonth(),
                                date,
                            );
                            const isoDate = formatIsoDate(dayDate);
                            const isSelected = isoDate === selectedDateValue;
                            const isInRange =
                                hasRange &&
                                isoDate >= normalizedRangeStart &&
                                isoDate <= normalizedRangeEnd;
                            const isRangeEdge =
                                hasRange &&
                                (isoDate === normalizedRangeStart ||
                                    isoDate === normalizedRangeEnd);

                            return (
                                <Button
                                    key={isoDate}
                                    type="button"
                                    variant="outline"
                                    onClick={() => onSelectDate(isoDate)}
                                    className={`h-12 text-sm ${
                                        isSelected
                                            ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                                            : isRangeEdge
                                              ? 'border-cyan-300 bg-cyan-200 text-cyan-900 hover:bg-cyan-300 dark:border-cyan-400/50 dark:bg-cyan-500/30 dark:text-cyan-100 dark:hover:bg-cyan-500/40'
                                              : isInRange
                                                ? 'border-cyan-200 bg-cyan-100 text-cyan-800 hover:bg-cyan-200 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25'
                                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    {date}
                                </Button>
                            );
                        })}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function formatDateLabel(value: string) {
    if (value.trim() === '') {
        return 'Pilih tanggal';
    }

    const parsed = parseIsoDate(value);
    return parsed.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
}

function formatDateTimeLabel(value: string) {
    if (value.trim() === '') {
        return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatIsoDate(value: Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function parseIsoDate(value: string) {
    const [yearText, monthText, dayText] = value.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);

    if (
        !Number.isFinite(year) ||
        !Number.isFinite(month) ||
        !Number.isFinite(day)
    ) {
        return new Date();
    }

    return new Date(year, month - 1, day);
}

function isIsoDate(value: string) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function getRangeSpanDays(startDate: string, endDate: string) {
    if (!isIsoDate(startDate) || !isIsoDate(endDate)) {
        return 0;
    }

    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);
    const diffMs = end.getTime() - start.getTime();

    if (diffMs < 0) {
        return 0;
    }

    return Math.floor(diffMs / (24 * 60 * 60 * 1000)) + 1;
}

function getAllowedDetailLevels(spanDays: number): Array<'jam' | 'hari'> {
    if (spanDays <= 1) {
        return ['jam'];
    }

    if (spanDays === 2) {
        return ['jam', 'hari'];
    }

    return ['hari'];
}

function resolveParameterUnit(
    parameter: string,
    units: Record<string, string>,
): string {
    const directUnit = units[parameter];
    if (typeof directUnit === 'string' && directUnit.trim() !== '') {
        return directUnit.trim();
    }

    const normalizedParameter = parameter.trim().toLowerCase();
    if (normalizedParameter === '') {
        return '';
    }

    const matched = Object.entries(units).find(
        ([key, unit]) =>
            key.trim().toLowerCase() === normalizedParameter &&
            unit.trim() !== '',
    );

    if (!matched) {
        return '';
    }

    return matched[1].trim();
}

function formatChartXAxisLabel(
    value: string,
    detailLevel: 'jam' | 'hari',
): string {
    const trimmed = value.trim();
    if (trimmed === '') {
        return '-';
    }

    const normalized = trimmed.includes(' ')
        ? trimmed.replace(' ', 'T')
        : trimmed;
    const parsed = new Date(normalized);

    if (!Number.isNaN(parsed.getTime())) {
        if (detailLevel === 'jam') {
            return parsed.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
            });
        }

        return parsed.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: '2-digit',
        });
    }

    if (detailLevel === 'jam' && trimmed.length >= 16) {
        return trimmed.slice(11, 16);
    }

    if (detailLevel === 'hari' && trimmed.length >= 10) {
        const [year, month, day] = trimmed.slice(0, 10).split('-');
        if (year && month && day) {
            return `${day}/${month}`;
        }
    }

    return trimmed;
}

function formatChartYAxisLabel(value: string | number | undefined): string {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
        return '-';
    }

    return numeric.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });
}
