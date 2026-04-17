import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { memo, useId } from 'react';
import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import type { TrendPoint } from '@/hooks/use-mqtt-current';

import {
    HOURLY_KWH_ALERT_THRESHOLD,
    JAKARTA_TIME_FORMATTER,
} from './constants';
import {
    formatDeltaChange,
    formatHourlyRangeLabel,
    formatMetric,
    getDeltaTrendState,
} from './formatters';
import type { MiniTrendChartProps, PowerTrendPoint } from './types';

function getChartDomain(
    data: TrendPoint[],
    {
        domainPaddingRatio = 0.08,
        domainSpreadRatio = 0.35,
        domainMinPadding = 0.05,
        clampMinToZero = true,
        minDomainRangeRatio = 0.015,
        minDomainRangeFloor = 0.2,
    }: {
        domainPaddingRatio?: number;
        domainSpreadRatio?: number;
        domainMinPadding?: number;
        clampMinToZero?: boolean;
        minDomainRangeRatio?: number;
        minDomainRangeFloor?: number;
    } = {},
) {
    const values = data.map((point) => point.y);
    const dataMin = Math.min(...values);
    const dataMax = Math.max(...values);
    const spread = dataMax - dataMin;
    const padding = Math.max(
        spread * domainSpreadRatio,
        dataMax * domainPaddingRatio,
        domainMinPadding,
    );

    const baseMinDomain = clampMinToZero
        ? Math.max(0, dataMin - padding)
        : dataMin - padding;
    const baseMaxDomain = dataMax + padding;
    const baseRange = baseMaxDomain - baseMinDomain;
    const midReference = (dataMin + dataMax) / 2;
    const minimumRange = Math.max(
        Math.abs(midReference) * minDomainRangeRatio,
        minDomainRangeFloor,
    );

    if (baseRange >= minimumRange) {
        return [baseMinDomain, baseMaxDomain] as const;
    }

    const center = (baseMinDomain + baseMaxDomain) / 2;
    let minDomain = center - minimumRange / 2;
    let maxDomain = center + minimumRange / 2;

    if (clampMinToZero && minDomain < 0) {
        minDomain = 0;
        maxDomain = minimumRange;
    }

    return [minDomain, maxDomain] as const;
}

export function formatChartTime(value: number) {
    return JAKARTA_TIME_FORMATTER.format(new Date(value));
}

function ChartTooltip({
    active,
    payload,
    label,
    unit = '',
}: {
    active?: boolean;
    payload?: Array<{ value?: number | string }>;
    label?: number;
    unit?: string;
}) {
    if (!active || !payload?.length) return null;

    return (
        <div className="rounded-lg border border-slate-700 bg-slate-900/95 px-2 py-1 text-xs shadow-sm">
            <div className="font-medium text-slate-100">
                {formatMetric(Number(payload[0]?.value ?? 0))} {unit}
            </div>
            {label ? (
                <div className="text-[10px] text-slate-300">
                    {formatChartTime(label)}
                </div>
            ) : null}
        </div>
    );
}

export const MiniTrendChart = memo(function MiniTrendChart({
    accentColor,
    data,
    showAxes = false,
    heightClassName = 'h-[200px]',
    chartMarginTop = 12,
    unit = '',
    enableTooltip = false,
    domainPaddingRatio = 0.08,
    domainSpreadRatio = 0.35,
    domainMinPadding = 0.05,
    clampMinToZero = true,
    minDomainRangeRatio = 0.015,
    minDomainRangeFloor = 0.2,
}: MiniTrendChartProps) {
    const gradientId = useId();
    const [chartMin, chartMax] = getChartDomain(data, {
        domainPaddingRatio,
        domainSpreadRatio,
        domainMinPadding,
        clampMinToZero,
        minDomainRangeRatio,
        minDomainRangeFloor,
    });

    return (
        <div className={`${heightClassName} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{
                        top: chartMarginTop,
                        right: showAxes ? 12 : 6,
                        bottom: showAxes ? 12 : 6,
                        left: showAxes ? 4 : 0,
                    }}
                >
                    <defs>
                        <linearGradient
                            id={gradientId}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor={accentColor}
                                stopOpacity={0.42}
                            />
                            <stop
                                offset="100%"
                                stopColor={accentColor}
                                stopOpacity={0.06}
                            />
                        </linearGradient>
                    </defs>
                    <XAxis
                        dataKey="x"
                        hide={!showAxes}
                        tickLine={false}
                        axisLine={showAxes ? { stroke: '#334155' } : false}
                        interval="preserveStartEnd"
                        minTickGap={28}
                        padding={{ left: 8, right: 8 }}
                        tickFormatter={formatChartTime}
                        tick={{
                            fontSize: 10,
                            fill: '#94a3b8',
                        }}
                    />
                    <YAxis
                        hide={!showAxes}
                        domain={[chartMin, chartMax]}
                        tickLine={false}
                        axisLine={showAxes ? { stroke: '#334155' } : false}
                        width={44}
                        tick={{
                            fontSize: 10,
                            fill: '#94a3b8',
                        }}
                    />
                    {enableTooltip ? (
                        <Tooltip
                            cursor={{
                                stroke: accentColor,
                                strokeOpacity: 0.2,
                                strokeWidth: 1,
                            }}
                            content={<ChartTooltip unit={unit} />}
                        />
                    ) : null}
                    <Area
                        type="monotone"
                        dataKey="y"
                        baseValue={chartMin}
                        stroke={accentColor}
                        fill={`url(#${gradientId})`}
                        strokeWidth={3}
                        dot={false}
                        activeDot={
                            enableTooltip
                                ? {
                                      r: 4,
                                      fill: '#fff',
                                      stroke: accentColor,
                                      strokeWidth: 2,
                                  }
                                : false
                        }
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
});

MiniTrendChart.displayName = 'MiniTrendChart';

function mergePowerTrendData(
    apparentTrendData: TrendPoint[],
    activeTrendData: TrendPoint[],
    reactiveTrendData: TrendPoint[],
) {
    const mergedMap = new Map<
        number,
        { x: number; apparent?: number; active?: number; reactive?: number }
    >();

    for (const point of apparentTrendData) {
        const current = mergedMap.get(point.x);
        mergedMap.set(point.x, {
            ...(current ?? { x: point.x }),
            apparent: point.y,
        });
    }

    for (const point of reactiveTrendData) {
        const current = mergedMap.get(point.x);
        mergedMap.set(point.x, {
            ...(current ?? { x: point.x }),
            reactive: point.y,
        });
    }

    for (const point of activeTrendData) {
        const current = mergedMap.get(point.x);
        mergedMap.set(point.x, {
            ...(current ?? { x: point.x }),
            active: point.y,
        });
    }

    let lastApparent = 0;
    let lastActive = 0;
    let lastReactive = 0;

    return Array.from(mergedMap.values())
        .sort((a, b) => a.x - b.x)
        .map((point): PowerTrendPoint => {
            if (point.apparent !== undefined) {
                lastApparent = point.apparent;
            }
            if (point.active !== undefined) {
                lastActive = point.active;
            }
            if (point.reactive !== undefined) {
                lastReactive = point.reactive;
            }

            return {
                x: point.x,
                apparent: Number(lastApparent.toFixed(2)),
                active: Number(lastActive.toFixed(2)),
                reactive: Number(lastReactive.toFixed(2)),
            };
        });
}

function PowerMetricTooltip({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: Array<{
        value?: number | string;
        dataKey?: string;
        color?: string;
    }>;
    label?: number;
}) {
    if (!active || !payload?.length) return null;

    const apparentValue =
        payload.find((item) => item.dataKey === 'apparent')?.value ?? 0;
    const activeValue =
        payload.find((item) => item.dataKey === 'active')?.value ?? 0;
    const reactiveValue =
        payload.find((item) => item.dataKey === 'reactive')?.value ?? 0;

    return (
        <div className="min-w-36 rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-1.5 text-xs shadow-sm">
            <div className="flex items-center justify-between gap-3 font-medium whitespace-nowrap text-slate-100">
                <span>Apparent:</span>
                <span>{formatMetric(Number(apparentValue))} VA</span>
            </div>
            <div className="flex items-center justify-between gap-3 font-medium whitespace-nowrap text-slate-100">
                <span>Active:</span>
                <span>{formatMetric(Number(activeValue))} W</span>
            </div>
            <div className="flex items-center justify-between gap-3 font-medium whitespace-nowrap text-slate-100">
                <span>Reactive:</span>
                <span>{formatMetric(Number(reactiveValue))} VAR</span>
            </div>
            {label ? (
                <div className="text-[10px] text-slate-300">
                    {formatChartTime(label)}
                </div>
            ) : null}
        </div>
    );
}

function getPowerChartDomain(
    values: number[],
    {
        allowNegative = false,
        domainPaddingRatio = 0.001,
        minDomainRangeRatio = 0.003,
        minDomainRangeFloor = 0.5,
    }: {
        allowNegative?: boolean;
        domainPaddingRatio?: number;
        minDomainRangeRatio?: number;
        minDomainRangeFloor?: number;
    } = {},
) {
    const dataMin = values.length ? Math.min(...values) : 0;
    const dataMax = values.length ? Math.max(...values) : 1;
    const spread = dataMax - dataMin;
    const padding = Math.max(
        spread * 0.18,
        Math.abs(dataMax) * domainPaddingRatio,
        0.05,
    );
    const rawMin = allowNegative
        ? dataMin - padding
        : Math.max(0, dataMin - padding);
    const rawMax = dataMax + padding;
    const rawRange = rawMax - rawMin;
    const minChartRange = Math.max(
        Math.abs((dataMin + dataMax) / 2) * minDomainRangeRatio,
        minDomainRangeFloor,
    );
    let yMin = rawMin;
    let yMax = rawMax;

    if (rawRange < minChartRange) {
        const center = (rawMin + rawMax) / 2;
        yMin = allowNegative
            ? center - minChartRange / 2
            : Math.max(0, center - minChartRange / 2);
        yMax = center + minChartRange / 2;

        if (!allowNegative && yMin === 0) {
            yMax = minChartRange;
        }
    }

    return [yMin, yMax] as const;
}

export function HourlyKwhTooltip({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: Array<{ value?: number | string }>;
    label?: number | string;
}) {
    if (!active || !payload?.length) return null;

    const value = Number(payload[0]?.value ?? 0);
    const hourValue = Number(label ?? 0);
    const thresholdGap = Number(
        (value - HOURLY_KWH_ALERT_THRESHOLD).toFixed(2),
    );
    const thresholdStatusClass =
        thresholdGap >= 0 ? 'text-amber-300' : 'text-emerald-300';
    const thresholdStatusText =
        thresholdGap >= 0
            ? `${formatMetric(Math.abs(thresholdGap))} kWh di atas ambang`
            : `${formatMetric(Math.abs(thresholdGap))} kWh di bawah ambang`;

    return (
        <div className="rounded-lg border border-slate-700 bg-slate-900/95 px-2 py-1 text-xs shadow-sm">
            <div className="font-medium text-slate-100">
                {formatMetric(value)} kWh
            </div>
            <div className="text-[10px] text-slate-300">
                {formatHourlyRangeLabel(hourValue)} WIB
            </div>
            <div className="text-[10px] text-amber-200">
                Garis Ambang: {formatMetric(HOURLY_KWH_ALERT_THRESHOLD)} kWh
            </div>
            <div className={`text-[10px] ${thresholdStatusClass}`}>
                {thresholdStatusText}
            </div>
        </div>
    );
}

export const PowerMetricRealtimeChart = memo(function PowerMetricRealtimeChart({
    apparentValue,
    activeValue,
    reactiveValue,
    apparentTrendData,
    activeTrendData,
    reactiveTrendData,
    latestTimeText,
}: {
    apparentValue: number;
    activeValue: number;
    reactiveValue: number;
    apparentTrendData: TrendPoint[];
    activeTrendData: TrendPoint[];
    reactiveTrendData: TrendPoint[];
    latestTimeText: string;
}) {
    const apparentGradientId = useId();
    const activeGradientId = useId();
    const reactiveGradientId = useId();
    const chartData = mergePowerTrendData(
        apparentTrendData,
        activeTrendData,
        reactiveTrendData,
    );
    const powerAxisValues = chartData.flatMap((point) => [
        point.apparent,
        point.active,
    ]);
    const reactiveAxisValues = chartData.map((point) => point.reactive);
    const [powerYMin, powerYMax] = getPowerChartDomain(powerAxisValues);
    const [reactiveYMin, reactiveYMax] = getPowerChartDomain(
        reactiveAxisValues,
        {
            domainPaddingRatio: 0.02,
            minDomainRangeRatio: 0.45,
            minDomainRangeFloor: 120,
        },
    );
    const previousApparentValue =
        apparentTrendData[apparentTrendData.length - 2]?.y ?? apparentValue;
    const previousActiveValue =
        activeTrendData[activeTrendData.length - 2]?.y ?? activeValue;
    const previousReactiveValue =
        reactiveTrendData[reactiveTrendData.length - 2]?.y ?? reactiveValue;
    const apparentDeltaValue = Number(
        (apparentValue - previousApparentValue).toFixed(2),
    );
    const activeDeltaValue = Number(
        (activeValue - previousActiveValue).toFixed(2),
    );
    const reactiveDeltaValue = Number(
        (reactiveValue - previousReactiveValue).toFixed(2),
    );
    const apparentTrendState = getDeltaTrendState(apparentDeltaValue);
    const activeTrendState = getDeltaTrendState(activeDeltaValue);
    const reactiveTrendState = getDeltaTrendState(reactiveDeltaValue);
    const apparentDeltaText = formatDeltaChange(apparentDeltaValue, 'VA');
    const activeDeltaText = formatDeltaChange(activeDeltaValue, 'W');
    const reactiveDeltaText = formatDeltaChange(reactiveDeltaValue, 'VAR');
    const apparentDeltaClass =
        apparentTrendState === 'up'
            ? 'text-emerald-500'
            : apparentTrendState === 'down'
              ? 'text-rose-500'
              : 'text-slate-500';
    const reactiveDeltaClass =
        reactiveTrendState === 'up'
            ? 'text-emerald-500'
            : reactiveTrendState === 'down'
              ? 'text-rose-500'
              : 'text-slate-500';
    const activeDeltaClass =
        activeTrendState === 'up'
            ? 'text-emerald-500'
            : activeTrendState === 'down'
              ? 'text-rose-500'
              : 'text-slate-500';
    const apparentTrendIndicatorClass =
        apparentTrendState === 'up'
            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
            : apparentTrendState === 'down'
              ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
              : 'border-slate-600 bg-slate-800/60 text-slate-300';
    const reactiveTrendIndicatorClass =
        reactiveTrendState === 'up'
            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
            : reactiveTrendState === 'down'
              ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
              : 'border-slate-600 bg-slate-800/60 text-slate-300';
    const activeTrendIndicatorClass =
        activeTrendState === 'up'
            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
            : activeTrendState === 'down'
              ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
              : 'border-slate-600 bg-slate-800/60 text-slate-300';

    return (
        <div className="-mt-1 flex w-full items-end gap-x-4">
            <div className="relative flex-1">
                <div className="w-full">
                    <div className="mb-2">
                        <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                            <div className="flex w-full items-center justify-between py-1.5 md:w-auto md:justify-start">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                        <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                            {formatMetric(apparentValue)} VA
                                        </div>
                                        <div
                                            className={`text-sm font-semibold ${apparentDeltaClass}`}
                                        >
                                            {apparentDeltaText}
                                        </div>
                                    </div>
                                    <div className="-mt-0.5 text-xs tracking-wide text-sky-700 dark:text-sky-300">
                                        Apparent Power A (Daya Semu A)
                                    </div>
                                </div>
                                <div
                                    className={`ml-3 flex h-8 w-8 items-center justify-center rounded-full border ${apparentTrendIndicatorClass}`}
                                >
                                    {apparentTrendState === 'up' ? (
                                        <ArrowUpRight
                                            size={15}
                                            strokeWidth={2.4}
                                        />
                                    ) : apparentTrendState === 'down' ? (
                                        <ArrowDownRight
                                            size={15}
                                            strokeWidth={2.4}
                                        />
                                    ) : (
                                        <Minus size={15} strokeWidth={2.4} />
                                    )}
                                </div>
                            </div>
                            <div className="flex w-full items-center justify-between py-1.5 md:w-auto md:justify-start">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                        <div className="text-base font-semibold text-amber-500">
                                            {formatMetric(activeValue)} W
                                        </div>
                                        <div
                                            className={`text-sm font-semibold ${activeDeltaClass}`}
                                        >
                                            {activeDeltaText}
                                        </div>
                                    </div>
                                    <div className="-mt-0.5 text-xs tracking-wide text-amber-700 dark:text-amber-300">
                                        Active Power A (Daya Aktif A)
                                    </div>
                                </div>
                                <div
                                    className={`ml-3 flex h-8 w-8 items-center justify-center rounded-full border ${activeTrendIndicatorClass}`}
                                >
                                    {activeTrendState === 'up' ? (
                                        <ArrowUpRight
                                            size={15}
                                            strokeWidth={2.4}
                                        />
                                    ) : activeTrendState === 'down' ? (
                                        <ArrowDownRight
                                            size={15}
                                            strokeWidth={2.4}
                                        />
                                    ) : (
                                        <Minus size={15} strokeWidth={2.4} />
                                    )}
                                </div>
                            </div>
                            <div className="flex w-full items-center justify-between py-1.5 md:w-auto md:justify-start">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                        <div className="text-base font-semibold text-emerald-600 dark:text-emerald-300">
                                            {formatMetric(reactiveValue)} VAR
                                        </div>
                                        <div
                                            className={`text-sm font-semibold ${reactiveDeltaClass}`}
                                        >
                                            {reactiveDeltaText}
                                        </div>
                                    </div>
                                    <div className="-mt-0.5 text-xs tracking-wide text-emerald-700 dark:text-emerald-300">
                                        Reactive Power A (Daya Reaktif A)
                                    </div>
                                </div>
                                <div
                                    className={`ml-3 flex h-8 w-8 items-center justify-center rounded-full border ${reactiveTrendIndicatorClass}`}
                                >
                                    {reactiveTrendState === 'up' ? (
                                        <ArrowUpRight
                                            size={15}
                                            strokeWidth={2.4}
                                        />
                                    ) : reactiveTrendState === 'down' ? (
                                        <ArrowDownRight
                                            size={15}
                                            strokeWidth={2.4}
                                        />
                                    ) : (
                                        <Minus size={15} strokeWidth={2.4} />
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="-mt-0.5 flex items-center gap-2 text-xs font-thin text-slate-700 dark:text-slate-300">
                            <span>Latest Update {latestTimeText} WIB</span>
                        </div>
                    </div>
                </div>
                <div className="mt-2 h-[260px] w-full sm:h-[320px] xl:h-[430px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            margin={{ top: 12, right: 12, bottom: 12, left: 4 }}
                        >
                            <defs>
                                <linearGradient
                                    id={apparentGradientId}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#0ea5e9"
                                        stopOpacity={0.28}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#0ea5e9"
                                        stopOpacity={0.05}
                                    />
                                </linearGradient>
                                <linearGradient
                                    id={activeGradientId}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#f59e0b"
                                        stopOpacity={0.22}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#f59e0b"
                                        stopOpacity={0.04}
                                    />
                                </linearGradient>
                                <linearGradient
                                    id={reactiveGradientId}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#10b981"
                                        stopOpacity={0.2}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#10b981"
                                        stopOpacity={0.04}
                                    />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="x"
                                tickLine={false}
                                axisLine={{ stroke: '#334155' }}
                                interval="preserveStartEnd"
                                minTickGap={28}
                                padding={{ left: 8, right: 8 }}
                                tickFormatter={formatChartTime}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                            />
                            <YAxis
                                yAxisId="power"
                                domain={[powerYMin, powerYMax]}
                                tickLine={false}
                                axisLine={{ stroke: '#334155' }}
                                width={46}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                            />
                            <YAxis
                                yAxisId="reactive"
                                orientation="right"
                                domain={[reactiveYMin, reactiveYMax]}
                                tickLine={false}
                                axisLine={{ stroke: '#10b981' }}
                                width={52}
                                tick={{
                                    fontSize: 10,
                                    fill: '#10b981',
                                }}
                            />
                            <Tooltip
                                cursor={{
                                    stroke: '#94a3b8',
                                    strokeOpacity: 0.35,
                                    strokeWidth: 1,
                                }}
                                content={<PowerMetricTooltip />}
                            />
                            <Area
                                type="monotone"
                                yAxisId="power"
                                dataKey="apparent"
                                stroke="#0ea5e9"
                                fill={`url(#${apparentGradientId})`}
                                strokeWidth={2.8}
                                dot={false}
                                activeDot={{
                                    r: 4,
                                    fill: '#fff',
                                    stroke: '#0ea5e9',
                                    strokeWidth: 2,
                                }}
                                isAnimationActive={false}
                            />
                            <Area
                                type="monotone"
                                yAxisId="power"
                                dataKey="active"
                                stroke="#f59e0b"
                                fill={`url(#${activeGradientId})`}
                                strokeWidth={2.8}
                                dot={false}
                                activeDot={{
                                    r: 4,
                                    fill: '#fff',
                                    stroke: '#f59e0b',
                                    strokeWidth: 2,
                                }}
                                isAnimationActive={false}
                            />
                            <Area
                                type="monotone"
                                yAxisId="reactive"
                                dataKey="reactive"
                                stroke="#10b981"
                                fill={`url(#${reactiveGradientId})`}
                                strokeWidth={2.4}
                                dot={false}
                                activeDot={{
                                    r: 4,
                                    fill: '#fff',
                                    stroke: '#10b981',
                                    strokeWidth: 2,
                                }}
                                isAnimationActive={false}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
});

PowerMetricRealtimeChart.displayName = 'PowerMetricRealtimeChart';
