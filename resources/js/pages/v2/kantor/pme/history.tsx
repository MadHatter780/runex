import { router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    FileSpreadsheet,
    FileText,
    LayoutPanelTop,
    Maximize2,
    Minimize2,
    RotateCcw,
    Settings2,
    Table2,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
    Area,
    Bar,
    Brush,
    CartesianGrid,
    ComposedChart,
    Line,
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
        sort_by?: string | null;
        sort_dir?: SortDirection | null;
    };
    showData?: boolean;
    tableData?: HistoryTablePayload | null;
};

type HistoryChartPoint = {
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
        available_dates?: string[];
        sort_by?: string;
        sort_dir?: SortDirection;
    };
};

type SortDirection = 'asc' | 'desc';

type ChartBrushRange = {
    startIndex?: number;
    endIndex?: number;
};

type OverlayPosition = {
    left: number;
    top: number;
};

type OverlayDragKind = 'axis-settings' | 'table';

type HourlyDetailMode = 'daily' | 'hour' | 'full';

type ChartRequestDetailLevel = 'jam' | 'hari' | 'menit';

type ChartVisualType = 'area' | 'bar' | 'line';

type OverlayDragState = {
    kind: OverlayDragKind;
    pointerId: number;
    element: HTMLElement;
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
    nextLeft: number;
    nextTop: number;
    maxLeft: number;
    maxTop: number;
    frameId: number | null;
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
    const [chartHourlyDate, setChartHourlyDate] = useState(
        filters?.start_date ?? '',
    );
    const [chartHourlyHour, setChartHourlyHour] = useState('00');
    const [hourlyDetailMode, setHourlyDetailMode] =
        useState<HourlyDetailMode>('daily');
    const [chartVisualType, setChartVisualType] =
        useState<ChartVisualType>('line');
    const [tableSortBy, setTableSortBy] = useState(
        filters?.sort_by ?? 'measured_at',
    );
    const [tableSortDir, setTableSortDir] = useState<SortDirection>(
        filters?.sort_dir === 'asc' ? 'asc' : 'desc',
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
    const chartDateOptions = useMemo(
        () => getDateRangeOptions(startDate, endDate),
        [endDate, startDate],
    );
    const availableChartDateOptions = useMemo(
        () =>
            (tableData?.meta.available_dates ?? []).filter((date) =>
                chartDateOptions.includes(date),
            ),
        [chartDateOptions, tableData?.meta.available_dates],
    );
    const hourlyChartDateOptions =
        availableChartDateOptions.length > 0
            ? availableChartDateOptions
            : chartDateOptions;
    const hourlyChartDateGroups = useMemo(() => {
        const datesByMonth = new Map<string, string[]>();

        for (const date of hourlyChartDateOptions) {
            const monthKey = date.slice(0, 7);
            const monthDates = datesByMonth.get(monthKey) ?? [];
            monthDates.push(date);
            datesByMonth.set(monthKey, monthDates);
        }

        return Array.from(datesByMonth, ([key, dates]) => ({
            dates,
            key,
            label: parseIsoDate(dates[0]).toLocaleDateString('id-ID', {
                month: 'long',
                year: 'numeric',
            }),
        }));
    }, [hourlyChartDateOptions]);
    const activeChartHourlyDate = hourlyChartDateOptions.includes(
        chartHourlyDate,
    )
        ? chartHourlyDate
        : (hourlyChartDateOptions[0] ?? '');
    const hasMultiDayHourlyChart = detailLevel === 'jam' && rangeSpanDays > 1;
    const usesDailyHourlyChart =
        hasMultiDayHourlyChart &&
        hourlyDetailMode === 'daily' &&
        hourlyChartDateOptions.length > 0;
    const usesFullHourlyChart =
        hasMultiDayHourlyChart && hourlyDetailMode === 'full';
    const usesMinuteHourlyChart =
        hasMultiDayHourlyChart && hourlyDetailMode === 'hour';
    const chartStartDate = usesDailyHourlyChart
        ? activeChartHourlyDate
        : startDate;
    const chartEndDate =
        usesDailyHourlyChart || usesMinuteHourlyChart
            ? activeChartHourlyDate
            : endDate;
    const chartRequestDetailLevel: ChartRequestDetailLevel =
        usesMinuteHourlyChart ? 'menit' : detailLevel;
    const chartHourOptions = useMemo(
        () =>
            Array.from({ length: 24 }, (_, hour) =>
                String(hour).padStart(2, '0'),
            ),
        [],
    );
    const [kwhChartData, setKwhChartData] = useState<HistoryChartPoint[]>([]);
    const [isChartLoading, setIsChartLoading] = useState(false);
    const [chartErrorMessage, setChartErrorMessage] = useState<string | null>(
        null,
    );
    const [chartAvailableParameters, setChartAvailableParameters] = useState<
        string[]
    >([]);
    const [chartSelectedParameters, setChartSelectedParameters] = useState<
        string[]
    >([]);
    const [chartParameterUnits, setChartParameterUnits] = useState<
        Record<string, string>
    >({});
    const [chartBrushRange, setChartBrushRange] = useState<ChartBrushRange>({
        startIndex: 0,
        endIndex: 0,
    });
    const [secondaryAxisParameters, setSecondaryAxisParameters] = useState<
        string[]
    >([]);
    const [isChartFullscreen, setIsChartFullscreen] = useState(false);
    const [isFullscreenTableOpen, setIsFullscreenTableOpen] = useState(false);
    const [isFullscreenDateFilterOpen, setIsFullscreenDateFilterOpen] =
        useState(false);
    const [isFullscreenAxisSettingsOpen, setIsFullscreenAxisSettingsOpen] =
        useState(false);
    const [isFullscreenFocusSheetOpen, setIsFullscreenFocusSheetOpen] =
        useState(false);
    const [fullscreenAxisSettingsPosition, setFullscreenAxisSettingsPosition] =
        useState<OverlayPosition | null>(null);
    const [fullscreenTablePosition, setFullscreenTablePosition] =
        useState<OverlayPosition | null>(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [preferredExportFormat, setPreferredExportFormat] =
        useState<ExportFormat>('csv');
    const [selectedExportParameter, setSelectedExportParameter] = useState('');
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
    const chartPanelRef = useRef<HTMLDivElement | null>(null);
    const overlayDragRef = useRef<OverlayDragState | null>(null);
    const tableRows = tableData?.data ?? [];
    const tableMeta = tableData?.meta ?? null;
    const parameterUnits = useMemo(() => {
        const mergedUnits: Record<string, string> = {};
        const apiUnits = {
            ...chartParameterUnits,
            ...(tableData?.units ?? {}),
        };

        for (const [parameter, unit] of Object.entries(apiUnits)) {
            const normalizedUnit = unit.trim();
            if (normalizedUnit !== '') {
                mergedUnits[parameter] = normalizedUnit;
            }
        }

        return mergedUnits;
    }, [chartParameterUnits, tableData?.units]);
    const chartPalette = useMemo(
        () =>
            isDarkMode
                ? {
                      chartBackground: '#020617',
                      gridStroke: '#64748b',
                      axisStroke: '#475569',
                      tickColor: '#cbd5e1',
                      tooltipBackground: '#0f172a',
                      tooltipBorder: '#334155',
                      tooltipText: '#e2e8f0',
                      brushBackground: '#020617',
                      brushSlide: '#0e7490',
                      brushTraveller: '#67e8f9',
                  }
                : {
                      chartBackground: '#ffffff',
                      gridStroke: '#94a3b8',
                      axisStroke: '#cbd5e1',
                      tickColor: '#1e293b',
                      tooltipBackground: '#ffffff',
                      tooltipBorder: '#cbd5e1',
                      tooltipText: '#0f172a',
                      brushBackground: '#ffffff',
                      brushSlide: '#cffafe',
                      brushTraveller: '#0891b2',
                  },
        [isDarkMode],
    );
    const exportParameterOptions = useMemo(() => {
        if (chartAvailableParameters.length > 0) {
            return chartAvailableParameters;
        }

        return tableData?.columns ?? [];
    }, [chartAvailableParameters, tableData?.columns]);
    const chartStartIndex = Math.max(0, chartBrushRange.startIndex ?? 0);
    const chartEndIndex = Math.min(
        Math.max(kwhChartData.length - 1, 0),
        chartBrushRange.endIndex ?? Math.max(kwhChartData.length - 1, 0),
    );
    const fullscreenTableColumns = useMemo(
        () =>
            chartSelectedParameters.filter((parameter) =>
                kwhChartData.some((row) =>
                    Object.prototype.hasOwnProperty.call(row.values, parameter),
                ),
            ),
        [chartSelectedParameters, kwhChartData],
    );
    const fullscreenTableRows = useMemo(
        () => kwhChartData.slice(chartStartIndex, chartEndIndex + 1),
        [chartEndIndex, chartStartIndex, kwhChartData],
    );
    const chartPrimaryAxisParameters = useMemo(
        () =>
            chartSelectedParameters.filter(
                (parameter) => !secondaryAxisParameters.includes(parameter),
            ),
        [chartSelectedParameters, secondaryAxisParameters],
    );
    const chartSecondaryAxisParameters = useMemo(
        () =>
            chartSelectedParameters.filter((parameter) =>
                secondaryAxisParameters.includes(parameter),
            ),
        [chartSelectedParameters, secondaryAxisParameters],
    );
    const hasFullscreenChartTableData =
        fullscreenTableRows.length > 0 && fullscreenTableColumns.length > 0;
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
        if (!isChartFullscreen) {
            setIsFullscreenTableOpen(false);
            setIsFullscreenDateFilterOpen(false);
            setIsFullscreenAxisSettingsOpen(false);
            setIsFullscreenFocusSheetOpen(false);
            setFullscreenAxisSettingsPosition(null);
            setFullscreenTablePosition(null);
            overlayDragRef.current = null;
        }
    }, [isChartFullscreen]);

    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        const updateFullscreenState = () => {
            setIsChartFullscreen(
                document.fullscreenElement === chartPanelRef.current,
            );
        };

        document.addEventListener('fullscreenchange', updateFullscreenState);

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                updateFullscreenState,
            );
        };
    }, []);

    useEffect(() => {
        if (!allowedDetailLevels.includes(detailLevel)) {
            setDetailLevel(allowedDetailLevels[0]);
        }
    }, [allowedDetailLevels, detailLevel]);

    useEffect(() => {
        if (hourlyChartDateOptions.length === 0) {
            setChartHourlyDate('');
            return;
        }

        setChartHourlyDate((previous) => {
            if (hourlyChartDateOptions.includes(previous)) {
                return previous;
            }

            return hourlyChartDateOptions[0];
        });
    }, [hourlyChartDateOptions]);

    useEffect(() => {
        setSecondaryAxisParameters((previous) => {
            const availablePreviousParameters = previous.filter((parameter) =>
                chartSelectedParameters.includes(parameter),
            );
            const defaultSecondaryParameters = chartSelectedParameters.slice(1);

            return Array.from(
                new Set([
                    ...availablePreviousParameters,
                    ...defaultSecondaryParameters,
                ]),
            );
        });
    }, [chartSelectedParameters]);

    useEffect(() => {
        setChartBrushRange({
            startIndex: 0,
            endIndex: Math.max(kwhChartData.length - 1, 0),
        });
    }, [kwhChartData.length]);

    useEffect(() => {
        if (!lokasiSlug || !showData || !canApplyFilter) {
            setKwhChartData([]);
            setChartParameterUnits({});
            setChartErrorMessage(null);
            setIsChartLoading(false);
            return;
        }

        let isCancelled = false;
        const controller = new AbortController();
        const fetchChartData = async () => {
            setIsChartLoading(true);
            setChartErrorMessage(null);

            try {
                const query = new URLSearchParams({
                    start_date: chartStartDate,
                    end_date: chartEndDate,
                    detail_level: chartRequestDetailLevel,
                    parameters: chartSelectedParameters.join(','),
                });
                if (usesMinuteHourlyChart) {
                    query.set('hour', String(Number(chartHourlyHour)));
                }
                const response = await fetch(
                    `/api/history/${encodeURIComponent(lokasiSlug)}/kwh-chart?${query.toString()}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        credentials: 'same-origin',
                        cache: 'no-store',
                        signal: controller.signal,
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
                    data?: HistoryChartPoint[];
                    parameters?: {
                        available?: string[];
                        selected?: string[];
                        units?: Record<string, string>;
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
                    setChartParameterUnits(payload.parameters?.units ?? {});
                }
            } catch (error) {
                if (
                    error instanceof DOMException &&
                    error.name === 'AbortError'
                ) {
                    return;
                }

                if (!isCancelled) {
                    const fallbackMessage =
                        'Gagal mengambil data chart parameter dari API.';
                    setChartErrorMessage(
                        error instanceof Error && error.message.trim() !== ''
                            ? `${fallbackMessage} (${error.message})`
                            : fallbackMessage,
                    );
                    setKwhChartData([]);
                    setChartAvailableParameters([]);
                    setChartParameterUnits({});
                }
            } finally {
                if (!isCancelled) {
                    setIsChartLoading(false);
                }
            }
        };

        const fetchTimerId = window.setTimeout(() => {
            void fetchChartData();
        }, 150);

        return () => {
            isCancelled = true;
            window.clearTimeout(fetchTimerId);
            controller.abort();
        };
    }, [
        canApplyFilter,
        chartEndDate,
        chartHourlyHour,
        chartRequestDetailLevel,
        chartSelectedParameters,
        chartStartDate,
        detailLevel,
        lokasiSlug,
        showData,
        usesMinuteHourlyChart,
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

    const zoomChart = (direction: 'in' | 'out') => {
        if (kwhChartData.length <= 2) {
            return;
        }

        const currentStart = chartStartIndex;
        const currentEnd = Math.max(chartEndIndex, currentStart);
        const currentWindowSize = currentEnd - currentStart + 1;
        const nextWindowSize =
            direction === 'in'
                ? Math.max(2, Math.floor(currentWindowSize * 0.65))
                : Math.min(
                      kwhChartData.length,
                      Math.ceil(currentWindowSize * 1.45),
                  );

        const center = Math.round((currentStart + currentEnd) / 2);
        const nextStart = Math.max(0, center - Math.floor(nextWindowSize / 2));
        const nextEnd = Math.min(
            kwhChartData.length - 1,
            nextStart + nextWindowSize - 1,
        );

        setChartBrushRange({
            startIndex: Math.max(0, nextEnd - nextWindowSize + 1),
            endIndex: nextEnd,
        });
    };

    const resetChartZoom = () => {
        setChartBrushRange({
            startIndex: 0,
            endIndex: Math.max(kwhChartData.length - 1, 0),
        });
    };

    const toggleChartFullscreen = () => {
        if (typeof document === 'undefined' || !chartPanelRef.current) {
            return;
        }

        if (document.fullscreenElement === chartPanelRef.current) {
            void document.exitFullscreen();
            return;
        }

        void chartPanelRef.current.requestFullscreen();
    };

    const startOverlayDrag = (
        kind: OverlayDragKind,
        event: PointerEvent<HTMLDivElement>,
    ) => {
        if (event.button !== 0) {
            return;
        }

        if (!chartPanelRef.current) {
            return;
        }

        const card = event.currentTarget.closest(
            '[data-draggable-overlay]',
        ) as HTMLElement | null;

        if (!card) {
            return;
        }

        const panelRect = chartPanelRef.current.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const currentPosition = {
            left: kind === 'table' ? 16 : cardRect.left - panelRect.left,
            top:
                kind === 'table'
                    ? Math.max(120, panelRect.height - cardRect.height - 32)
                    : cardRect.top - panelRect.top,
        };
        const maxLeft =
            kind === 'table'
                ? 16
                : Math.max(12, panelRect.width - cardRect.width - 12);
        const maxTop = Math.max(12, panelRect.height - cardRect.height - 12);

        if (kind === 'axis-settings') {
            setFullscreenAxisSettingsPosition(currentPosition);
        } else {
            setFullscreenTablePosition(currentPosition);
        }

        card.style.left = `${currentPosition.left}px`;
        card.style.top = `${currentPosition.top}px`;
        card.style.right = 'auto';
        card.style.bottom = 'auto';
        if (kind === 'table') {
            card.style.width = `calc(100% - 2rem)`;
        } else {
            card.style.width = `${cardRect.width}px`;
        }
        card.style.willChange = 'left, top';

        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        overlayDragRef.current = {
            kind,
            pointerId: event.pointerId,
            element: card,
            width: cardRect.width,
            height: cardRect.height,
            offsetX: event.clientX - cardRect.left,
            offsetY: event.clientY - cardRect.top,
            nextLeft: currentPosition.left,
            nextTop: currentPosition.top,
            maxLeft,
            maxTop,
            frameId: null,
        };
    };

    const moveOverlayDrag = (
        kind: OverlayDragKind,
        event: PointerEvent<HTMLDivElement>,
    ) => {
        const drag = overlayDragRef.current;

        if (
            !chartPanelRef.current ||
            !drag ||
            drag.kind !== kind ||
            drag.pointerId !== event.pointerId
        ) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        const panelRect = chartPanelRef.current.getBoundingClientRect();
        drag.nextLeft =
            kind === 'table'
                ? 16
                : clampNumber(
                      event.clientX - panelRect.left - drag.offsetX,
                      12,
                      drag.maxLeft,
                  );
        drag.nextTop = clampNumber(
            event.clientY - panelRect.top - drag.offsetY,
            12,
            drag.maxTop,
        );

        if (drag.frameId !== null) {
            return;
        }

        drag.frameId = window.requestAnimationFrame(() => {
            drag.element.style.left = `${drag.nextLeft}px`;
            drag.element.style.top = `${drag.nextTop}px`;
            drag.frameId = null;
        });
    };

    const stopOverlayDrag = (event: PointerEvent<HTMLDivElement>) => {
        const drag = overlayDragRef.current;

        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        if (drag.frameId !== null) {
            window.cancelAnimationFrame(drag.frameId);
        }

        drag.element.style.left = `${drag.nextLeft}px`;
        drag.element.style.top = `${drag.nextTop}px`;
        drag.element.style.willChange = '';

        const finalPosition = {
            left: drag.nextLeft,
            top: drag.nextTop,
        };

        if (drag.kind === 'axis-settings') {
            setFullscreenAxisSettingsPosition(finalPosition);
        } else {
            setFullscreenTablePosition(finalPosition);
        }

        overlayDragRef.current = null;
    };

    const toggleSecondaryAxisParameter = (parameter: string) => {
        setSecondaryAxisParameters((previous) => {
            if (previous.includes(parameter)) {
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
                sort_by: tableSortBy,
                sort_dir: tableSortDir,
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
                sort_by: tableSortBy,
                sort_dir: tableSortDir,
                page,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const sortTable = (sortBy: string) => {
        if (!lokasiSlug || !canApplyFilter) {
            return;
        }

        const nextSortDir: SortDirection =
            tableSortBy === sortBy ? getNextSortDirection(tableSortDir) : 'asc';

        setTableSortBy(sortBy);
        setTableSortDir(nextSortDir);

        router.get(
            `/history/${encodeURIComponent(lokasiSlug)}`,
            {
                start_date: startDate,
                end_date: endDate,
                detail_level: detailLevel,
                sort_by: sortBy,
                sort_dir: nextSortDir,
                page: 1,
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
        setChartHourlyDate('');
        setHourlyDetailMode('daily');
        setTableSortBy('measured_at');
        setTableSortDir('desc');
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

        const downloadLink = document.createElement('a');
        downloadLink.href = `/api/history/${encodeURIComponent(lokasiSlug)}/export?${query.toString()}`;
        downloadLink.target = '_blank';
        downloadLink.rel = 'noopener noreferrer';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        setIsExportModalOpen(false);
    };

    return (
        <MainLayouts optional="relative z-0">
            <main className="min-h-full bg-slate-50/70 px-3 py-4 sm:px-5 sm:py-5 dark:bg-slate-950/40">
                <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-[0_18px_50px_-28px_rgba(15,23,42,0.35)] dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-100">
                    <div className="border-b border-slate-200/80 bg-gradient-to-r from-slate-50 via-white to-cyan-50/50 px-5 py-5 sm:px-6 dark:border-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-cyan-950/30">
                        <div className="flex items-center gap-3">
                            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-500 text-slate-950 shadow-lg ring-4 shadow-cyan-500/20 ring-cyan-100 dark:ring-cyan-950">
                                <Clock3 className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold tracking-tight">
                                    {headerName}
                                </h1>
                                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                                    Riwayat data monitoring untuk{' '}
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {lokasiName ?? '-'}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-5 p-4 sm:p-6">
                        <section aria-labelledby="history-export-title">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <div>
                                    <h2
                                        id="history-export-title"
                                        className="text-sm font-semibold text-slate-800 dark:text-slate-100"
                                    >
                                        Ekspor laporan
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Unduh data sesuai format yang
                                        dibutuhkan.
                                    </p>
                                </div>
                                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                                    2 format
                                </span>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                {EXPORT_OPTIONS.map((option) => {
                                    const Icon = option.icon;
                                    return (
                                        <Button
                                            key={option.key}
                                            type="button"
                                            onClick={() =>
                                                openExportModal(option.key)
                                            }
                                            disabled={!lokasiSlug}
                                            className={`group h-auto flex-col items-start gap-3 rounded-2xl border bg-gradient-to-br px-4 py-4 text-left text-slate-800 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:text-slate-100 ${option.border} ${option.tone}`}
                                        >
                                            <div className="flex w-full items-start justify-between">
                                                <div className="flex items-center gap-2">
                                                    <img
                                                        src="/runex.svg"
                                                        alt="RUNEX"
                                                        className="h-8 w-8 rounded-xl border border-white/40 bg-slate-900/80 p-1.5 shadow-sm"
                                                    />
                                                    <span className="text-sm font-semibold">
                                                        {option.label}
                                                    </span>
                                                </div>
                                                <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/60 bg-white/60 shadow-sm transition group-hover:scale-105 dark:border-white/10 dark:bg-slate-950/40">
                                                    <Icon className="h-4 w-4 opacity-90" />
                                                </span>
                                            </div>
                                            <div className="text-xs text-slate-600 dark:text-slate-300">
                                                {option.description}
                                            </div>
                                        </Button>
                                    );
                                })}
                            </div>
                        </section>

                        <section
                            className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-inner shadow-slate-900/[0.02] dark:border-slate-800 dark:bg-slate-900/60"
                            aria-labelledby="history-filter-title"
                        >
                            <div className="mb-3 flex items-center gap-2">
                                <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-cyan-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-950 dark:text-cyan-300 dark:ring-slate-700">
                                    <CalendarDays className="h-4 w-4" />
                                </span>
                                <div>
                                    <h2
                                        id="history-filter-title"
                                        className="text-sm font-semibold"
                                    >
                                        Rentang data
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Tentukan periode history yang ingin
                                        ditampilkan.
                                    </p>
                                </div>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Tanggal Mulai
                                    </label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPickerTarget('start')}
                                        className="h-11 w-full justify-between rounded-xl border-slate-300 bg-white text-slate-800 shadow-sm hover:border-cyan-300 hover:bg-cyan-50/50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-cyan-700 dark:hover:bg-slate-900"
                                    >
                                        {formatDateLabel(startDate)}
                                        <CalendarDays className="h-4 w-4 opacity-70" />
                                    </Button>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Tanggal Akhir
                                    </label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPickerTarget('end')}
                                        className="h-11 w-full justify-between rounded-xl border-slate-300 bg-white text-slate-800 shadow-sm hover:border-cyan-300 hover:bg-cyan-50/50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-cyan-700 dark:hover:bg-slate-900"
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
                                        className="h-11 flex-1 rounded-xl bg-cyan-500 px-5 font-semibold text-slate-950 shadow-md shadow-cyan-500/20 hover:bg-cyan-400 sm:flex-none"
                                    >
                                        <Table2 className="h-4 w-4" />
                                        Terapkan Filter
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={resetFilter}
                                        className="h-11 rounded-xl border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </section>

                        {!isDateOrderValid ? (
                            <div className="mt-3 rounded-xl border border-rose-300/70 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-200">
                                Tanggal akhir harus sama atau setelah tanggal
                                mulai.
                            </div>
                        ) : null}

                        {hasFilledDateRange ? (
                            <section
                                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.02] dark:border-slate-800 dark:bg-slate-900/40"
                                aria-labelledby="history-chart-settings-title"
                            >
                                <div className="mb-4 flex items-start gap-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-500/20">
                                        <Settings2 className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <h2
                                            id="history-chart-settings-title"
                                            className="text-sm font-semibold text-slate-800 dark:text-slate-100"
                                        >
                                            Tampilan chart
                                        </h2>
                                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            {rangeSpanDays === 1
                                                ? 'Pengaturan ini khusus untuk chart. Rentang 1 hari: pilihannya hanya Jam.'
                                                : 'Pengaturan ini khusus untuk chart. Rentang lebih dari 1 hari: pilih Jam per tanggal atau Hari.'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {allowedDetailLevels.includes('jam') ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setDetailLevel('jam')
                                            }
                                            className={
                                                detailLevel === 'jam'
                                                    ? 'rounded-xl border-cyan-600 bg-cyan-600 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                    : 'rounded-xl border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-cyan-700 dark:hover:bg-cyan-950/30 dark:hover:text-cyan-200'
                                            }
                                        >
                                            Detail Jam
                                        </Button>
                                    ) : null}
                                    {allowedDetailLevels.includes('hari') ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setDetailLevel('hari')
                                            }
                                            className={
                                                detailLevel === 'hari'
                                                    ? 'rounded-xl border-cyan-600 bg-cyan-600 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                    : 'rounded-xl border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-cyan-700 dark:hover:bg-cyan-950/30 dark:hover:text-cyan-200'
                                            }
                                        >
                                            Detail Hari
                                        </Button>
                                    ) : null}
                                </div>
                                {hasMultiDayHourlyChart ? (
                                    <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                                        <div className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                                            Mode Detail Jam
                                        </div>
                                        <div className="mb-3 flex flex-wrap gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setHourlyDetailMode('daily')
                                                }
                                                className={
                                                    hourlyDetailMode === 'daily'
                                                        ? 'rounded-xl border-cyan-600 bg-cyan-600 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                        : 'rounded-xl border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-cyan-950/30'
                                                }
                                            >
                                                Detail Jam per Hari
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setHourlyDetailMode('full')
                                                }
                                                className={
                                                    hourlyDetailMode === 'full'
                                                        ? 'rounded-xl border-cyan-600 bg-cyan-600 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                        : 'rounded-xl border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-cyan-950/30'
                                                }
                                            >
                                                Detail Full
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setHourlyDetailMode('hour')
                                                }
                                                className={
                                                    hourlyDetailMode === 'hour'
                                                        ? 'rounded-xl border-cyan-600 bg-cyan-600 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                        : 'rounded-xl border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-cyan-950/30'
                                                }
                                            >
                                                Detail Per Menit
                                            </Button>
                                        </div>
                                        {hourlyDetailMode === 'daily' ||
                                        hourlyDetailMode === 'hour' ? (
                                            <>
                                                <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                                                    Pilih tanggal untuk Detail
                                                    Jam
                                                </div>
                                                <div
                                                    className="space-y-3"
                                                    data-testid="history-date-month-groups"
                                                >
                                                    {hourlyChartDateGroups.map(
                                                        (group) => (
                                                            <section
                                                                key={group.key}
                                                                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                                                                aria-labelledby={`history-month-${group.key}`}
                                                            >
                                                                <div className="mb-2.5 flex items-center justify-between gap-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                                                                            <CalendarDays className="h-3.5 w-3.5" />
                                                                        </span>
                                                                        <h3
                                                                            id={`history-month-${group.key}`}
                                                                            className="text-xs font-semibold text-slate-700 capitalize dark:text-slate-200"
                                                                        >
                                                                            {
                                                                                group.label
                                                                            }
                                                                        </h3>
                                                                    </div>
                                                                    <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                                                                        {
                                                                            group
                                                                                .dates
                                                                                .length
                                                                        }{' '}
                                                                        hari
                                                                    </span>
                                                                </div>
                                                                <div className="flex snap-x snap-proximity gap-2 overflow-x-auto pb-2 sm:grid sm:snap-none sm:grid-cols-[repeat(auto-fill,2.75rem)] sm:overflow-visible sm:pb-0">
                                                                    {group.dates.map(
                                                                        (
                                                                            date,
                                                                        ) => (
                                                                            <Button
                                                                                key={
                                                                                    date
                                                                                }
                                                                                type="button"
                                                                                variant="outline"
                                                                                onClick={() =>
                                                                                    setChartHourlyDate(
                                                                                        date,
                                                                                    )
                                                                                }
                                                                                className={
                                                                                    activeChartHourlyDate ===
                                                                                    date
                                                                                        ? 'h-11 w-11 shrink-0 snap-start rounded-xl border-cyan-600 bg-cyan-600 p-0 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                                                        : 'h-11 w-11 shrink-0 snap-start rounded-xl border-slate-200 bg-white p-0 text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-cyan-950/30'
                                                                                }
                                                                            >
                                                                                {formatDayOfMonthLabel(
                                                                                    date,
                                                                                )}
                                                                            </Button>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            </section>
                                                        ),
                                                    )}
                                                </div>
                                                {hourlyDetailMode === 'hour' ? (
                                                    <div className="mt-3">
                                                        <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                                                            Pilih jam untuk
                                                            titik tertinggi per
                                                            menit
                                                        </div>
                                                        <div className="flex snap-x snap-proximity gap-2 overflow-x-auto pb-2">
                                                            {chartHourOptions.map(
                                                                (hour) => (
                                                                    <Button
                                                                        key={
                                                                            hour
                                                                        }
                                                                        type="button"
                                                                        variant="outline"
                                                                        onClick={() =>
                                                                            setChartHourlyHour(
                                                                                hour,
                                                                            )
                                                                        }
                                                                        className={
                                                                            chartHourlyHour ===
                                                                            hour
                                                                                ? 'shrink-0 snap-start rounded-xl border-cyan-600 bg-cyan-600 font-semibold text-white shadow-sm hover:bg-cyan-500'
                                                                                : 'shrink-0 snap-start rounded-xl border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-cyan-950/30'
                                                                        }
                                                                    >
                                                                        {hour}
                                                                    </Button>
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : null}
                                            </>
                                        ) : (
                                            <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 px-3 py-2.5 text-xs text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200">
                                                Menampilkan Detail Jam untuk
                                                seluruh rentang{' '}
                                                {formatDateLabel(startDate)} -{' '}
                                                {formatDateLabel(endDate)}.
                                            </div>
                                        )}
                                    </div>
                                ) : null}
                            </section>
                        ) : null}

                        {showData ? (
                            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white shadow-sm">
                                    <Table2 className="h-4 w-4" />
                                </span>
                                <span>
                                    <strong>Filter aktif.</strong> Data history
                                    siap ditampilkan.
                                </span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-400 text-amber-950 shadow-sm">
                                    <CalendarDays className="h-4 w-4" />
                                </span>
                                <span>
                                    <strong>Belum ada periode dipilih.</strong>{' '}
                                    Tentukan tanggal lalu terapkan filter.
                                </span>
                            </div>
                        )}

                        {showData ? (
                            <div
                                ref={chartPanelRef}
                                style={{
                                    backgroundColor:
                                        chartPalette.chartBackground,
                                }}
                                className={`relative mt-4 rounded-xl border border-slate-200 p-3 text-slate-900 shadow-sm dark:border-slate-800 dark:text-slate-100 ${
                                    isChartFullscreen
                                        ? 'overflow-auto p-4'
                                        : 'bg-white/90 dark:bg-slate-900/70'
                                }`}
                            >
                                <style>
                                    {`
                                    .history-chart-surface .recharts-surface {
                                        background: ${chartPalette.chartBackground};
                                    }
                                    .history-chart-surface .recharts-wrapper,
                                    .history-chart-surface .recharts-responsive-container {
                                        background: ${chartPalette.chartBackground};
                                    }
                                    .history-chart-surface .recharts-tooltip-cursor {
                                        fill: transparent !important;
                                        stroke: ${chartPalette.axisStroke} !important;
                                        stroke-opacity: 0.18 !important;
                                    }
                                    .history-chart-surface .recharts-brush rect {
                                        fill: ${chartPalette.brushBackground};
                                    }
                                    .history-chart-surface .recharts-brush-slide {
                                        fill: ${chartPalette.brushSlide};
                                        fill-opacity: ${isDarkMode ? '0.32' : '0.75'};
                                    }
                                    .history-chart-surface .recharts-brush-traveller rect {
                                        fill: ${chartPalette.brushTraveller};
                                        stroke: ${chartPalette.brushTraveller};
                                    }
                                    .history-chart-surface .recharts-brush-texts text {
                                        fill: ${chartPalette.tickColor};
                                    }
                                `}
                                </style>
                                <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                    <div>
                                        <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                            Chart Parameter (
                                            {detailLevel === 'jam'
                                                ? usesMinuteHourlyChart
                                                    ? `Detail Per Menit - ${formatDateLabel(activeChartHourlyDate)} ${chartHourlyHour}:00`
                                                    : usesDailyHourlyChart
                                                      ? `Detail Jam per Hari - ${formatDateLabel(activeChartHourlyDate)}`
                                                      : usesFullHourlyChart
                                                        ? `Detail Jam Full - ${formatDateLabel(startDate)} - ${formatDateLabel(endDate)}`
                                                        : 'Detail Jam'
                                                : 'Detail Hari'}
                                            )
                                        </div>
                                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Menampilkan index{' '}
                                            {chartStartIndex + 1}-
                                            {kwhChartData.length === 0
                                                ? 0
                                                : chartEndIndex + 1}{' '}
                                            dari {kwhChartData.length} titik
                                            data.
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => zoomChart('in')}
                                            disabled={kwhChartData.length <= 2}
                                            className="h-8 border-slate-300 bg-white px-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                                            title="Zoom in"
                                        >
                                            <ZoomIn className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => zoomChart('out')}
                                            disabled={kwhChartData.length <= 2}
                                            className="h-8 border-slate-300 bg-white px-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                                            title="Zoom out"
                                        >
                                            <ZoomOut className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={resetChartZoom}
                                            disabled={kwhChartData.length <= 2}
                                            className="h-8 border-slate-300 bg-white px-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                                            title="Reset zoom"
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={toggleChartFullscreen}
                                            disabled={kwhChartData.length === 0}
                                            className="h-8 border-cyan-300 bg-cyan-50 px-2 text-cyan-700 hover:bg-cyan-100 dark:border-cyan-700/60 dark:bg-cyan-500/10 dark:text-cyan-200 dark:hover:bg-cyan-500/20"
                                            title={
                                                isChartFullscreen
                                                    ? 'Keluar fullscreen'
                                                    : 'Fullscreen'
                                            }
                                        >
                                            {isChartFullscreen ? (
                                                <Minimize2 className="h-4 w-4" />
                                            ) : (
                                                <Maximize2 className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                                <div className="mb-3 flex flex-wrap gap-2">
                                    {chartAvailableParameters.map(
                                        (parameter) => (
                                            <Button
                                                key={parameter}
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    toggleChartParameter(
                                                        parameter,
                                                    )
                                                }
                                                className={
                                                    chartSelectedParameters.includes(
                                                        parameter,
                                                    )
                                                        ? 'h-8 border-cyan-300 bg-cyan-300 px-3 text-slate-950 hover:bg-cyan-200 dark:border-cyan-400 dark:bg-cyan-400 dark:hover:bg-cyan-300'
                                                        : 'h-8 border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
                                                }
                                            >
                                                + {parameter}
                                            </Button>
                                        ),
                                    )}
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
                                    <div
                                        style={{
                                            backgroundColor:
                                                chartPalette.chartBackground,
                                        }}
                                        className={`history-chart-surface rounded-lg ${
                                            isChartFullscreen
                                                ? 'h-[calc(100vh-260px)] min-h-[420px]'
                                                : 'h-[320px]'
                                        }`}
                                    >
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <ComposedChart
                                                data={kwhChartData}
                                                style={{
                                                    backgroundColor:
                                                        chartPalette.chartBackground,
                                                }}
                                                margin={{
                                                    top: 12,
                                                    right:
                                                        chartSecondaryAxisParameters.length >
                                                        0
                                                            ? 26
                                                            : 8,
                                                    bottom: 8,
                                                    left: 2,
                                                }}
                                            >
                                                <defs>
                                                    {chartSelectedParameters.map(
                                                        (parameter, index) => {
                                                            const color =
                                                                CHART_COLORS[
                                                                    index %
                                                                        CHART_COLORS.length
                                                                ];

                                                            return (
                                                                <linearGradient
                                                                    key={
                                                                        parameter
                                                                    }
                                                                    id={`history-area-gradient-${parameter}`}
                                                                    x1="0"
                                                                    y1="0"
                                                                    x2="0"
                                                                    y2="1"
                                                                >
                                                                    <stop
                                                                        offset="0%"
                                                                        stopColor={
                                                                            color
                                                                        }
                                                                        stopOpacity={
                                                                            0.35
                                                                        }
                                                                    />
                                                                    <stop
                                                                        offset="100%"
                                                                        stopColor={
                                                                            color
                                                                        }
                                                                        stopOpacity={
                                                                            0.04
                                                                        }
                                                                    />
                                                                </linearGradient>
                                                            );
                                                        },
                                                    )}
                                                </defs>
                                                <CartesianGrid
                                                    stroke={
                                                        chartPalette.gridStroke
                                                    }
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
                                                            chartRequestDetailLevel,
                                                        )
                                                    }
                                                    minTickGap={28}
                                                />
                                                <YAxis
                                                    yAxisId="primary"
                                                    hide={
                                                        chartPrimaryAxisParameters.length ===
                                                        0
                                                    }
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
                                                    width={72}
                                                    tickFormatter={(value) =>
                                                        formatChartYAxisLabel(
                                                            value,
                                                        )
                                                    }
                                                />
                                                <YAxis
                                                    yAxisId="secondary"
                                                    hide={
                                                        chartSecondaryAxisParameters.length ===
                                                        0
                                                    }
                                                    orientation="right"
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
                                                    width={72}
                                                    tickFormatter={(value) =>
                                                        formatChartYAxisLabel(
                                                            value,
                                                        )
                                                    }
                                                />
                                                <Tooltip
                                                    cursor={false}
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
                                                        formatMeasurementValue(
                                                            value,
                                                        ),
                                                        (() => {
                                                            const parameterName =
                                                                String(
                                                                    name ?? '-',
                                                                );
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
                                                    (parameter, index) => {
                                                        const color =
                                                            CHART_COLORS[
                                                                index %
                                                                    CHART_COLORS.length
                                                            ];
                                                        const yAxisId =
                                                            chartSecondaryAxisParameters.includes(
                                                                parameter,
                                                            )
                                                                ? 'secondary'
                                                                : 'primary';

                                                        if (
                                                            chartVisualType ===
                                                            'area'
                                                        ) {
                                                            return (
                                                                <Area
                                                                    key={
                                                                        parameter
                                                                    }
                                                                    type="monotone"
                                                                    yAxisId={
                                                                        yAxisId
                                                                    }
                                                                    dataKey={`values.${parameter}`}
                                                                    name={
                                                                        parameter
                                                                    }
                                                                    stroke={
                                                                        color
                                                                    }
                                                                    strokeWidth={
                                                                        2.2
                                                                    }
                                                                    fill={`url(#history-area-gradient-${parameter})`}
                                                                    fillOpacity={
                                                                        1
                                                                    }
                                                                    dot={false}
                                                                    isAnimationActive={
                                                                        false
                                                                    }
                                                                    connectNulls
                                                                />
                                                            );
                                                        }

                                                        if (
                                                            chartVisualType ===
                                                            'bar'
                                                        ) {
                                                            return (
                                                                <Bar
                                                                    key={
                                                                        parameter
                                                                    }
                                                                    yAxisId={
                                                                        yAxisId
                                                                    }
                                                                    dataKey={`values.${parameter}`}
                                                                    name={
                                                                        parameter
                                                                    }
                                                                    fill={color}
                                                                    fillOpacity={
                                                                        0.82
                                                                    }
                                                                    radius={[
                                                                        4, 4, 0,
                                                                        0,
                                                                    ]}
                                                                    isAnimationActive={
                                                                        false
                                                                    }
                                                                />
                                                            );
                                                        }

                                                        return (
                                                            <Line
                                                                key={parameter}
                                                                type="monotone"
                                                                yAxisId={
                                                                    yAxisId
                                                                }
                                                                dataKey={`values.${parameter}`}
                                                                name={parameter}
                                                                stroke={color}
                                                                strokeWidth={
                                                                    2.4
                                                                }
                                                                dot={false}
                                                                isAnimationActive={
                                                                    false
                                                                }
                                                                connectNulls
                                                            />
                                                        );
                                                    },
                                                )}
                                                <Brush
                                                    dataKey="label"
                                                    height={28}
                                                    travellerWidth={10}
                                                    startIndex={chartStartIndex}
                                                    endIndex={chartEndIndex}
                                                    stroke="#22d3ee"
                                                    fill={
                                                        chartPalette.brushBackground
                                                    }
                                                    tickFormatter={(value) =>
                                                        formatChartXAxisLabel(
                                                            String(value ?? ''),
                                                            chartRequestDetailLevel,
                                                        )
                                                    }
                                                    onChange={(range) =>
                                                        setChartBrushRange(
                                                            range ?? {
                                                                startIndex: 0,
                                                                endIndex:
                                                                    Math.max(
                                                                        kwhChartData.length -
                                                                            1,
                                                                        0,
                                                                    ),
                                                            },
                                                        )
                                                    }
                                                />
                                            </ComposedChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}
                                {isChartFullscreen ? (
                                    <>
                                        <div className="absolute top-1/2 right-4 z-30 flex -translate-y-1/2 flex-col gap-3">
                                            {hasMultiDayHourlyChart ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsFullscreenDateFilterOpen(
                                                            (open) => !open,
                                                        );
                                                    }}
                                                    className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-amber-300 bg-amber-300 text-amber-950 shadow-lg shadow-amber-500/25 transition hover:scale-105 hover:bg-amber-200 dark:border-amber-300/80 dark:bg-amber-300"
                                                    title={
                                                        isFullscreenDateFilterOpen
                                                            ? 'Sembunyikan filter tanggal'
                                                            : 'Filter tanggal detail jam'
                                                    }
                                                >
                                                    <CalendarDays className="h-5 w-5" />
                                                    <span className="pointer-events-none absolute right-full mr-2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 opacity-0 shadow-sm transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                                                        {isFullscreenDateFilterOpen
                                                            ? 'Sembunyikan filter'
                                                            : 'Filter tanggal'}
                                                    </span>
                                                </button>
                                            ) : null}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIsFullscreenFocusSheetOpen(
                                                        (open) => !open,
                                                    )
                                                }
                                                className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-slate-900 text-white shadow-lg shadow-slate-950/30 transition hover:scale-105 hover:bg-slate-800 dark:border-slate-500/70 dark:bg-slate-100 dark:text-slate-950 dark:shadow-slate-950/20 dark:hover:bg-white"
                                                title={
                                                    isFullscreenFocusSheetOpen
                                                        ? 'Sembunyikan panel fokus'
                                                        : 'Panel fokus chart'
                                                }
                                            >
                                                <LayoutPanelTop className="h-5 w-5" />
                                                <span className="pointer-events-none absolute right-full mr-2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 opacity-0 shadow-sm transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                                                    {isFullscreenFocusSheetOpen
                                                        ? 'Sembunyikan panel'
                                                        : 'Panel fokus'}
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIsFullscreenAxisSettingsOpen(
                                                        (open) => !open,
                                                    )
                                                }
                                                className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-violet-300 bg-violet-300 text-violet-950 shadow-lg shadow-violet-500/25 transition hover:scale-105 hover:bg-violet-200 dark:border-violet-300/80 dark:bg-violet-300"
                                                title={
                                                    isFullscreenAxisSettingsOpen
                                                        ? 'Sembunyikan pengaturan chart'
                                                        : 'Pengaturan chart'
                                                }
                                            >
                                                <Settings2 className="h-5 w-5" />
                                                <span className="pointer-events-none absolute right-full mr-2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 opacity-0 shadow-sm transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                                                    {isFullscreenAxisSettingsOpen
                                                        ? 'Sembunyikan pengaturan'
                                                        : 'Pengaturan chart'}
                                                </span>
                                            </button>

                                            {hasFullscreenChartTableData ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsFullscreenTableOpen(
                                                            (open) => !open,
                                                        );
                                                    }}
                                                    className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-cyan-300 bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:scale-105 hover:bg-cyan-300 dark:border-cyan-300/80 dark:bg-cyan-300"
                                                    title={
                                                        isFullscreenTableOpen
                                                            ? 'Sembunyikan tabel'
                                                            : 'Tampilkan tabel'
                                                    }
                                                >
                                                    <Table2 className="h-5 w-5" />
                                                    <span className="pointer-events-none absolute right-full mr-2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 opacity-0 shadow-sm transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                                                        {isFullscreenTableOpen
                                                            ? 'Sembunyikan tabel'
                                                            : 'Tampilkan tabel'}
                                                    </span>
                                                </button>
                                            ) : null}
                                        </div>

                                        <div
                                            className={`absolute inset-0 z-35 transition duration-300 ${
                                                isFullscreenFocusSheetOpen
                                                    ? 'pointer-events-auto bg-black/60 opacity-100 backdrop-blur-sm'
                                                    : 'pointer-events-none bg-black/0 opacity-0'
                                            }`}
                                            onClick={() =>
                                                setIsFullscreenFocusSheetOpen(
                                                    false,
                                                )
                                            }
                                            aria-hidden="true"
                                        />

                                        <div
                                            className={`pointer-events-none absolute inset-x-0 bottom-0 z-45 flex justify-center transition duration-300 ${
                                                isFullscreenFocusSheetOpen
                                                    ? 'translate-y-0 opacity-100'
                                                    : 'translate-y-10 opacity-0'
                                            }`}
                                        >
                                            <div
                                                className={`pointer-events-auto flex h-[48vh] min-h-[320px] w-full flex-col overflow-hidden rounded-t-[28px] border-t border-slate-200 bg-white text-slate-900 shadow-2xl shadow-black/30 ${
                                                    isFullscreenFocusSheetOpen
                                                        ? ''
                                                        : 'pointer-events-none'
                                                }`}
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                            >
                                                <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 text-slate-900">
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 ring-1 ring-slate-200">
                                                                <LayoutPanelTop className="h-5 w-5" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="truncate text-base font-semibold">
                                                                    Panel Fokus
                                                                    Chart
                                                                </div>
                                                                <div className="mt-1 text-sm text-slate-500">
                                                                    Panel
                                                                    kontrol
                                                                    fullscreen.
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setIsFullscreenFocusSheetOpen(
                                                                false,
                                                            )
                                                        }
                                                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                                                        title="Tutup panel fokus"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <div className="grid min-h-0 flex-1 gap-4 overflow-hidden bg-white p-5 lg:grid-cols-[1.2fr_0.8fr]">
                                                    <div className="grid min-h-0 gap-4 md:grid-cols-2">
                                                        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900">
                                                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                                                Bentuk Chart
                                                            </div>
                                                            <div className="mt-3 flex flex-wrap gap-2">
                                                                {(
                                                                    [
                                                                        'line',
                                                                        'area',
                                                                        'bar',
                                                                    ] as ChartVisualType[]
                                                                ).map(
                                                                    (
                                                                        option,
                                                                    ) => (
                                                                        <button
                                                                            key={
                                                                                option
                                                                            }
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setChartVisualType(
                                                                                    option,
                                                                                )
                                                                            }
                                                                            className={`rounded-xl border px-3 py-2 text-sm font-medium capitalize transition ${
                                                                                chartVisualType ===
                                                                                option
                                                                                    ? 'border-cyan-300 bg-cyan-300 text-slate-950 shadow-sm'
                                                                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                                            }`}
                                                                        >
                                                                            {
                                                                                option
                                                                            }
                                                                        </button>
                                                                    ),
                                                                )}
                                                            </div>
                                                            <div className="mt-4 text-sm text-slate-600">
                                                                {chartVisualType ===
                                                                'line'
                                                                    ? 'Line cocok untuk membaca perubahan dan perbandingan antar parameter.'
                                                                    : chartVisualType ===
                                                                        'area'
                                                                      ? 'Area memberi penekanan ke volume perubahan sepanjang waktu.'
                                                                      : 'Bar memudahkan pembacaan nilai per titik saat ingin lihat selisih per jam.'}
                                                            </div>
                                                        </div>
                                                        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900">
                                                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                                                Ringkasan Aktif
                                                            </div>
                                                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                                                    <div className="text-xs text-slate-500">
                                                                        Mode
                                                                    </div>
                                                                    <div className="mt-1 text-sm font-semibold text-slate-900">
                                                                        {detailLevel ===
                                                                        'jam'
                                                                            ? hourlyDetailMode ===
                                                                              'daily'
                                                                                ? 'Detail Jam per Hari'
                                                                                : hourlyDetailMode ===
                                                                                    'hour'
                                                                                  ? 'Detail Per Menit'
                                                                                  : 'Detail Jam Full'
                                                                            : 'Detail Hari'}
                                                                    </div>
                                                                </div>
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                                                    <div className="text-xs text-slate-500">
                                                                        Parameter
                                                                    </div>
                                                                    <div className="mt-1 text-sm font-semibold text-slate-900">
                                                                        {
                                                                            chartSelectedParameters.length
                                                                        }{' '}
                                                                        aktif
                                                                    </div>
                                                                </div>
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
                                                                    <div className="text-xs text-slate-500">
                                                                        Rentang
                                                                        aktif
                                                                    </div>
                                                                    <div className="mt-1 text-sm font-semibold text-slate-900">
                                                                        {usesMinuteHourlyChart
                                                                            ? `${formatDateLabel(activeChartHourlyDate)} - ${chartHourlyHour}:00`
                                                                            : usesDailyHourlyChart
                                                                              ? formatDateLabel(
                                                                                    activeChartHourlyDate,
                                                                                )
                                                                              : `${formatDateLabel(chartStartDate)} - ${formatDateLabel(chartEndDate)}`}
                                                                    </div>
                                                                </div>
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
                                                                    <div className="text-xs text-slate-500">
                                                                        Titik
                                                                        data
                                                                        terlihat
                                                                    </div>
                                                                    <div className="mt-1 text-sm font-semibold text-slate-900">
                                                                        {
                                                                            fullscreenTableRows.length
                                                                        }{' '}
                                                                        dari{' '}
                                                                        {
                                                                            kwhChartData.length
                                                                        }{' '}
                                                                        titik
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 md:col-span-2">
                                                            <div className="flex items-center justify-between gap-3">
                                                                <div>
                                                                    <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                                                        Multi
                                                                        Axis Y
                                                                    </div>
                                                                    <div className="mt-1 text-sm text-slate-600">
                                                                        Klik
                                                                        parameter
                                                                        untuk
                                                                        pindah
                                                                        axis
                                                                        kiri
                                                                        atau
                                                                        kanan.
                                                                    </div>
                                                                </div>
                                                                {chartSelectedParameters.length >
                                                                1 ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setSecondaryAxisParameters(
                                                                                [],
                                                                            )
                                                                        }
                                                                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                                                    >
                                                                        Reset
                                                                        Axis
                                                                    </button>
                                                                ) : null}
                                                            </div>
                                                            <div className="mt-4 flex flex-wrap gap-2">
                                                                {chartSelectedParameters.map(
                                                                    (
                                                                        parameter,
                                                                    ) => {
                                                                        const isSecondaryAxis =
                                                                            chartSecondaryAxisParameters.includes(
                                                                                parameter,
                                                                            );

                                                                        return (
                                                                            <button
                                                                                key={
                                                                                    parameter
                                                                                }
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    toggleSecondaryAxisParameter(
                                                                                        parameter,
                                                                                    )
                                                                                }
                                                                                className={`rounded-2xl border px-3 py-2 text-left transition ${
                                                                                    isSecondaryAxis
                                                                                        ? 'border-amber-300 bg-amber-300 text-slate-950 shadow-sm'
                                                                                        : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                                                                                }`}
                                                                            >
                                                                                <div className="text-sm font-semibold">
                                                                                    {
                                                                                        parameter
                                                                                    }
                                                                                </div>
                                                                                <div className="mt-1 text-xs text-slate-500">
                                                                                    {isSecondaryAxis
                                                                                        ? 'Axis kanan'
                                                                                        : 'Axis kiri'}
                                                                                    {parameterUnits[
                                                                                        parameter
                                                                                    ]
                                                                                        ? ` - ${parameterUnits[parameter]}`
                                                                                        : ''}
                                                                                </div>
                                                                            </button>
                                                                        );
                                                                    },
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex min-h-0 flex-col gap-4">
                                                        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900">
                                                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                                                Akses Cepat
                                                            </div>
                                                            <div className="mt-4 grid gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (
                                                                            hasMultiDayHourlyChart
                                                                        ) {
                                                                            setIsFullscreenDateFilterOpen(
                                                                                true,
                                                                            );
                                                                        }
                                                                        setIsFullscreenFocusSheetOpen(
                                                                            false,
                                                                        );
                                                                    }}
                                                                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                                                >
                                                                    <span>
                                                                        Buka
                                                                        Detail
                                                                        Jam
                                                                    </span>
                                                                    <CalendarDays className="h-4 w-4 text-cyan-600" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setIsFullscreenAxisSettingsOpen(
                                                                            true,
                                                                        );
                                                                        setIsFullscreenFocusSheetOpen(
                                                                            false,
                                                                        );
                                                                    }}
                                                                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                                                >
                                                                    <span>
                                                                        Buka
                                                                        Pengaturan
                                                                        Chart
                                                                    </span>
                                                                    <Settings2 className="h-4 w-4 text-violet-600" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (
                                                                            hasFullscreenChartTableData
                                                                        ) {
                                                                            setIsFullscreenTableOpen(
                                                                                true,
                                                                            );
                                                                        }
                                                                        setIsFullscreenFocusSheetOpen(
                                                                            false,
                                                                        );
                                                                    }}
                                                                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                                                >
                                                                    <span>
                                                                        Buka
                                                                        Tabel
                                                                        Data
                                                                    </span>
                                                                    <Table2 className="h-4 w-4 text-cyan-600" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <div className="min-h-0 flex-1 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900">
                                                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                                                Mode Fokus
                                                            </div>
                                                            <div className="mt-4 space-y-3 text-sm text-slate-600">
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                                                                    Backdrop
                                                                    tetap gelap
                                                                    supaya
                                                                    perhatian
                                                                    masuk ke
                                                                    panel utama.
                                                                </div>
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                                                                    Panel
                                                                    sekarang
                                                                    naik dari
                                                                    bawah ke
                                                                    atas dan
                                                                    memenuhi
                                                                    lebar layar.
                                                                </div>
                                                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                                                                    Isi panel
                                                                    dibuat putih
                                                                    polos supaya
                                                                    lebih bersih
                                                                    dan mudah
                                                                    dibaca.
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {isFullscreenAxisSettingsOpen &&
                                        chartSelectedParameters.length > 0 ? (
                                            <div
                                                data-draggable-overlay
                                                style={
                                                    fullscreenAxisSettingsPosition
                                                        ? fullscreenAxisSettingsPosition
                                                        : undefined
                                                }
                                                className={`z-40 w-[min(420px,calc(100%-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 ${
                                                    fullscreenAxisSettingsPosition
                                                        ? 'absolute'
                                                        : 'absolute top-4 right-20'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                                                    <div
                                                        onPointerDown={(
                                                            event,
                                                        ) =>
                                                            startOverlayDrag(
                                                                'axis-settings',
                                                                event,
                                                            )
                                                        }
                                                        onPointerMove={(
                                                            event,
                                                        ) =>
                                                            moveOverlayDrag(
                                                                'axis-settings',
                                                                event,
                                                            )
                                                        }
                                                        onPointerUp={
                                                            stopOverlayDrag
                                                        }
                                                        onPointerCancel={
                                                            stopOverlayDrag
                                                        }
                                                        className="min-w-0 flex-1 cursor-move touch-none select-none"
                                                        title="Geser card"
                                                    >
                                                        <div className="truncate text-sm font-semibold">
                                                            Pengaturan Chart
                                                        </div>
                                                        <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                                            Atur bentuk chart
                                                            dan axis tiap
                                                            parameter.
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setIsFullscreenAxisSettingsOpen(
                                                                false,
                                                            )
                                                        }
                                                        className="rounded-md p-1 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                                                        title="Tutup pengaturan axis"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <div className="space-y-3 p-4">
                                                    <div className="rounded-xl border border-violet-200/70 bg-violet-50/80 p-3 dark:border-violet-500/20 dark:bg-violet-500/10">
                                                        <div className="mb-2 text-xs font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-200">
                                                            Bentuk Chart
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setChartVisualType(
                                                                        'line',
                                                                    )
                                                                }
                                                                className={`rounded-lg border px-3 py-2 text-left transition ${
                                                                    chartVisualType ===
                                                                    'line'
                                                                        ? 'border-violet-300 bg-white text-violet-900 shadow-sm dark:border-violet-400/40 dark:bg-slate-950 dark:text-violet-100'
                                                                        : 'border-violet-200/70 bg-transparent text-violet-700 hover:bg-white/70 dark:border-violet-500/20 dark:text-violet-200 dark:hover:bg-slate-900'
                                                                }`}
                                                            >
                                                                <div className="text-sm font-medium">
                                                                    Line
                                                                </div>
                                                                <div className="mt-1 text-xs opacity-80">
                                                                    Fokus ke
                                                                    garis dan
                                                                    perbandingan.
                                                                </div>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setChartVisualType(
                                                                        'area',
                                                                    )
                                                                }
                                                                className={`rounded-lg border px-3 py-2 text-left transition ${
                                                                    chartVisualType ===
                                                                    'area'
                                                                        ? 'border-violet-300 bg-white text-violet-900 shadow-sm dark:border-violet-400/40 dark:bg-slate-950 dark:text-violet-100'
                                                                        : 'border-violet-200/70 bg-transparent text-violet-700 hover:bg-white/70 dark:border-violet-500/20 dark:text-violet-200 dark:hover:bg-slate-900'
                                                                }`}
                                                            >
                                                                <div className="text-sm font-medium">
                                                                    Area
                                                                </div>
                                                                <div className="mt-1 text-xs opacity-80">
                                                                    Tampilkan
                                                                    area isi di
                                                                    bawah kurva.
                                                                </div>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setChartVisualType(
                                                                        'bar',
                                                                    )
                                                                }
                                                                className={`rounded-lg border px-3 py-2 text-left transition ${
                                                                    chartVisualType ===
                                                                    'bar'
                                                                        ? 'border-violet-300 bg-white text-violet-900 shadow-sm dark:border-violet-400/40 dark:bg-slate-950 dark:text-violet-100'
                                                                        : 'border-violet-200/70 bg-transparent text-violet-700 hover:bg-white/70 dark:border-violet-500/20 dark:text-violet-200 dark:hover:bg-slate-900'
                                                                }`}
                                                            >
                                                                <div className="text-sm font-medium">
                                                                    Bar
                                                                </div>
                                                                <div className="mt-1 text-xs opacity-80">
                                                                    Tampilkan
                                                                    batang untuk
                                                                    tiap titik.
                                                                </div>
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {chartSelectedParameters.length >
                                                    1 ? (
                                                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                                <div className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                                                                    Multi Axis Y
                                                                </div>
                                                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                                    Axis kiri
                                                                    default,
                                                                    pindahkan ke
                                                                    kanan bila
                                                                    perlu
                                                                </div>
                                                            </div>
                                                            <div className="grid gap-2">
                                                                {chartSelectedParameters.map(
                                                                    (
                                                                        parameter,
                                                                    ) => {
                                                                        const unit =
                                                                            resolveParameterUnit(
                                                                                parameter,
                                                                                parameterUnits,
                                                                            );

                                                                        return (
                                                                            <button
                                                                                key={
                                                                                    parameter
                                                                                }
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    toggleSecondaryAxisParameter(
                                                                                        parameter,
                                                                                    )
                                                                                }
                                                                                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
                                                                                    chartSecondaryAxisParameters.includes(
                                                                                        parameter,
                                                                                    )
                                                                                        ? 'border-violet-300 bg-white text-violet-900 shadow-sm dark:border-violet-500/40 dark:bg-slate-950 dark:text-violet-100'
                                                                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900'
                                                                                }`}
                                                                            >
                                                                                <span className="min-w-0">
                                                                                    <span className="block truncate text-sm font-medium">
                                                                                        {
                                                                                            parameter
                                                                                        }
                                                                                    </span>
                                                                                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                                                                                        {unit ===
                                                                                        ''
                                                                                            ? 'Tanpa unit'
                                                                                            : `Unit ${unit}`}
                                                                                    </span>
                                                                                </span>
                                                                                <span
                                                                                    className={`rounded-md px-2 py-1 text-xs font-medium ${
                                                                                        chartSecondaryAxisParameters.includes(
                                                                                            parameter,
                                                                                        )
                                                                                            ? 'bg-violet-200 text-violet-900 dark:bg-violet-400/20 dark:text-violet-100'
                                                                                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                                                                    }`}
                                                                                >
                                                                                    {chartSecondaryAxisParameters.includes(
                                                                                        parameter,
                                                                                    )
                                                                                        ? 'Axis kanan'
                                                                                        : 'Axis kiri'}
                                                                                </span>
                                                                            </button>
                                                                        );
                                                                    },
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                                                            Multi axis aktif
                                                            jika parameter yang
                                                            dipilih lebih dari
                                                            satu.
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : null}

                                        {hasMultiDayHourlyChart ? (
                                            <>
                                                <div
                                                    className={`absolute inset-0 z-35 bg-black/70 transition duration-300 ${
                                                        isFullscreenDateFilterOpen
                                                            ? 'pointer-events-auto opacity-100 backdrop-blur-md'
                                                            : 'pointer-events-none opacity-0 backdrop-blur-none'
                                                    }`}
                                                    onClick={() =>
                                                        setIsFullscreenDateFilterOpen(
                                                            false,
                                                        )
                                                    }
                                                    aria-hidden="true"
                                                />
                                                <div
                                                    className={`pointer-events-none absolute inset-x-0 bottom-0 z-45 flex justify-center px-4 pb-5 transition duration-300 ${
                                                        isFullscreenDateFilterOpen
                                                            ? 'translate-y-0 opacity-100'
                                                            : 'translate-y-12 opacity-0'
                                                    }`}
                                                >
                                                    <div
                                                        className={`pointer-events-auto w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 text-slate-900 shadow-2xl ring-1 shadow-black/25 ring-white/70 backdrop-blur-xl dark:border-white/15 dark:bg-slate-950/90 dark:text-white dark:shadow-black/60 dark:ring-white/10 ${
                                                            isFullscreenDateFilterOpen
                                                                ? ''
                                                                : 'pointer-events-none'
                                                        }`}
                                                        onClick={(event) =>
                                                            event.stopPropagation()
                                                        }
                                                    >
                                                        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white px-4 py-4 dark:border-white/10 dark:bg-slate-950">
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-100">
                                                                    <CalendarDays className="h-5 w-5" />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="truncate text-sm font-semibold">
                                                                        Filter
                                                                        Detail
                                                                        Jam
                                                                    </div>
                                                                    <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-300">
                                                                        Pilih
                                                                        hari,
                                                                        lalu
                                                                        pilih
                                                                        jam
                                                                        untuk
                                                                        melihat
                                                                        titik
                                                                        tertinggi
                                                                        per
                                                                        menit.
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setIsFullscreenDateFilterOpen(
                                                                        false,
                                                                    )
                                                                }
                                                                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                                                                title="Tutup filter tanggal"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                        <div className="max-h-[72vh] overflow-auto bg-slate-50/70 p-4 dark:bg-white/5">
                                                            <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr_1fr]">
                                                                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950/70">
                                                                    <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">
                                                                        Mode
                                                                        Detail
                                                                    </div>
                                                                    <div className="mt-3 grid gap-2">
                                                                        {(
                                                                            [
                                                                                {
                                                                                    key: 'daily',
                                                                                    label: 'Per Hari',
                                                                                    description:
                                                                                        'Chart jam untuk satu hari.',
                                                                                },
                                                                                {
                                                                                    key: 'hour',
                                                                                    label: 'Per Menit',
                                                                                    description:
                                                                                        'Pilih jam, tampilkan titik tertinggi per menit.',
                                                                                },
                                                                                {
                                                                                    key: 'full',
                                                                                    label: 'Full Range',
                                                                                    description:
                                                                                        'Chart jam untuk seluruh rentang tanggal.',
                                                                                },
                                                                            ] as Array<{
                                                                                key: HourlyDetailMode;
                                                                                label: string;
                                                                                description: string;
                                                                            }>
                                                                        ).map(
                                                                            (
                                                                                option,
                                                                            ) => (
                                                                                <button
                                                                                    key={
                                                                                        option.key
                                                                                    }
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        setHourlyDetailMode(
                                                                                            option.key,
                                                                                        )
                                                                                    }
                                                                                    className={`rounded-xl border px-3 py-2 text-left transition ${
                                                                                        hourlyDetailMode ===
                                                                                        option.key
                                                                                            ? 'border-cyan-300 bg-cyan-300 text-slate-950 shadow-sm'
                                                                                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10'
                                                                                    }`}
                                                                                >
                                                                                    <div className="text-sm font-semibold">
                                                                                        {
                                                                                            option.label
                                                                                        }
                                                                                    </div>
                                                                                    <div className="mt-1 text-xs opacity-75">
                                                                                        {
                                                                                            option.description
                                                                                        }
                                                                                    </div>
                                                                                </button>
                                                                            ),
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950/70">
                                                                    <div className="flex items-center justify-between gap-3">
                                                                        <div>
                                                                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">
                                                                                Pilih
                                                                                Hari
                                                                            </div>
                                                                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                                                Hari
                                                                                aktif:{' '}
                                                                                {formatDateLabel(
                                                                                    activeChartHourlyDate,
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                        <CalendarDays className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
                                                                    </div>
                                                                    <div className="mt-3 grid max-h-52 grid-cols-2 gap-2 overflow-auto pr-1 sm:grid-cols-3">
                                                                        {hourlyChartDateOptions.map(
                                                                            (
                                                                                date,
                                                                            ) => (
                                                                                <button
                                                                                    key={
                                                                                        date
                                                                                    }
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        setChartHourlyDate(
                                                                                            date,
                                                                                        )
                                                                                    }
                                                                                    className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                                                                                        activeChartHourlyDate ===
                                                                                        date
                                                                                            ? 'border-cyan-300 bg-cyan-300 font-semibold text-slate-950 shadow-sm'
                                                                                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10'
                                                                                    }`}
                                                                                >
                                                                                    {formatShortDateLabel(
                                                                                        date,
                                                                                    )}
                                                                                </button>
                                                                            ),
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950/70">
                                                                    <div className="flex items-center justify-between gap-3">
                                                                        <div>
                                                                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">
                                                                                Pilih
                                                                                Jam
                                                                            </div>
                                                                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                                                {hourlyDetailMode ===
                                                                                'hour'
                                                                                    ? `Jam ${chartHourlyHour}:00`
                                                                                    : 'Aktif saat mode Per Menit.'}
                                                                            </div>
                                                                        </div>
                                                                        <Clock3 className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
                                                                    </div>
                                                                    <div
                                                                        className={`mt-3 grid max-h-52 grid-cols-4 gap-2 overflow-auto pr-1 sm:grid-cols-6 ${
                                                                            hourlyDetailMode ===
                                                                            'hour'
                                                                                ? ''
                                                                                : 'opacity-55'
                                                                        }`}
                                                                    >
                                                                        {chartHourOptions.map(
                                                                            (
                                                                                hour,
                                                                            ) => (
                                                                                <button
                                                                                    key={
                                                                                        hour
                                                                                    }
                                                                                    type="button"
                                                                                    disabled={
                                                                                        hourlyDetailMode !==
                                                                                        'hour'
                                                                                    }
                                                                                    onClick={() =>
                                                                                        setChartHourlyHour(
                                                                                            hour,
                                                                                        )
                                                                                    }
                                                                                    className={`rounded-xl border px-2 py-2 text-sm transition disabled:cursor-not-allowed ${
                                                                                        chartHourlyHour ===
                                                                                            hour &&
                                                                                        hourlyDetailMode ===
                                                                                            'hour'
                                                                                            ? 'border-cyan-300 bg-cyan-300 font-semibold text-slate-950 shadow-sm'
                                                                                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10'
                                                                                    }`}
                                                                                >
                                                                                    {
                                                                                        hour
                                                                                    }
                                                                                </button>
                                                                            ),
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-300">
                                                                {hourlyDetailMode ===
                                                                'full'
                                                                    ? `Menampilkan seluruh rentang jam dari ${formatDateLabel(startDate)} - ${formatDateLabel(endDate)}.`
                                                                    : hourlyDetailMode ===
                                                                        'hour'
                                                                      ? `Menampilkan titik tertinggi per menit pada ${formatDateLabel(activeChartHourlyDate)}, jam ${chartHourlyHour}:00.`
                                                                      : `Menampilkan detail jam pada ${formatDateLabel(activeChartHourlyDate)}.`}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        ) : null}

                                        {isFullscreenTableOpen &&
                                        hasFullscreenChartTableData ? (
                                            <div
                                                data-draggable-overlay
                                                style={
                                                    fullscreenTablePosition
                                                        ? {
                                                              top: fullscreenTablePosition.top,
                                                          }
                                                        : undefined
                                                }
                                                className={`z-40 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 ${
                                                    fullscreenTablePosition
                                                        ? 'absolute inset-x-4'
                                                        : 'absolute inset-x-4 bottom-4'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                                                    <div
                                                        onPointerDown={(
                                                            event,
                                                        ) =>
                                                            startOverlayDrag(
                                                                'table',
                                                                event,
                                                            )
                                                        }
                                                        onPointerMove={(
                                                            event,
                                                        ) =>
                                                            moveOverlayDrag(
                                                                'table',
                                                                event,
                                                            )
                                                        }
                                                        onPointerUp={
                                                            stopOverlayDrag
                                                        }
                                                        onPointerCancel={
                                                            stopOverlayDrag
                                                        }
                                                        className="flex min-w-0 flex-1 cursor-move touch-none items-center gap-2 select-none"
                                                        title="Geser card"
                                                    >
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-200">
                                                            <Table2 className="h-4 w-4" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="truncate text-sm font-semibold">
                                                                Tabel Data Chart
                                                            </div>
                                                            <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                                <span>
                                                                    {detailLevel ===
                                                                    'jam'
                                                                        ? chartRequestDetailLevel ===
                                                                          'menit'
                                                                            ? 'Detail Menit'
                                                                            : 'Detail Jam'
                                                                        : 'Detail Hari'}
                                                                </span>
                                                                <span>
                                                                    {
                                                                        fullscreenTableColumns.length
                                                                    }{' '}
                                                                    parameter
                                                                </span>
                                                                <span>
                                                                    {
                                                                        fullscreenTableRows.length
                                                                    }{' '}
                                                                    /{' '}
                                                                    {
                                                                        kwhChartData.length
                                                                    }{' '}
                                                                    titik data
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setIsFullscreenTableOpen(
                                                                false,
                                                            )
                                                        }
                                                        className="rounded-md p-1 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                                                        title="Tutup tabel"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <div className="max-h-[48vh] overflow-auto px-4 pt-3 pb-4">
                                                    <table className="min-w-full border-separate border-spacing-0 text-xs">
                                                        <thead className="sticky top-0 z-10">
                                                            <tr>
                                                                <th className="border-y border-slate-200 bg-slate-100 px-3 py-2.5 text-left font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                                                                    Waktu
                                                                </th>
                                                                {fullscreenTableColumns.map(
                                                                    (
                                                                        column,
                                                                    ) => (
                                                                        <th
                                                                            key={
                                                                                column
                                                                            }
                                                                            className="border-y border-slate-200 bg-slate-100 px-3 py-2.5 text-right font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                                                                        >
                                                                            <span>
                                                                                {
                                                                                    column
                                                                                }
                                                                            </span>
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
                                                                                    return null;
                                                                                }

                                                                                return (
                                                                                    <span className="ml-1 font-normal text-slate-400">
                                                                                        (
                                                                                        {
                                                                                            unit
                                                                                        }

                                                                                        )
                                                                                    </span>
                                                                                );
                                                                            })()}
                                                                        </th>
                                                                    ),
                                                                )}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {fullscreenTableRows.map(
                                                                (
                                                                    row,
                                                                    rowIndex,
                                                                ) => (
                                                                    <tr
                                                                        key={
                                                                            row.label
                                                                        }
                                                                        className={
                                                                            rowIndex %
                                                                                2 ===
                                                                            0
                                                                                ? 'bg-white dark:bg-slate-950'
                                                                                : 'bg-slate-50/70 dark:bg-slate-900/45'
                                                                        }
                                                                    >
                                                                        <td className="border-b border-slate-100 px-3 py-2.5 whitespace-nowrap text-slate-600 dark:border-slate-800 dark:text-slate-300">
                                                                            {formatChartTableLabel(
                                                                                row.label,
                                                                                chartRequestDetailLevel,
                                                                            )}
                                                                        </td>
                                                                        {fullscreenTableColumns.map(
                                                                            (
                                                                                column,
                                                                            ) => {
                                                                                const value =
                                                                                    row
                                                                                        .values[
                                                                                        column
                                                                                    ];

                                                                                return (
                                                                                    <td
                                                                                        key={`${row.label}-${column}`}
                                                                                        className="border-b border-slate-100 px-3 py-2.5 text-right whitespace-nowrap dark:border-slate-800"
                                                                                    >
                                                                                        {value ===
                                                                                        null ? (
                                                                                            <span className="text-slate-400">
                                                                                                -
                                                                                            </span>
                                                                                        ) : (
                                                                                            <span className="inline-flex min-w-20 justify-end rounded-md bg-cyan-50 px-2 py-1 font-semibold text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-200">
                                                                                                {formatMeasurementValue(
                                                                                                    value,
                                                                                                )}
                                                                                            </span>
                                                                                        )}
                                                                                    </td>
                                                                                );
                                                                            },
                                                                        )}
                                                                    </tr>
                                                                ),
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                                    <span>
                                                        Menampilkan{' '}
                                                        {
                                                            fullscreenTableRows.length
                                                        }{' '}
                                                        dari{' '}
                                                        {kwhChartData.length}{' '}
                                                        titik data chart.
                                                    </span>
                                                    <span className="text-slate-400">
                                                        Geser dari header untuk
                                                        memindahkan tabel.
                                                    </span>
                                                </div>
                                            </div>
                                        ) : null}
                                    </>
                                ) : null}
                            </div>
                        ) : null}

                        {showData ? (
                            <div className="mt-4 rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                <div className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                                    Tabel Data Sensor Lokasi (ikut filter
                                    tanggal)
                                </div>
                                {tableRows.length === 0 ||
                                (tableData?.columns?.length ?? 0) === 0 ? (
                                    <div className="rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-4 text-sm text-amber-700 dark:border-amber-700/40 dark:bg-amber-500/10 dark:text-amber-100">
                                        Data tabel belum tersedia untuk filter
                                        ini.
                                    </div>
                                ) : (
                                    <>
                                        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                                            <table className="min-w-full text-sm">
                                                <thead className="bg-slate-100 dark:bg-slate-900/80">
                                                    <tr>
                                                        <th className="px-3 py-2 text-left text-slate-600 dark:text-slate-300">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    sortTable(
                                                                        'measured_at',
                                                                    )
                                                                }
                                                                className="inline-flex items-center gap-1.5 rounded-md text-left font-semibold transition hover:text-cyan-700 dark:hover:text-cyan-200"
                                                            >
                                                                Waktu Ukur
                                                                <TableSortIcon
                                                                    active={
                                                                        tableSortBy ===
                                                                        'measured_at'
                                                                    }
                                                                    direction={
                                                                        tableSortDir
                                                                    }
                                                                />
                                                            </button>
                                                        </th>
                                                        {tableData?.columns.map(
                                                            (column) => (
                                                                <th
                                                                    key={column}
                                                                    className="px-3 py-2 text-right text-slate-600 dark:text-slate-300"
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            sortTable(
                                                                                column,
                                                                            )
                                                                        }
                                                                        className="ml-auto inline-flex items-center justify-end gap-1.5 rounded-md text-right font-semibold transition hover:text-cyan-700 dark:hover:text-cyan-200"
                                                                    >
                                                                        <span>
                                                                            {
                                                                                column
                                                                            }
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
                                                                        </span>
                                                                        <TableSortIcon
                                                                            active={
                                                                                tableSortBy ===
                                                                                column
                                                                            }
                                                                            direction={
                                                                                tableSortDir
                                                                            }
                                                                        />
                                                                    </button>
                                                                </th>
                                                            ),
                                                        )}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {tableRows.map((row) => (
                                                        <tr
                                                            key={
                                                                row.measured_at
                                                            }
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
                                                                        row
                                                                            .values[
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
                                                                                : formatMeasurementValue(
                                                                                      value,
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
                                                    Total {tableMeta.total}{' '}
                                                    data, halaman{' '}
                                                    {tableMeta.current_page}/
                                                    {tableMeta.last_page}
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

function TableSortIcon({
    active,
    direction,
}: {
    active: boolean;
    direction: SortDirection;
}) {
    if (!active) {
        return <ArrowUpDown className="h-3.5 w-3.5 opacity-45" />;
    }

    if (direction === 'asc') {
        return <ArrowUp className="h-3.5 w-3.5 text-cyan-600" />;
    }

    return <ArrowDown className="h-3.5 w-3.5 text-cyan-600" />;
}

function getNextSortDirection(direction: SortDirection): SortDirection {
    return direction === 'asc' ? 'desc' : 'asc';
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

function formatShortDateLabel(value: string) {
    if (value.trim() === '') {
        return '-';
    }

    const parsed = parseIsoDate(value);
    return parsed.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
    });
}

function formatDayOfMonthLabel(value: string) {
    if (value.trim() === '') {
        return '-';
    }

    return parseIsoDate(value).toLocaleDateString('id-ID', {
        day: '2-digit',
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

function formatChartTableLabel(
    value: string,
    detailLevel: ChartRequestDetailLevel,
) {
    if (value.trim() === '') {
        return '-';
    }

    if (detailLevel === 'hari' && isIsoDate(value)) {
        return formatDateLabel(value);
    }

    return formatDateTimeLabel(value.includes(' ') ? value : value);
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

    return ['jam', 'hari'];
}

function getDateRangeOptions(startDate: string, endDate: string) {
    if (!isIsoDate(startDate) || !isIsoDate(endDate)) {
        return [];
    }

    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);

    if (end.getTime() < start.getTime()) {
        return [];
    }

    const dates: string[] = [];
    const cursor = new Date(start);

    while (cursor.getTime() <= end.getTime()) {
        dates.push(formatIsoDate(cursor));
        cursor.setDate(cursor.getDate() + 1);
    }

    return dates;
}

function clampNumber(value: number, minimum: number, maximum: number) {
    return Math.min(Math.max(value, minimum), maximum);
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
    detailLevel: ChartRequestDetailLevel,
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
        if (detailLevel === 'jam' || detailLevel === 'menit') {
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

    if (
        (detailLevel === 'jam' || detailLevel === 'menit') &&
        trimmed.length >= 16
    ) {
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

    if (Math.abs(numeric) >= 1_000_000) {
        return numeric.toLocaleString('id-ID', {
            notation: 'compact',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        });
    }

    return numeric.toLocaleString('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function formatMeasurementValue(value: string | number | undefined): string {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
        return '-';
    }

    return numeric.toLocaleString('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}
