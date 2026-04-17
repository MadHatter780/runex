import { useEffect, useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    Brush,
    CartesianGrid,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import type { VoltageDaily } from '@/pages/kantor/pme/main/breakdown/components/types';
import {
    LIMIT,
    formatVolt,
    getVoltageStatus,
} from '@/pages/kantor/pme/main/breakdown/components/voltage-utils';
function DetailedTooltip({
    active,
    payload,
    rangeStats,
    dataIndex,
    delta,
    formatValue,
    normalRangeText,
}: {
    active?: boolean;
    payload?: any[];
    rangeStats?: {
        min: number;
        max: number;
        avg: number;
    } | null;
    dataIndex: number;
    delta: number | null;
    formatValue: (value: number) => string;
    normalRangeText: string;
}) {
    if (!active || !payload || payload.length === 0) return null;

    const item = payload[0]?.payload as VoltageDaily;
    const st = getVoltageStatus(item.voltage);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-md dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.day} - {item.time}
                </div>
                <span
                    className={`rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ${st.badge}`}
                >
                    {st.label}
                </span>
            </div>

            <div className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                {formatValue(item.voltage)}
            </div>

            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {normalRangeText}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <div>
                    <div className="text-[10px] text-slate-400 uppercase dark:text-slate-500">
                        Index
                    </div>
                    <div>#{dataIndex + 1}</div>
                </div>
                <div>
                    <div className="text-[10px] text-slate-400 uppercase dark:text-slate-500">
                        Delta
                    </div>
                    <div>
                        {delta === null
                            ? '-'
                            : `${delta > 0 ? '+' : ''}${formatValue(delta)}`}
                    </div>
                </div>
                <div>
                    <div className="text-[10px] text-slate-400 uppercase dark:text-slate-500">
                        Range Min
                    </div>
                    <div>{rangeStats ? formatValue(rangeStats.min) : '-'}</div>
                </div>
                <div>
                    <div className="text-[10px] text-slate-400 uppercase dark:text-slate-500">
                        Range Max
                    </div>
                    <div>{rangeStats ? formatValue(rangeStats.max) : '-'}</div>
                </div>
                <div>
                    <div className="text-[10px] text-slate-400 uppercase dark:text-slate-500">
                        Range Avg
                    </div>
                    <div>{rangeStats ? formatValue(rangeStats.avg) : '-'}</div>
                </div>
                <div>
                    <div className="text-[10px] text-slate-400 uppercase dark:text-slate-500">
                        Status
                    </div>
                    <div>{st.label}</div>
                </div>
            </div>
        </div>
    );
}

export default function BreakdownChart({
    data,
    title = 'Trend Tegangan',
    subtitle,
    avgText,
    rangeLabel,
    rangeOptions,
    activeRange,
    onRangeChange,
    position,
    accentColor = '#8b5cf6',
    variant = 'area',
    useGradient = true,
    gradientMode = 'fade',
    gradientToColor = '#93c5fd',
    referenceLines = [],
    showSettingsButton = false,
    onOpenSettings,
    useTimestampAxis = false,
    formatValue = formatVolt,
    normalRangeText = `Normal range: ${LIMIT.low}V - ${LIMIT.high}V`,
}: {
    data: VoltageDaily[];
    title?: string;
    subtitle?: string;
    avgText?: string;
    rangeLabel?: string;
    rangeOptions?: Array<{ key: string; label: string }>;
    activeRange?: string;
    onRangeChange?: (key: string) => void;
    position?: string;
    accentColor?: string;
    variant?: 'area' | 'line' | 'area-line';
    useGradient?: boolean;
    gradientMode?: 'fade' | 'two-color';
    gradientToColor?: string;
    referenceLines?: Array<{
        value: number;
        label?: string;
        color?: string;
        strokeDasharray?: string;
    }>;
    showSettingsButton?: boolean;
    onOpenSettings?: () => void;
    useTimestampAxis?: boolean;
    formatValue?: (value: number) => string;
    normalRangeText?: string;
}) {
    const [brushIndex, setBrushIndex] = useState({
        startIndex: 0,
        endIndex: 9,
    });
    const safeData = useMemo(
        () =>
            data
                .map((row, index) => {
                    const voltage = Number((row as any)?.voltage);
                    const ts = Number((row as any)?.ts);
                    const hasTs = Number.isFinite(ts) && ts > 0;
                    const timeFromTs = hasTs
                        ? new Date(ts).toISOString().slice(11, 16)
                        : '';
                    const dayFromTs = hasTs
                        ? new Date(ts).toISOString().slice(0, 10)
                        : '';
                    const time =
                        (row as any)?.time ||
                        timeFromTs ||
                        (row as any)?.day ||
                        (row as any)?.date ||
                        String(index + 1);
                    const day =
                        (row as any)?.day ||
                        dayFromTs ||
                        (row as any)?.date ||
                        (row as any)?.time ||
                        '';
                    return { ...row, voltage, time, day, ts };
                })
                .filter((row) => Number.isFinite((row as any)?.voltage)),
        [data],
    );

    const xKey = useTimestampAxis ? 'ts' : 'time';
    const xAxisProps = useTimestampAxis
        ? {
              type: 'number' as const,
              domain: ['dataMin', 'dataMax'] as const,
              tickFormatter: (value: number) => {
                  if (!Number.isFinite(value)) return '';
                  return new Date(value).toISOString().slice(11, 16);
              },
          }
        : {};
    const showDots = safeData.length <= 12;
    const disableAnimation = safeData.length > 200;
    const toRgba = (hex: string, alpha: number) => {
        const clean = hex.replace('#', '').trim();
        if (![3, 6].includes(clean.length)) {
            return `rgba(59, 130, 246, ${alpha})`;
        }
        const full =
            clean.length === 3
                ? clean
                      .split('')
                      .map((c) => `${c}${c}`)
                      .join('')
                : clean;
        const r = parseInt(full.slice(0, 2), 16);
        const g = parseInt(full.slice(2, 4), 16);
        const b = parseInt(full.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    const areaFill = toRgba(accentColor, useGradient ? 0.25 : 0.12);
    const brushFill = toRgba(accentColor, 0.15);
    const gradientId = `voltageGradient-${accentColor.replace(
        '#',
        '',
    )}-${gradientMode}-${gradientToColor.replace('#', '')}`;

    useEffect(() => {
        if (!safeData.length) return;
        const maxIndex = safeData.length - 1;
        setBrushIndex((prev) => {
            const nextStart = Math.max(0, Math.min(prev.startIndex, maxIndex));
            const nextEnd = Math.max(0, Math.min(prev.endIndex, maxIndex));
            if (prev.startIndex === nextStart && prev.endIndex === nextEnd) {
                return prev;
            }
            return { startIndex: nextStart, endIndex: nextEnd };
        });
    }, [safeData.length]);

    const rangeStats = useMemo(() => {
        if (!safeData.length) return null;
        const start = Math.max(
            0,
            Math.min(brushIndex.startIndex, safeData.length - 1),
        );
        const end = Math.max(
            start,
            Math.min(brushIndex.endIndex, safeData.length - 1),
        );
        const slice = safeData.slice(start, end + 1);
        if (!slice.length) return null;
        let min = slice[0].voltage;
        let max = slice[0].voltage;
        let sum = 0;
        slice.forEach((row) => {
            min = Math.min(min, row.voltage);
            max = Math.max(max, row.voltage);
            sum += row.voltage;
        });
        return { min, max, avg: sum / slice.length };
    }, [safeData, brushIndex.startIndex, brushIndex.endIndex]);

    const tooltipContent = (props: any) => {
        if (!props?.active || !props?.payload?.length) return null;
        const item = props.payload[0]?.payload as VoltageDaily;
        const indexByTs =
            typeof (item as any)?.ts === 'number'
                ? safeData.findIndex((row: any) => row.ts === (item as any).ts)
                : -1;
        const indexByLabel =
            indexByTs >= 0
                ? indexByTs
                : safeData.findIndex(
                      (row) =>
                          row.time === item.time &&
                          row.day === item.day &&
                          row.voltage === item.voltage,
                  );
        const dataIndex = indexByLabel >= 0 ? indexByLabel : 0;
        const prev = dataIndex > 0 ? safeData[dataIndex - 1] : null;
        const delta = prev ? item.voltage - prev.voltage : null;

        return (
            <DetailedTooltip
                {...props}
                rangeStats={rangeStats}
                dataIndex={dataIndex}
                delta={delta}
                formatValue={formatValue}
                normalRangeText={normalRangeText}
            />
        );
    };
    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900/80 dark:ring-slate-700/70">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {title}
                        </h3>
                        {rangeLabel && (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold tracking-wide text-slate-600 uppercase dark:bg-slate-800 dark:text-slate-300">
                                {rangeLabel}
                            </span>
                        )}
                    </div>
                    {subtitle && (
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {subtitle}
                        </p>
                    )}
                </div>
                <div className="flex items-center justify-end gap-2">
                    <div className="mr-4 flex flex-col items-center">
                        {rangeOptions && rangeOptions.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                {rangeOptions.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() =>
                                            onRangeChange?.(item.key)
                                        }
                                        className={`h-8 w-8 rounded-sm border font-semibold transition ${
                                            activeRange === item.key
                                                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-600 dark:bg-slate-700'
                                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="mr-4 flex flex-col items-center">
                        {' '}
                        {showSettingsButton && (
                            <button
                                type="button"
                                onClick={onOpenSettings}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                            >
                                <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-300" />
                                Setting Chart
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-4 h-[340px] w-full overflow-hidden">
                {!safeData.length && (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400 dark:text-slate-500">
                        Tidak ada data chart untuk ditampilkan.
                    </div>
                )}
                {!!safeData.length && (
                    <ResponsiveContainer width="100%" height="100%">
                        {variant === 'line' ? (
                            <LineChart
                                data={safeData}
                                margin={{
                                    top: 10,
                                    right: 16,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="4 4"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey={xKey}
                                    tickMargin={8}
                                    axisLine={false}
                                    tickLine={false}
                                    {...xAxisProps}
                                />
                                <YAxis
                                    tickMargin={8}
                                    axisLine={false}
                                    tickLine={false}
                                    width={50}
                                    tickFormatter={(v) => `${v}`}
                                />
                                <Tooltip content={tooltipContent} />
                                {referenceLines.map((line, index) => (
                                    <ReferenceLine
                                        key={`ref-line-${index}-${line.value}`}
                                        y={line.value}
                                        stroke={line.color || accentColor}
                                        strokeDasharray={
                                            line.strokeDasharray || '6 4'
                                        }
                                        label={line.label}
                                    />
                                ))}
                                {position && safeData.length > 0 && (
                                    <Brush
                                        dataKey={xKey}
                                        height={30}
                                        travellerWidth={12}
                                        stroke={accentColor}
                                        fill={brushFill}
                                        startIndex={brushIndex.startIndex}
                                        endIndex={brushIndex.endIndex}
                                        onChange={(range) => {
                                            if (!range) return;
                                            const maxIndex = safeData.length
                                                ? safeData.length - 1
                                                : 0;
                                            const startIndex = Math.max(
                                                0,
                                                Math.min(
                                                    range.startIndex ?? 0,
                                                    maxIndex,
                                                ),
                                            );
                                            const endIndex = Math.max(
                                                startIndex,
                                                Math.min(
                                                    range.endIndex ?? maxIndex,
                                                    maxIndex,
                                                ),
                                            );
                                            setBrushIndex((prev) => {
                                                if (
                                                    prev.startIndex ===
                                                        startIndex &&
                                                    prev.endIndex === endIndex
                                                ) {
                                                    return prev;
                                                }
                                                return { startIndex, endIndex };
                                            });
                                        }}
                                    />
                                )}
                                <Line
                                    type="monotone"
                                    dataKey="voltage"
                                    strokeWidth={3}
                                    stroke={accentColor}
                                    // dot={showDots}
                                    connectNulls
                                    isAnimationActive={!disableAnimation}
                                />
                            </LineChart>
                        ) : (
                            <AreaChart
                                data={safeData}
                                margin={{
                                    top: 10,
                                    right: 16,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                {useGradient && (
                                    <defs>
                                        <linearGradient
                                            id={gradientId}
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            {gradientMode === 'two-color' ? (
                                                <>
                                                    <stop
                                                        offset="0%"
                                                        stopColor={accentColor}
                                                        stopOpacity={0.7}
                                                    />
                                                    <stop
                                                        offset="100%"
                                                        stopColor={
                                                            gradientToColor
                                                        }
                                                        stopOpacity={0.6}
                                                    />
                                                </>
                                            ) : (
                                                <>
                                                    <stop
                                                        offset="5%"
                                                        stopColor={accentColor}
                                                        stopOpacity={0.5}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor={accentColor}
                                                        stopOpacity={0.05}
                                                    />
                                                </>
                                            )}
                                        </linearGradient>
                                    </defs>
                                )}
                                <CartesianGrid
                                    strokeDasharray="4 4"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey={xKey}
                                    tickMargin={8}
                                    axisLine={false}
                                    tickLine={false}
                                    {...xAxisProps}
                                />
                                <YAxis
                                    tickMargin={8}
                                    axisLine={false}
                                    tickLine={false}
                                    width={50}
                                    tickFormatter={(v) => `${v}`}
                                />
                                <Tooltip content={tooltipContent} />
                                {referenceLines.map((line, index) => (
                                    <ReferenceLine
                                        key={`ref-line-${index}-${line.value}`}
                                        y={line.value}
                                        stroke={line.color || accentColor}
                                        strokeDasharray={
                                            line.strokeDasharray || '6 4'
                                        }
                                        label={line.label}
                                    />
                                ))}
                                {position && safeData.length > 0 && (
                                    <Brush
                                        dataKey={xKey}
                                        height={30}
                                        travellerWidth={12}
                                        stroke={accentColor}
                                        fill={brushFill}
                                        startIndex={brushIndex.startIndex}
                                        endIndex={brushIndex.endIndex}
                                        onChange={(range) => {
                                            if (!range) return;
                                            const maxIndex = safeData.length
                                                ? safeData.length - 1
                                                : 0;
                                            const startIndex = Math.max(
                                                0,
                                                Math.min(
                                                    range.startIndex ?? 0,
                                                    maxIndex,
                                                ),
                                            );
                                            const endIndex = Math.max(
                                                startIndex,
                                                Math.min(
                                                    range.endIndex ?? maxIndex,
                                                    maxIndex,
                                                ),
                                            );
                                            setBrushIndex((prev) => {
                                                if (
                                                    prev.startIndex ===
                                                        startIndex &&
                                                    prev.endIndex === endIndex
                                                ) {
                                                    return prev;
                                                }
                                                return { startIndex, endIndex };
                                            });
                                        }}
                                    />
                                )}

                                <Area
                                    type="monotone"
                                    dataKey="voltage"
                                    strokeWidth={3}
                                    stroke={accentColor}
                                    fill={
                                        useGradient
                                            ? `url(#${gradientId})`
                                            : areaFill
                                    }
                                    dot={showDots}
                                    connectNulls
                                    isAnimationActive={!disableAnimation}
                                />
                                {variant === 'area-line' && (
                                    <Line
                                        type="monotone"
                                        dataKey="voltage"
                                        strokeWidth={2}
                                        stroke={accentColor}
                                        dot={showDots}
                                        connectNulls
                                        isAnimationActive={!disableAnimation}
                                    />
                                )}
                            </AreaChart>
                        )}
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
