import { FrownTwoTone, SmileTwoTone } from '@ant-design/icons';
import { usePage } from '@inertiajs/react';
import { Button, ColorPicker, Modal, Select, Switch, notification } from 'antd';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import DashboardLayout from '@/body/body';
import BreakdownChart from '@/pages/kantor/pme/main/breakdown/components/chart';
import DateTimeRangePicker from '@/pages/kantor/pme/main/detail/private_component/datepicker';
import HealthDonutCard from '@/pages/kantor/pme/main/detail/private_component/donut';
import VoltageTableCard from '@/pages/kantor/pme/main/detail/private_component/table';
import TableModal from '@/pages/kantor/pme/main/detail/private_component/table-modal';
import TrapeziumCard from '@/pages/kantor/pme/main/detail/private_component/trapezium';

import DownloadCard from '../private_component/download';
import Spike from '../private_component/spike';

type PowerRow = {
    id: number;
    voltage: number;
    current: number;
    power: number;
    created_at: string;
    updated_at: string;
};

type PowerPagination = {
    data: PowerRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};
type rowsVoltage = {
    id: number;
    voltage: number;
    created_at: string;
};
type VoltageFilters = {
    search?: string;
    status?: 'all' | 'low' | 'normal' | 'high';
    sortBy?: 'time' | 'voltage' | 'status';
    sortDir?: 'asc' | 'desc';
    perPage?: number;
    rangeActive?: boolean;
    startDate?: string;
    startTime?: string;
    endDate?: string;
    endTime?: string;
};

type AnomalyFilters = {
    search?: string;
    sortDir?: 'asc' | 'desc';
    sortBy?: 'time' | 'voltage' | 'status';
    rangeActive?: boolean;
    startDate?: string;
    startTime?: string;
    endDate?: string;
    endTime?: string;
};

type VoltageApiResponse = {
    data: PowerPagination;
    filters: VoltageFilters;
};

type VoltageChartResponse = {
    chart: rowsVoltage[];
    filters: VoltageFilters;
};

type VoltageCacheEntry = {
    key: string;
    payload: VoltageApiResponse;
    createdAt: number;
};
type StatusDataMode = 'all' | 'abnormal';

const VOLTAGE_DB_NAME = 'mes-cache';
const VOLTAGE_DB_VERSION = 2;
const VOLTAGE_STORE_NAME = 'detail-voltage';

const pad2 = (value: number) => String(value).padStart(2, '0');

const buildListParams = (filters: VoltageFilters, page: number) => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    if (filters.perPage) params.set('perPage', String(filters.perPage));
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.sortDir) params.set('sortDir', filters.sortDir);
    if (filters.rangeActive !== undefined) {
        params.set('rangeActive', filters.rangeActive ? '1' : '0');
    }
    if (filters.startDate) params.set('startDate', filters.startDate);
    if (filters.startTime) params.set('startTime', filters.startTime);
    if (filters.endDate) params.set('endDate', filters.endDate);
    if (filters.endTime) params.set('endTime', filters.endTime);
    return params;
};

const buildChartParams = (filters: VoltageFilters, range: string) => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.rangeActive !== undefined) {
        params.set('rangeActive', filters.rangeActive ? '1' : '0');
    }
    if (filters.startDate) params.set('startDate', filters.startDate);
    if (filters.startTime) params.set('startTime', filters.startTime);
    if (filters.endDate) params.set('endDate', filters.endDate);
    if (filters.endTime) params.set('endTime', filters.endTime);
    if (range) params.set('range', range);
    return params;
};

const resolveStatusDataMode = (value: string | null): StatusDataMode =>
    value === 'abnormal' ? 'abnormal' : 'all';

const applyStatusDataMode = (params: URLSearchParams, mode: StatusDataMode) => {
    if (mode === 'abnormal') {
        params.set('status_data', 'abnormal');
    } else {
        params.delete('status_data');
    }
};

const getVoltageEndpoint = (mode: StatusDataMode) =>
    mode === 'abnormal' ? '/api/detail/voltage/anomaly' : '/api/detail/voltage';

const getVoltageCachePrefix = (mode: StatusDataMode) =>
    mode === 'abnormal' ? 'voltage-anomaly' : 'voltage';

const openVoltageDb = (): Promise<IDBDatabase | null> => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
        return Promise.resolve(null);
    }
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(VOLTAGE_DB_NAME, VOLTAGE_DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(VOLTAGE_STORE_NAME)) {
                db.createObjectStore(VOLTAGE_STORE_NAME, { keyPath: 'key' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

const getCachedVoltage = async (
    key: string,
): Promise<VoltageCacheEntry | null> => {
    try {
        const db = await openVoltageDb();
        if (!db) return null;
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(VOLTAGE_STORE_NAME, 'readonly');
            const store = tx.objectStore(VOLTAGE_STORE_NAME);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result ?? null);
            request.onerror = () => reject(request.error);
        });
    } catch {
        return null;
    }
};

const setCachedVoltage = async (
    key: string,
    payload: VoltageApiResponse,
): Promise<void> => {
    try {
        const db = await openVoltageDb();
        if (!db) return;
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(VOLTAGE_STORE_NAME, 'readwrite');
            const store = tx.objectStore(VOLTAGE_STORE_NAME);
            store.put({ key, payload, createdAt: Date.now() });
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    } catch {
        // ignore cache write errors
    }
};

const clearCachedVoltage = async (): Promise<boolean> => {
    try {
        const db = await openVoltageDb();
        if (!db) return false;
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(VOLTAGE_STORE_NAME, 'readwrite');
            const store = tx.objectStore(VOLTAGE_STORE_NAME);
            store.clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        return true;
    } catch {
        return false;
    }
};

const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
        date.getDate(),
    )}`;
};

const formatTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
};

const toTimestamp = (date: string, time: string) => {
    const ts = new Date(`${date}T${time}:00`).getTime();
    return Number.isNaN(ts) ? 0 : ts;
};

const parseCreatedAt = (value: string, fallbackIndex: number) => {
    const parsed = new Date(value);
    let date = '';
    let time = '';
    if (!Number.isNaN(parsed.getTime())) {
        date = `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(
            parsed.getDate(),
        )}`;
        time = `${pad2(parsed.getHours())}:${pad2(parsed.getMinutes())}`;
    } else {
        const match = String(value).match(
            /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/,
        );
        if (match) {
            date = match[1];
            time = match[2];
        } else {
            date = formatDate(value);
            time = formatTime(value);
        }
    }
    let ts = toTimestamp(date, time);
    if (!ts) ts = fallbackIndex;
    return { date, time, ts };
};

export default function VoltageDetail() {
    const [, setIsFilterActive] = useState(true);
    const [isTableModalOpen, setIsTableModalOpen] = useState(false);
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [data, setData] = useState<PowerPagination | null>(null);
    const [statusDataMode, setStatusDataMode] = useState<StatusDataMode>('all');
    const [errorData, setErrorData] = useState<PowerRow[]>([]);
    const [errorPagination, setErrorPagination] =
        useState<PowerPagination | null>(null);
    const [errorFilters, setErrorFilters] = useState<
        Pick<
            VoltageFilters,
            'search' | 'status' | 'sortBy' | 'sortDir' | 'perPage'
        >
    >({
        search: '',
        status: 'all',
        sortBy: 'time',
        sortDir: 'desc',
        perPage: 6,
    });
    const [errorQuery, setErrorQuery] = useState('');
    const [errorStatus, setErrorStatus] = useState<
        'all' | 'low' | 'normal' | 'high'
    >('all');
    const [errorSortBy, setErrorSortBy] = useState<
        'time' | 'voltage' | 'status'
    >('time');
    const [errorSortDir, setErrorSortDir] = useState<'asc' | 'desc'>('desc');
    const [errorPerPage, setErrorPerPage] = useState(6);
    const [errorLoading, setErrorLoading] = useState(false);
    const [chart, setChart] = useState<rowsVoltage[]>([]);
    const [filters, setFilters] = useState<VoltageFilters>({});
    const [chartColor, setChartColor] = useState('#8b5cf6');
    const [chartVariant, setChartVariant] = useState<
        'area' | 'line' | 'area-line'
    >('area');
    const [chartRange, setChartRange] = useState<'1d' | '1w' | '1m' | '1y'>(
        '1d',
    );
    const [chartGradient, setChartGradient] = useState(true);
    const [chartGradientMode, setChartGradientMode] = useState<
        'fade' | 'two-color'
    >('fade');
    const [chartGradientTo, setChartGradientTo] = useState('#93c5fd');
    const [refLineMin, setRefLineMin] = useState<number | ''>('');
    const [refLineMax, setRefLineMax] = useState<number | ''>('');
    const [isChartModalOpen, setIsChartModalOpen] = useState(false);
    const [api, contextHolder] = notification.useNotification();
    const hasNotifiedRef = useRef(false);
    const page = usePage();

    const handleActiveChange = (active: boolean) => {
        setIsFilterActive(active);
        if (!hasNotifiedRef.current) {
            hasNotifiedRef.current = true;
            return;
        }

        api.open({
            message: active ? 'Filter aktif' : 'Filter nonaktif',
            description: active
                ? 'Rentang waktu diaktifkan.'
                : 'Rentang waktu dinonaktifkan.',
            icon: active ? (
                <SmileTwoTone twoToneColor="#34c3eb" />
            ) : (
                <FrownTwoTone twoToneColor="#ff4d4f" />
            ),
            duration: 3,
        });
    };

    const fetchChart = useCallback(
        async (
            nextFilters: VoltageFilters,
            range: '1d' | '1w' | '1m' | '1y',
        ) => {
            const params = buildChartParams(nextFilters, range);

            try {
                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] chart fetch init', {
                        url: `/api/chart?${params.toString()}`,
                        range,
                        filters: nextFilters,
                    });
                }

                const response = await fetch(`/api/chart?${params.toString()}`);
                if (import.meta.env.DEV) {
                    console.log(
                        '[voltage-detail] chart response',
                        response.status,
                    );
                }
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }
                const payload = (await response.json()) as VoltageChartResponse;
                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] chart payload', {
                        chartLen: payload.chart?.length ?? 0,
                        firstChartRow: payload.chart?.[0],
                    });
                }
                setChart(payload.chart || []);
            } catch (error: any) {
                if (import.meta.env.DEV) {
                    console.error('[voltage-detail] chart fetch error', error);
                }
                api.open({
                    message: 'Gagal memuat chart voltage',
                    description: 'Coba refresh atau periksa koneksi.',
                    duration: 3,
                });
            }
        },
        [api],
    );

    const fetchVoltage = useCallback(
        async (overrides?: VoltageFilters & { page?: number }) => {
            const nextFilters = {
                ...filters,
                ...overrides,
            };
            const nextPage = overrides?.page ?? data?.current_page ?? 1;
            const params = buildListParams(nextFilters, nextPage);
            applyStatusDataMode(params, statusDataMode);
            const endpoint = getVoltageEndpoint(statusDataMode);
            const cachePrefix = getVoltageCachePrefix(statusDataMode);

            try {
                const cacheKey = `${cachePrefix}:${params.toString()}`;
                const cached = await getCachedVoltage(cacheKey);
                if (cached && cached.payload.data?.current_page === nextPage) {
                    hasNotifiedRef.current = false;
                    setData(cached.payload.data);
                    setFilters(cached.payload.filters || {});
                    setIsFilterActive(
                        cached.payload.filters?.rangeActive ?? true,
                    );
                    void fetchChart(nextFilters, chartRange);
                    return;
                }

                const response = await fetch(
                    `${endpoint}?${params.toString()}`,
                );
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }
                const payload = (await response.json()) as VoltageApiResponse;
                hasNotifiedRef.current = false;
                setData(payload.data);

                setFilters(payload.filters || {});
                setIsFilterActive(payload.filters?.rangeActive ?? true);
                void fetchChart(nextFilters, chartRange);
                await setCachedVoltage(cacheKey, payload);
            } catch (error: any) {
                api.open({
                    message: 'Gagal memuat data voltage',
                    description: 'Coba refresh atau periksa koneksi.',
                    duration: 3,
                });
            }
        },
        [
            api,
            chartRange,
            data?.current_page,
            fetchChart,
            filters,
            statusDataMode,
        ],
    );

    const anomalyFetchTable = useCallback(
        async (overrides?: VoltageFilters & { page?: number }) => {
            const nextFilters = {
                ...filters,
                ...overrides,
            };
            const nextPage = overrides?.page ?? data?.current_page ?? 1;
            const params = buildListParams(nextFilters, nextPage);

            try {
                const cacheKey = `voltage-anomaly:${params.toString()}`;
                const cached = await getCachedVoltage(cacheKey);
                if (cached && cached.payload.data?.current_page === nextPage) {
                    hasNotifiedRef.current = false;
                    setData(cached.payload.data);
                    setFilters(cached.payload.filters || {});
                    setIsFilterActive(
                        cached.payload.filters?.rangeActive ?? true,
                    );
                    return;
                }

                const response = await fetch(
                    `/api/detail/voltage/anomaly?${params.toString()}`,
                );
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }
                const payload = (await response.json()) as VoltageApiResponse;
                hasNotifiedRef.current = false;
                setData(payload.data);
                setFilters(payload.filters || {});
                setIsFilterActive(payload.filters?.rangeActive ?? true);
                await setCachedVoltage(cacheKey, payload);
            } catch (error: any) {
                api.open({
                    message: 'Gagal memuat data anomali voltage',
                    description: 'Coba refresh atau periksa koneksi.',
                    duration: 3,
                });
            }
        },
        [api, data?.current_page, filters],
    );

    const handleClearCache = useCallback(() => {
        Modal.confirm({
            title: 'Hapus cache voltage?',
            content:
                'Cache tersimpan di browser akan dihapus. Setelah itu data akan diambil ulang dari server.',
            okText: 'Hapus',
            cancelText: 'Batal',
            okButtonProps: { danger: true },
            onOk: async () => {
                const ok = await clearCachedVoltage();
                if (!ok) {
                    api.open({
                        message: 'Gagal menghapus cache',
                        description: 'IndexedDB tidak tersedia atau error.',
                        duration: 3,
                    });
                    return;
                }

                api.open({
                    message: 'Cache berhasil dihapus',
                    description: 'Memuat ulang data terbaru...',
                    duration: 2,
                });

                await fetchVoltage({ page: 1 });
            },
        });
    }, [api, fetchVoltage]);

    const fetchTableOnly = useCallback(
        async (overrides?: VoltageFilters & { page?: number }) => {
            const nextFilters = {
                ...filters,
                ...overrides,
            };
            const nextPage = overrides?.page ?? data?.current_page ?? 1;
            const params = buildListParams(nextFilters, nextPage);
            applyStatusDataMode(params, statusDataMode);
            const endpoint = getVoltageEndpoint(statusDataMode);
            const cachePrefix = getVoltageCachePrefix(statusDataMode);

            try {
                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] table fetch init', {
                        page: nextPage,
                        url: `${endpoint}?${params.toString()}`,
                        filters: nextFilters,
                        statusDataMode,
                    });
                }
                const cacheKey = `${cachePrefix}:${params.toString()}`;
                const cached = await getCachedVoltage(cacheKey);
                if (cached && cached.payload.data?.current_page === nextPage) {
                    if (import.meta.env.DEV) {
                        console.log('[voltage-detail] table cache hit', {
                            key: cacheKey,
                            currentPage: cached.payload.data?.current_page,
                            totalPages: cached.payload.data?.last_page,
                        });
                    }
                    setData(cached.payload.data);
                    setFilters((prev) => {
                        const next = cached.payload.filters || {};
                        return {
                            ...prev,
                            ...next,
                            rangeActive: prev.rangeActive ?? next.rangeActive,
                            startDate: prev.startDate ?? next.startDate,
                            startTime: prev.startTime ?? next.startTime,
                            endDate: prev.endDate ?? next.endDate,
                            endTime: prev.endTime ?? next.endTime,
                        };
                    });
                    return;
                }

                setIsTableLoading(true);

                const response = await fetch(
                    `${endpoint}?${params.toString()}`,
                );
                if (import.meta.env.DEV) {
                    console.log(
                        '[voltage-detail] table response',
                        response.status,
                    );
                }
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }
                const payload = (await response.json()) as VoltageApiResponse;
                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] table payload', {
                        currentPage: payload.data?.current_page,
                        totalPages: payload.data?.last_page,
                        dataLen: payload.data?.data?.length ?? 0,
                    });
                }
                setData(payload.data);
                setFilters((prev) => {
                    const next = payload.filters || {};
                    return {
                        ...prev,
                        ...next,
                        rangeActive: prev.rangeActive ?? next.rangeActive,
                        startDate: prev.startDate ?? next.startDate,
                        startTime: prev.startTime ?? next.startTime,
                        endDate: prev.endDate ?? next.endDate,
                        endTime: prev.endTime ?? next.endTime,
                    };
                });
                await setCachedVoltage(cacheKey, payload);
            } catch (error: any) {
                if (import.meta.env.DEV) {
                    console.error('[voltage-detail] table fetch error', error);
                }
                api.open({
                    message: 'Gagal memuat data voltage',
                    description: 'Coba refresh atau periksa koneksi.',
                    duration: 3,
                });
            } finally {
                setIsTableLoading(false);
            }
        },
        [api, data?.current_page, filters, statusDataMode],
    );

    useEffect(() => {
        const controller = new AbortController();
        const queryIndex = page.url.indexOf('?');
        const queryString =
            queryIndex >= 0 ? page.url.slice(queryIndex + 1) : '';
        const params = new URLSearchParams(queryString);
        const nextStatusDataMode = resolveStatusDataMode(
            params.get('status_data'),
        );
        setStatusDataMode(nextStatusDataMode);
        const initialFilters: VoltageFilters = {
            search: params.get('search') || undefined,
            status:
                (params.get('status') as VoltageFilters['status']) || undefined,
            sortBy:
                (params.get('sortBy') as VoltageFilters['sortBy']) || undefined,
            sortDir:
                (params.get('sortDir') as VoltageFilters['sortDir']) ||
                undefined,
            perPage: params.get('perPage')
                ? Number(params.get('perPage'))
                : undefined,
            rangeActive: params.get('rangeActive') === '1',
            startDate: params.get('startDate') || undefined,
            startTime: params.get('startTime') || undefined,
            endDate: params.get('endDate') || undefined,
            endTime: params.get('endTime') || undefined,
        };

        const initialPage = params.get('page') ? Number(params.get('page')) : 1;
        const initialParams = buildListParams(
            initialFilters,
            Number.isFinite(initialPage) && initialPage > 0 ? initialPage : 1,
        );
        applyStatusDataMode(initialParams, nextStatusDataMode);
        const endpoint = getVoltageEndpoint(nextStatusDataMode);
        const cachePrefix = getVoltageCachePrefix(nextStatusDataMode);
        const apiUrl = `${endpoint}?${initialParams.toString()}`;

        if (import.meta.env.DEV) {
            console.log('[voltage-detail] fetch init', apiUrl, {
                initialFilters,
                queryString,
            });
        }

        void fetchChart(initialFilters, chartRange);

        (async () => {
            const cacheKey = `${cachePrefix}:${initialParams.toString()}`;
            const cached = await getCachedVoltage(cacheKey);

            if (cached) {
                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] cache hit', {
                        key: cacheKey,
                    });
                }
                hasNotifiedRef.current = false;
                setData(cached.payload.data);
                setFilters(cached.payload.filters || initialFilters);
                setIsFilterActive(
                    cached.payload.filters?.rangeActive ??
                        initialFilters.rangeActive ??
                        true,
                );
                return;
            }

            try {
                const response = await fetch(apiUrl, {
                    signal: controller.signal,
                });
                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] response', response.status);
                }

                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                const payload = (await response.json()) as VoltageApiResponse;

                if (import.meta.env.DEV) {
                    console.log('[voltage-detail] payload', {
                        dataLen: payload.data?.data?.length ?? 0,
                        filters: payload.filters,
                    });
                }

                hasNotifiedRef.current = false;
                setData(payload.data);

                setFilters(payload.filters || initialFilters);
                setIsFilterActive(
                    payload.filters?.rangeActive ??
                        initialFilters.rangeActive ??
                        true,
                );

                await setCachedVoltage(cacheKey, payload);
            } catch (error: any) {
                if (error?.name === 'AbortError') return;
                console.error('[voltage-detail] fetch error', error);
                api.open({
                    message: 'Gagal memuat data voltage',
                    description: 'Coba refresh atau periksa koneksi.',
                    duration: 3,
                });
            }
        })();

        return () => controller.abort();
    }, [api, chartRange, page.url]);

    // useEffect(() => {
    //     asy;
    // });

    const mappedData = useMemo(
        () =>
            (data?.data || []).map((row, index) => {
                const parsed = parseCreatedAt(row.created_at, index);
                return {
                    ts: parsed.ts,
                    time: parsed.time,
                    date: parsed.date,
                    day: parsed.date,
                    voltage: Number(row.voltage),
                };
            }),
        [data],
    );

    const dataChart = useMemo(
        () =>
            (chart || []).map((row: rowsVoltage, index) => {
                const parsed = parseCreatedAt(row.created_at, index);
                const timeLabel =
                    chartRange === '1d' ? parsed.time : parsed.date;
                return {
                    ts: parsed.ts,
                    time: timeLabel,
                    date: parsed.date,
                    day: parsed.date,
                    voltage: Number(row.voltage),
                };
            }),
        [chart, chartRange],
    );

    const effectiveData = dataChart.length ? dataChart : mappedData;
    const chartData = dataChart.length ? dataChart : [];
    const total = effectiveData.reduce((acc, x) => acc + x.voltage, 0);
    const avg = effectiveData.length ? total / effectiveData.length : 0;
    const downCount = effectiveData.filter((x) => x.voltage <= 0).length;
    const healthPercent = effectiveData.length
        ? Math.round(
              ((effectiveData.length - downCount) / effectiveData.length) * 100,
          )
        : 0;
    const isHealthy = healthPercent >= 90;
    const anomalyList = effectiveData.filter(
        (x) => x.voltage < 220 || x.voltage > 230,
    );
    const errorPages = Math.max(1, errorPagination?.last_page ?? 1);
    const errorPage = Math.min(errorPagination?.current_page ?? 1, errorPages);
    const chartRangeLabel = {
        '1d': '1 Day',
        '1w': '1 Week',
        '1m': '1 Month',
        '1y': '1 Year',
    }[chartRange];

    return (
        <DashboardLayout title="detail Voltage">
            {contextHolder}

            <BreakdownChart
                position="henshin"
                data={chartData}
                subtitle="Grafik perubahan voltage (tanpa filter)"
                rangeLabel={chartRangeLabel}
                rangeOptions={[
                    { key: '1d', label: '1D' },
                    { key: '1w', label: '1W' },
                    { key: '1m', label: '1M' },
                    { key: '1y', label: '1Y' },
                ]}
                activeRange={chartRange}
                onRangeChange={(key) => {
                    const next = key as '1d' | '1w' | '1m' | '1y';
                    setChartRange(next);
                    void fetchChart(filters, next);
                }}
                accentColor={chartColor}
                variant={chartVariant}
                useGradient={chartGradient}
                gradientMode={chartGradientMode}
                gradientToColor={chartGradientTo}
                referenceLines={[
                    ...(refLineMin !== ''
                        ? [
                              {
                                  value: Number(refLineMin),
                                  label: `Min ${refLineMin}V`,
                                  color: '#f97316',
                                  strokeDasharray: '5 4',
                              },
                          ]
                        : []),
                    ...(refLineMax !== ''
                        ? [
                              {
                                  value: Number(refLineMax),
                                  label: `Max ${refLineMax}V`,
                                  color: '#ef4444',
                                  strokeDasharray: '5 4',
                              },
                          ]
                        : []),
                ]}
                showSettingsButton
                onOpenSettings={() => setIsChartModalOpen(true)}
            />
            <Modal
                title={
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-semibold text-white">
                            MES
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-slate-900">
                                Setting Chart
                            </div>
                            <div className="text-xs text-slate-500">
                                Atur tipe tampilan dan warna grafik
                            </div>
                        </div>
                    </div>
                }
                open={isChartModalOpen}
                onCancel={() => setIsChartModalOpen(false)}
                footer={null}
                destroyOnClose
            >
                <div className="flex flex-col gap-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-600">
                            Tipe Chart
                        </div>
                        <Select
                            value={chartVariant}
                            onChange={(value) =>
                                setChartVariant(
                                    value as 'area' | 'line' | 'area-line',
                                )
                            }
                            className="w-full"
                            options={[
                                { value: 'area', label: 'Area' },
                                { value: 'line', label: 'Line' },
                                { value: 'area-line', label: 'Area + Line' },
                            ]}
                        />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-600">
                            Warna
                        </div>
                        <ColorPicker
                            value={chartColor}
                            format="hex"
                            showText={(color) =>
                                color.toHexString().toUpperCase()
                            }
                            onChangeComplete={(color) =>
                                setChartColor(color.toHexString())
                            }
                        />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-600">
                            Gradien
                        </div>
                        <div className="flex items-center justify-between text-sm text-slate-600">
                            <span>Gunakan gradient area</span>
                            <Switch
                                checked={chartGradient}
                                onChange={setChartGradient}
                            />
                        </div>
                        {chartGradient && (
                            <div className="mt-3 flex flex-col gap-3">
                                <div>
                                    <div className="mb-2 text-[11px] font-semibold text-slate-500">
                                        Tipe Gradien
                                    </div>
                                    <Select
                                        value={chartGradientMode}
                                        onChange={(value) =>
                                            setChartGradientMode(
                                                value as 'fade' | 'two-color',
                                            )
                                        }
                                        className="w-full"
                                        options={[
                                            {
                                                value: 'fade',
                                                label: 'Atas warna, bawah transparan',
                                            },
                                            {
                                                value: 'two-color',
                                                label: 'Dua warna',
                                            },
                                        ]}
                                    />
                                </div>
                                {chartGradientMode === 'two-color' && (
                                    <div>
                                        <div className="mb-2 text-[11px] font-semibold text-slate-500">
                                            Warna bawah
                                        </div>
                                        <ColorPicker
                                            value={chartGradientTo}
                                            format="hex"
                                            showText={(color) =>
                                                color
                                                    .toHexString()
                                                    .toUpperCase()
                                            }
                                            onChangeComplete={(color) =>
                                                setChartGradientTo(
                                                    color.toHexString(),
                                                )
                                            }
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-600">
                            Garis Pembanding (Y)
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <div className="mb-1 text-[11px] font-semibold text-slate-500">
                                    Batas Bawah (Min)
                                </div>
                                <input
                                    type="number"
                                    value={refLineMin}
                                    onChange={(event) =>
                                        setRefLineMin(
                                            event.target.value === ''
                                                ? ''
                                                : Number(event.target.value),
                                        )
                                    }
                                    placeholder="contoh: 220"
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                            <div>
                                <div className="mb-1 text-[11px] font-semibold text-slate-500">
                                    Batas Atas (Max)
                                </div>
                                <input
                                    type="number"
                                    value={refLineMax}
                                    onChange={(event) =>
                                        setRefLineMax(
                                            event.target.value === ''
                                                ? ''
                                                : Number(event.target.value),
                                        )
                                    }
                                    placeholder="contoh: 230"
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-600">
                            Cache
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="text-xs text-slate-500">
                                Jika data terasa tidak berubah, hapus cache agar
                                ambil ulang dari server.
                            </div>
                            <Button danger onClick={handleClearCache}>
                                Hapus Cache
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>
            <div className="mt-2 flex w-full flex-col gap-3 lg:flex-row">
                <div className="flex w-full flex-col gap-x-3 gap-y-2 lg:w-2/3">
                    <DateTimeRangePicker
                        defaultActive={filters?.rangeActive ?? true}
                        initialStartDate={filters?.startDate || '2026-01-10'}
                        initialEndDate={filters?.endDate || '2026-01-10'}
                        initialStartTime={filters?.startTime || '00:00'}
                        initialEndTime={filters?.endTime || '23:30'}
                        onActiveChange={handleActiveChange}
                        onConfirm={async ({
                            startDate,
                            endDate,
                            startTime,
                            endTime,
                            isActive,
                        }) => {
                            await fetchVoltage({
                                page: 1,
                                perPage: filters?.perPage ?? 30,
                                search: filters?.search || undefined,
                                status: filters?.status || 'all',
                                sortBy: filters?.sortBy || 'time',
                                sortDir: filters?.sortDir || 'asc',
                                rangeActive: isActive,
                                startDate,
                                startTime,
                                endDate,
                                endTime,
                            });
                        }}
                        onRefresh={async ({
                            startDate,
                            endDate,
                            startTime,
                            endTime,
                            isActive,
                        }) => {
                            await fetchVoltage({
                                page: 1,
                                perPage: filters?.perPage ?? 30,
                                search: filters?.search || undefined,
                                status: filters?.status || 'all',
                                sortBy: filters?.sortBy || 'time',
                                sortDir: filters?.sortDir || 'asc',
                                rangeActive: isActive,
                                startDate,
                                startTime,
                                endDate,
                                endTime,
                            });
                        }}
                    />
                    <div className="hidden w-1/3 md:w-full lg:block">
                        <div className="flex items-center justify-between">
                            <div className="text-sm font-semibold text-slate-900">
                                Tabel Voltage
                            </div>
                            <Button
                                size="small"
                                type="primary"
                                onClick={() => setIsTableModalOpen(true)}
                            >
                                Lihat Full
                            </Button>
                        </div>
                        <div className="mt-2">
                            <VoltageTableCard
                                data={mappedData}
                                loading={isTableLoading}
                                onQuery={(payload) =>
                                    fetchTableOnly({
                                        page: payload.page,
                                        search: payload.search,
                                        status: payload.status,
                                        sortBy: payload.sortBy,
                                        sortDir: payload.sortDir,
                                    })
                                }
                                pagination={{
                                    currentPage: data?.current_page || 1,
                                    totalPages: data?.last_page || 1,
                                    perPage: data?.per_page || 0,
                                    total: data?.total || 0,
                                }}
                                filters={filters}
                            />
                        </div>
                    </div>
                    <DownloadCard />
                </div>
                <div className="mt-2 w-full sm:mt-0 md:w-1/3 lg:block">
                    <HealthDonutCard
                        healthPercent={healthPercent}
                        downCount={downCount}
                        totalCount={effectiveData.length}
                        isHealthy={isHealthy}
                    />
                    <Spike
                        anomalyCount={anomalyList.length}
                        downCount={downCount}
                        totalCount={effectiveData.length}
                        isHealthy={isHealthy}
                    />
                    <div className="mt-4">
                        <TrapeziumCard healthPercent={healthPercent} />
                    </div>
                </div>
            </div>
            <TableModal
                open={isTableModalOpen}
                onClose={() => setIsTableModalOpen(false)}
                data={mappedData}
                loading={isTableLoading}
                onQuery={(payload) =>
                    fetchTableOnly({
                        page: payload.page,
                        search: payload.search,
                        status: payload.status,
                        sortBy: payload.sortBy,
                        sortDir: payload.sortDir,
                    })
                }
                pagination={{
                    currentPage: data?.current_page || 1,
                    totalPages: data?.last_page || 1,
                    perPage: data?.per_page || 0,
                    total: data?.total || 0,
                }}
                filters={filters}
            />

            <div className="mt-4 w-full">
                <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm">
                    <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-emerald-100/70 blur-2xl" />
                    <div className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-sky-200/60 blur-2xl" />
                    <div className="relative">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <div className="text-sm font-semibold text-slate-800">
                                    List Error
                                </div>
                                <div className="text-xs text-slate-500">
                                    List All Error
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full bg-red-100 px-3 py-1 font-semibold text-red-700">
                                    Total{' '}
                                    {errorPagination?.total ?? errorData.length}
                                </span>
                                <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-700">
                                    Abnormal Voltage
                                </span>
                                <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-600">
                                    Terbaru:{' '}
                                    {errorData[0]
                                        ? `${formatDate(
                                              errorData[0].created_at,
                                          )} ${formatTime(
                                              errorData[0].created_at,
                                          )}`
                                        : '-'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
