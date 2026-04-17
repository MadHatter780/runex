import { useEffect, useRef, useState } from 'react';

type DateTimeRangePickerProps = {
    defaultActive?: boolean;
    onActiveChange?: (active: boolean) => void;
    initialStartDate?: string;
    initialEndDate?: string;
    initialStartTime?: string;
    initialEndTime?: string;
    onConfirm?: (payload: {
        startDate: string;
        endDate: string;
        startTime: string;
        endTime: string;
        isActive: boolean;
    }) => void;
    onRefresh?: (payload: {
        startDate: string;
        endDate: string;
        startTime: string;
        endTime: string;
        isActive: boolean;
    }) => void;
};

export default function DateTimeRangePicker({
    defaultActive = true,
    onActiveChange,
    initialStartDate = '2026-01-10',
    initialEndDate = '2026-01-10',
    initialStartTime = '00:00',
    initialEndTime = '23:30',
    onConfirm,
    onRefresh,
}: DateTimeRangePickerProps) {
    const [startDate, setStartDate] = useState(initialStartDate);
    const [endDate, setEndDate] = useState(initialEndDate);

    const [startTime, setStartTime] = useState(initialStartTime);
    const [endTime, setEndTime] = useState(initialEndTime);
    const [isActive, setIsActive] = useState(defaultActive);
    const onActiveChangeRef = useRef(onActiveChange);

    useEffect(() => {
        onActiveChangeRef.current = onActiveChange;
    }, [onActiveChange]);

    useEffect(() => {
        onActiveChangeRef.current?.(isActive);
    }, [isActive]);

    useEffect(() => {
        setStartDate(initialStartDate);
        setEndDate(initialEndDate);
        setStartTime(initialStartTime);
        setEndTime(initialEndTime);
    }, [initialStartDate, initialEndDate, initialStartTime, initialEndTime]);

    return (
        <div className="w-full">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="text-sm font-semibold text-slate-800">
                            Rentang Waktu
                        </div>
                        <div className="text-xs text-slate-500">
                            Pilih tanggal dan jam untuk filter data
                        </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                        <button
                            type="button"
                            onClick={() => setIsActive((v) => !v)}
                            className={`relative h-6 w-11 rounded-full transition ${
                                isActive ? 'bg-blue-600' : 'bg-slate-300'
                            }`}
                            aria-pressed={isActive}
                            aria-label="Toggle aktifkan rentang waktu"
                        >
                            <span
                                className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                                    isActive ? 'translate-x-5' : ''
                                }`}
                            />
                        </button>
                    </label>
                </div>

                <div
                    className={`mt-4 grid grid-cols-1 gap-4 transition md:grid-cols-2 ${
                        isActive
                            ? ''
                            : 'pointer-events-none opacity-50 grayscale'
                    }`}
                >
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-700">
                            Start
                        </div>
                        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-[11px] text-slate-500">
                                    Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                    disabled={!isActive}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-[11px] text-slate-500">
                                    Jam
                                </label>
                                <input
                                    type="time"
                                    step={1800}
                                    value={startTime}
                                    onChange={(e) =>
                                        setStartTime(e.target.value)
                                    }
                                    disabled={!isActive}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-700">
                            End
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-[11px] text-slate-500">
                                    Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    disabled={!isActive}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-[11px] text-slate-500">
                                    Jam
                                </label>
                                <input
                                    type="time"
                                    step={1800}
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    disabled={!isActive}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-4 flex w-full flex-wrap items-center justify-end gap-2">
                    <button
                        type="button"
                        disabled={!isActive}
                        onClick={() =>
                            onRefresh?.({
                                startDate,
                                endDate,
                                startTime,
                                endTime,
                                isActive,
                            })
                        }
                        className={`w-full rounded-xl border px-4 py-2 text-sm font-semibold shadow-sm transition focus:ring-2 focus:outline-none sm:w-auto ${
                            isActive
                                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-200'
                                : 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-500'
                        }`}
                    >
                        Refresh
                    </button>
                    <button
                        type="button"
                        disabled={!isActive}
                        onClick={() =>
                            onConfirm?.({
                                startDate,
                                endDate,
                                startTime,
                                endTime,
                                isActive,
                            })
                        }
                        className={`w-full rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition focus:ring-2 focus:outline-none sm:w-auto ${
                            isActive
                                ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-200'
                                : 'cursor-not-allowed bg-slate-200 text-slate-500'
                        }`}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}
