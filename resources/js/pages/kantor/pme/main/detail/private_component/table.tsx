import { useEffect, useMemo, useState } from 'react';

import { VoltageDaily } from '@/pages/kantor/pme/main/breakdown/components/types';

type VoltageTableCardProps = {
    data: VoltageDaily[];
    title?: string;
    subtitle?: string;
    pageSize?: number;
    loading?: boolean;
    onQuery?: (payload: {
        page: number;
        search?: string;
        status?: 'all' | 'low' | 'normal' | 'high';
        sortBy?: 'time' | 'voltage' | 'status';
        sortDir?: 'asc' | 'desc';
    }) => void;
    pagination?: {
        currentPage: number;
        totalPages: number;
        perPage: number;
        total: number;
    };
    filters?: {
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
};

export default function VoltageTableCard({
    data,
    title = 'Tabel Data',
    subtitle = 'View Data',
    pageSize = 8,
    loading = false,
    onQuery,
    pagination,
    filters,
}: VoltageTableCardProps) {
    const isServerSide = Boolean(pagination);
    const effectivePerPage = filters?.perPage ?? pageSize;
    const pageInfo = pagination || {
        currentPage: 1,
        totalPages: 1,
        perPage: effectivePerPage,
        total: data.length,
    };
    const [page, setPage] = useState(1);
    const [loadingSeconds, setLoadingSeconds] = useState(0);
    const [query, setQuery] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState<
        'all' | 'low' | 'normal' | 'high'
    >(filters?.status || 'all');
    const [sortBy, setSortBy] = useState<'time' | 'voltage' | 'status'>(
        filters?.sortBy || 'time',
    );
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>(
        filters?.sortDir || 'asc',
    );
    const normalizedQuery = query.trim().toLowerCase();

    useEffect(() => {
        if (!filters) return;
        setQuery(filters.search || '');
        setStatusFilter(filters.status || 'all');
        setSortBy(filters.sortBy || 'time');
        setSortDir(filters.sortDir || 'asc');
    }, [filters?.search, filters?.status, filters?.sortBy, filters?.sortDir]);

    useEffect(() => {
        if (!loading) {
            setLoadingSeconds(0);
            return;
        }
        setLoadingSeconds(0);
        const intervalId = window.setInterval(() => {
            setLoadingSeconds((prev) => prev + 1);
        }, 1000);
        return () => window.clearInterval(intervalId);
    }, [loading]);

    const filteredData = useMemo(() => {
        if (isServerSide) return data;
        const base = data.filter((row) => {
            const status =
                row.voltage < 220
                    ? 'low'
                    : row.voltage > 230
                      ? 'high'
                      : 'normal';

            const matchQuery =
                !normalizedQuery ||
                row.day.toLowerCase().includes(normalizedQuery) ||
                row.time.toLowerCase().includes(normalizedQuery) ||
                `${row.voltage}`.includes(normalizedQuery) ||
                status.includes(normalizedQuery);

            const matchStatus =
                statusFilter === 'all' ? true : status === statusFilter;

            return matchQuery && matchStatus;
        });

        const sorted = [...base].sort((a, b) => {
            const statusA =
                a.voltage < 220 ? 'low' : a.voltage > 230 ? 'high' : 'normal';
            const statusB =
                b.voltage < 220 ? 'low' : b.voltage > 230 ? 'high' : 'normal';

            let cmp = 0;
            if (sortBy === 'voltage') {
                cmp = a.voltage - b.voltage;
            } else if (sortBy === 'status') {
                cmp = statusA.localeCompare(statusB);
            } else {
                const aKey = `${a.day} ${a.time}`;
                const bKey = `${b.day} ${b.time}`;
                cmp = aKey.localeCompare(bKey);
            }

            return sortDir === 'asc' ? cmp : -cmp;
        });

        return sorted;
    }, [data, isServerSide, normalizedQuery, sortBy, sortDir, statusFilter]);

    const totalPages = isServerSide
        ? Math.max(1, pageInfo.totalPages || 1)
        : Math.max(1, Math.ceil(filteredData.length / pageSize));
    const safePage = isServerSide
        ? Math.min(pageInfo.currentPage || 1, totalPages)
        : Math.min(page, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const pagedData = useMemo(
        () =>
            isServerSide
                ? filteredData
                : filteredData.slice(startIndex, startIndex + pageSize),
        [filteredData, isServerSide, startIndex, pageSize],
    );

    const submitQuery = (
        nextPage: number,
        overrides?: {
            search?: string;
            status?: 'all' | 'low' | 'normal' | 'high';
            sortBy?: 'time' | 'voltage' | 'status';
            sortDir?: 'asc' | 'desc';
        },
    ) => {
        if (!isServerSide || !onQuery) return;
        const nextStatus = overrides?.status ?? statusFilter;
        onQuery({
            page: nextPage,
            search:
                overrides?.search !== undefined
                    ? overrides.search
                    : query || undefined,
            status: nextStatus === 'all' ? 'all' : nextStatus,
            sortBy: overrides?.sortBy ?? sortBy,
            sortDir: overrides?.sortDir ?? sortDir,
        });
    };

    const goPrev = () => {
        const target = Math.max(1, safePage - 1);
        if (isServerSide) {
            submitQuery(target);
        } else {
            setPage(target);
        }
    };
    const goNext = () => {
        const target = Math.min(totalPages, safePage + 1);
        if (isServerSide) {
            submitQuery(target);
        } else {
            setPage(target);
        }
    };
    const goTo = (target: number) => {
        const next = Math.min(Math.max(1, target), totalPages);
        if (isServerSide) {
            submitQuery(next);
        } else {
            setPage(next);
        }
    };

    const getPageItems = () => {
        const maxButtons = 7;
        if (totalPages <= maxButtons) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const items: Array<number | '...'> = [];
        const left = Math.max(2, safePage - 1);
        const right = Math.min(totalPages - 1, safePage + 1);

        items.push(1);
        if (left > 2) items.push('...');
        for (let i = left; i <= right; i += 1) items.push(i);
        if (right < totalPages - 1) items.push('...');
        items.push(totalPages);

        return items;
    };

    const handleDownload = () => {
        const headers = ['Tanggal', 'Jam', 'Voltage', 'Status'];
        const rows = filteredData.map((row) => {
            const status =
                row.voltage < 220
                    ? 'Low'
                    : row.voltage > 230
                      ? 'High'
                      : 'Normal';
            return [row.day, row.time, `${row.voltage}`, status];
        });

        const csv = [headers, ...rows]
            .map((cols) =>
                cols
                    .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                    .join(','),
            )
            .join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'voltage-table.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="relative rounded-2xl border border-slate-200 bg-white shadow-sm">
            {loading && (
                <div className="absolute inset-0 rounded-lg bg-black/30">
                    <div className="flex h-full items-center justify-center">
                        <div className="flex flex-col items-center gap-2 text-white">
                            <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            <div className="text-xs font-medium">
                                Loading... {loadingSeconds}s
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <div className="text-sm font-semibold text-slate-800">
                            {title}
                        </div>
                        <div className="text-xs text-slate-500">{subtitle}</div>
                    </div>
                    <button
                        type="button"
                        onClick={handleDownload}
                        disabled={loading}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        Download CSV
                    </button>
                </div>
                <div className="mt-3 mb-2 flex flex-wrap items-center gap-2 text-xs">
                    <input
                        type="text"
                        placeholder="Search tanggal, jam, voltage, status..."
                        value={query}
                        onChange={(e) => {
                            const nextValue = e.target.value;
                            setQuery(nextValue);
                            if (isServerSide) {
                                submitQuery(1, { search: nextValue });
                            } else {
                                setPage(1);
                            }
                        }}
                        disabled={loading}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:w-64"
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            const nextValue = e.target.value as
                                | 'all'
                                | 'low'
                                | 'normal'
                                | 'high';
                            setStatusFilter(nextValue);
                            if (isServerSide) {
                                submitQuery(1, { status: nextValue });
                            } else {
                                setPage(1);
                            }
                        }}
                        disabled={loading}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="all">Semua Status</option>
                        <option value="low">Low</option>
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                    </select>
                    <select
                        value={sortBy}
                        onChange={(e) => {
                            const nextValue = e.target.value as
                                | 'time'
                                | 'voltage'
                                | 'status';
                            setSortBy(nextValue);
                            if (isServerSide) {
                                submitQuery(1, { sortBy: nextValue });
                            } else {
                                setPage(1);
                            }
                        }}
                        disabled={loading}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="time">Order: Tanggal/Jam</option>
                        <option value="voltage">Order: Voltage</option>
                        <option value="status">Order: Status</option>
                    </select>
                    <select
                        value={sortDir}
                        onChange={(e) => {
                            const nextValue = e.target.value as 'asc' | 'desc';
                            setSortDir(nextValue);
                            if (isServerSide) {
                                submitQuery(1, { sortDir: nextValue });
                            } else {
                                setPage(1);
                            }
                        }}
                        disabled={loading}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="asc">Asc</option>
                        <option value="desc">Desc</option>
                    </select>
                </div>
                <div>
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">
                                    Tanggal
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Jam
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Voltage
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="mt-2 divide-y divide-slate-200">
                            {pagedData.map((row, index) => {
                                return (
                                    <tr
                                        key={`${row.day}-${row.time}-${row.voltage}-${index}`}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-4 py-3 text-slate-600">
                                            {row.day}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {row.time}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {row.voltage}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {row.voltage < 220
                                                ? 'Low'
                                                : row.voltage > 230
                                                  ? 'High'
                                                  : 'Normal'}
                                        </td>
                                    </tr>
                                );
                            })}

                            {!filteredData.length && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-10 text-center text-sm text-slate-500"
                                    >
                                        Tidak ada data untuk filter ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <div>
                        Page {safePage} of {totalPages}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={goPrev}
                            disabled={safePage === 1 || loading}
                            className={`rounded-lg border px-3 py-1 transition ${
                                safePage === 1
                                    ? 'cursor-not-allowed border-slate-200 text-slate-400'
                                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Prev
                        </button>
                        <div className="flex flex-wrap items-center gap-1">
                            {getPageItems().map((item, index) => {
                                if (item === '...') {
                                    return (
                                        <span
                                            key={`dots-${index}`}
                                            className="px-1 text-slate-400"
                                        >
                                            ...
                                        </span>
                                    );
                                }

                                const isActive = item === safePage;
                                return (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => goTo(item)}
                                        disabled={loading}
                                        className={`h-8 w-8 rounded-md border text-xs font-semibold transition ${
                                            isActive
                                                ? 'border-slate-900 bg-slate-900 text-white'
                                                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            type="button"
                            onClick={goNext}
                            disabled={safePage === totalPages || loading}
                            className={`rounded-lg border px-3 py-1 transition ${
                                safePage === totalPages
                                    ? 'cursor-not-allowed border-slate-200 text-slate-400'
                                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
