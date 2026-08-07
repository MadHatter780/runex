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

type PowerMetricSeriesKey = 'apparent' | 'active' | 'reactive';

type PowerMetricSeriesConfig = {
    key: PowerMetricSeriesKey;
    accentColor: string;
    gradientTopOpacity: number;
    gradientBottomOpacity: number;
    label: string;
    unit: string;
    description: string;
    valueClassName: string;
    descriptionClassName: string;
    value: number;
    trendData: TrendPoint[];
};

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
    seriesConfig,
}: {
    active?: boolean;
    payload?: Array<{
        value?: number | string;
        dataKey?: string;
        color?: string;
    }>;
    label?: number;
    seriesConfig: PowerMetricSeriesConfig[];
}) {
    if (!active || !payload?.length) return null;

    return (
        <div className="min-w-36 rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-1.5 text-xs shadow-sm">
            {seriesConfig.map((series) => {
                const value =
                    payload.find((item) => item.dataKey === series.key)
                        ?.value ?? 0;

                return (
                    <div
                        key={`power-tooltip-${series.key}`}
                        className="flex items-center justify-between gap-3 font-medium whitespace-nowrap text-slate-100"
                    >
                        <span>{series.label}:</span>
                        <span>
                            {formatMetric(Number(value))} {series.unit}
                        </span>
                    </div>
                );
            })}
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

type SharedPowerMetricChartProps = {
    apparentValue: number;
    activeValue: number;
    reactiveValue: number;
    apparentTrendData: TrendPoint[];
    activeTrendData: TrendPoint[];
    reactiveTrendData: TrendPoint[];
    latestTimeText: string;
    apparentUnit?: string;
    activeUnit?: string;
    reactiveUnit?: string;
    chartHeightClassName?: string;
};

type PowerMetricChartBaseProps = SharedPowerMetricChartProps & {
    isThreePhase?: boolean;
    phaseUnit?: string;
};

const PowerMetricChartBase = memo(function PowerMetricChartBase({
    apparentValue,
    activeValue,
    reactiveValue,
    apparentTrendData,
    activeTrendData,
    reactiveTrendData,
    latestTimeText,
    isThreePhase = false,
    phaseUnit = 'A',
    apparentUnit,
    activeUnit,
    reactiveUnit,
    chartHeightClassName = 'mt-2 h-[260px] w-full sm:h-[320px] xl:h-[430px]',
}: PowerMetricChartBaseProps) {
    const apparentGradientId = useId();
    const activeGradientId = useId();
    const reactiveGradientId = useId();
    const chartData = mergePowerTrendData(
        apparentTrendData,
        activeTrendData,
        reactiveTrendData,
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
    const seriesConfig: PowerMetricSeriesConfig[] = isThreePhase
        ? [
              {
                  key: 'apparent',
                  accentColor: '#ef4444',
                  gradientTopOpacity: 0.22,
                  gradientBottomOpacity: 0.04,
                  label: 'R',
                  unit: apparentUnit ?? phaseUnit,
                  description: 'Phase R',
                  valueClassName: 'text-base font-semibold',
                  descriptionClassName: '-mt-0.5 text-xs tracking-wide',
                  value: apparentValue,
                  trendData: apparentTrendData,
              },
              {
                  key: 'active',
                  accentColor: '#f59e0b',
                  gradientTopOpacity: 0.22,
                  gradientBottomOpacity: 0.04,
                  label: 'S',
                  unit: activeUnit ?? phaseUnit,
                  description: 'Phase S',
                  valueClassName: 'text-base font-semibold',
                  descriptionClassName: '-mt-0.5 text-xs tracking-wide',
                  value: activeValue,
                  trendData: activeTrendData,
              },
              {
                  key: 'reactive',
                  accentColor: '#10b981',
                  gradientTopOpacity: 0.2,
                  gradientBottomOpacity: 0.04,
                  label: 'T',
                  unit: reactiveUnit ?? phaseUnit,
                  description: 'Phase T',
                  valueClassName: 'text-base font-semibold',
                  descriptionClassName: '-mt-0.5 text-xs tracking-wide',
                  value: reactiveValue,
                  trendData: reactiveTrendData,
              },
          ]
        : [
              {
                  key: 'apparent',
                  accentColor: '#0ea5e9',
                  gradientTopOpacity: 0.28,
                  gradientBottomOpacity: 0.05,
                  label: 'Apparent',
                  unit: apparentUnit ?? 'VA',
                  description: 'Apparent Power A (Daya Semu A)',
                  valueClassName:
                      'text-base font-semibold text-slate-900 dark:text-slate-100',
                  descriptionClassName:
                      '-mt-0.5 text-xs tracking-wide text-sky-700 dark:text-sky-300',
                  value: apparentValue,
                  trendData: apparentTrendData,
              },
              {
                  key: 'active',
                  accentColor: '#f59e0b',
                  gradientTopOpacity: 0.22,
                  gradientBottomOpacity: 0.04,
                  label: 'Active',
                  unit: activeUnit ?? 'W',
                  description: 'Active Power A (Daya Aktif A)',
                  valueClassName: 'text-base font-semibold text-amber-500',
                  descriptionClassName:
                      '-mt-0.5 text-xs tracking-wide text-amber-700 dark:text-amber-300',
                  value: activeValue,
                  trendData: activeTrendData,
              },
              {
                  key: 'reactive',
                  accentColor: '#10b981',
                  gradientTopOpacity: 0.2,
                  gradientBottomOpacity: 0.04,
                  label: 'Reactive',
                  unit: reactiveUnit ?? 'VAR',
                  description: 'Reactive Power A (Daya Reaktif A)',
                  valueClassName:
                      'text-base font-semibold text-emerald-600 dark:text-emerald-300',
                  descriptionClassName:
                      '-mt-0.5 text-xs tracking-wide text-emerald-700 dark:text-emerald-300',
                  value: reactiveValue,
                  trendData: reactiveTrendData,
              },
          ];
    const trendStateBySeries: Record<
        PowerMetricSeriesKey,
        ReturnType<typeof getDeltaTrendState>
    > = {
        apparent: apparentTrendState,
        active: activeTrendState,
        reactive: reactiveTrendState,
    };
    const deltaTextBySeries: Record<PowerMetricSeriesKey, string> = {
        apparent: formatDeltaChange(
            apparentDeltaValue,
            seriesConfig[0]?.unit ?? 'VA',
        ),
        active: formatDeltaChange(
            activeDeltaValue,
            seriesConfig[1]?.unit ?? 'W',
        ),
        reactive: formatDeltaChange(
            reactiveDeltaValue,
            seriesConfig[2]?.unit ?? 'VAR',
        ),
    };
    const deltaClassBySeries: Record<PowerMetricSeriesKey, string> = {
        apparent: apparentDeltaClass,
        active: activeDeltaClass,
        reactive: reactiveDeltaClass,
    };
    const indicatorClassBySeries: Record<PowerMetricSeriesKey, string> = {
        apparent: apparentTrendIndicatorClass,
        active: activeTrendIndicatorClass,
        reactive: reactiveTrendIndicatorClass,
    };
    const allAxisValues = chartData.flatMap((point) => [
        point.apparent,
        point.active,
        point.reactive,
    ]);
    const [powerYMin, powerYMax] = getPowerChartDomain(
        isThreePhase
            ? allAxisValues
            : chartData.flatMap((point) => [point.apparent, point.active]),
    );
    const [reactiveYMin, reactiveYMax] = getPowerChartDomain(
        chartData.map((point) => point.reactive),
        {
            domainPaddingRatio: 0.02,
            minDomainRangeRatio: 0.45,
            minDomainRangeFloor: 120,
        },
    );

    return (
        <div className="-mt-1 flex w-full items-start gap-x-4">
            <div className="relative flex-1">
                <div className="w-full">
                    <div className="mb-2">
                        <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                            {seriesConfig.map((series) => {
                                const trendState =
                                    trendStateBySeries[series.key];
                                return (
                                    <div
                                        key={`power-metric-${series.key}`}
                                        className="flex w-full items-center justify-between py-1.5 md:w-auto md:justify-start"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                                <div
                                                    className={
                                                        series.valueClassName
                                                    }
                                                    style={{
                                                        color: isThreePhase
                                                            ? series.accentColor
                                                            : undefined,
                                                    }}
                                                >
                                                    {formatMetric(series.value)}{' '}
                                                    {series.unit}
                                                </div>
                                                <div
                                                    className={`text-sm font-semibold ${deltaClassBySeries[series.key]}`}
                                                >
                                                    {
                                                        deltaTextBySeries[
                                                            series.key
                                                        ]
                                                    }
                                                </div>
                                            </div>
                                            <div
                                                className={
                                                    series.descriptionClassName
                                                }
                                                style={{
                                                    color: isThreePhase
                                                        ? series.accentColor
                                                        : undefined,
                                                }}
                                            >
                                                {series.description}
                                            </div>
                                        </div>
                                        <div
                                            className={`ml-3 flex h-8 w-8 items-center justify-center rounded-full border ${indicatorClassBySeries[series.key]}`}
                                        >
                                            {trendState === 'up' ? (
                                                <ArrowUpRight
                                                    size={15}
                                                    strokeWidth={2.4}
                                                />
                                            ) : trendState === 'down' ? (
                                                <ArrowDownRight
                                                    size={15}
                                                    strokeWidth={2.4}
                                                />
                                            ) : (
                                                <Minus
                                                    size={15}
                                                    strokeWidth={2.4}
                                                />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="-mt-0.5 flex items-center gap-2 text-xs font-thin text-slate-700 dark:text-slate-300">
                            <span>Latest Update {latestTimeText} WIB</span>
                        </div>
                    </div>
                </div>
                <div className={chartHeightClassName}>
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
                                        stopColor={seriesConfig[0].accentColor}
                                        stopOpacity={
                                            seriesConfig[0].gradientTopOpacity
                                        }
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor={seriesConfig[0].accentColor}
                                        stopOpacity={
                                            seriesConfig[0]
                                                .gradientBottomOpacity
                                        }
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
                                        stopColor={seriesConfig[1].accentColor}
                                        stopOpacity={
                                            seriesConfig[1].gradientTopOpacity
                                        }
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor={seriesConfig[1].accentColor}
                                        stopOpacity={
                                            seriesConfig[1]
                                                .gradientBottomOpacity
                                        }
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
                                        stopColor={seriesConfig[2].accentColor}
                                        stopOpacity={
                                            seriesConfig[2].gradientTopOpacity
                                        }
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor={seriesConfig[2].accentColor}
                                        stopOpacity={
                                            seriesConfig[2]
                                                .gradientBottomOpacity
                                        }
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
                            {!isThreePhase ? (
                                <YAxis
                                    yAxisId="reactive"
                                    orientation="right"
                                    domain={[reactiveYMin, reactiveYMax]}
                                    tickLine={false}
                                    axisLine={{
                                        stroke: seriesConfig[2].accentColor,
                                    }}
                                    width={52}
                                    tick={{
                                        fontSize: 10,
                                        fill: seriesConfig[2].accentColor,
                                    }}
                                />
                            ) : null}
                            <Tooltip
                                cursor={{
                                    stroke: '#94a3b8',
                                    strokeOpacity: 0.35,
                                    strokeWidth: 1,
                                }}
                                content={
                                    <PowerMetricTooltip
                                        seriesConfig={seriesConfig}
                                    />
                                }
                            />
                            <Area
                                type="monotone"
                                yAxisId="power"
                                dataKey="apparent"
                                stroke={seriesConfig[0].accentColor}
                                fill={`url(#${apparentGradientId})`}
                                strokeWidth={2.8}
                                dot={false}
                                activeDot={{
                                    r: 4,
                                    fill: '#fff',
                                    stroke: seriesConfig[0].accentColor,
                                    strokeWidth: 2,
                                }}
                                isAnimationActive={false}
                            />
                            <Area
                                type="monotone"
                                yAxisId="power"
                                dataKey="active"
                                stroke={seriesConfig[1].accentColor}
                                fill={`url(#${activeGradientId})`}
                                strokeWidth={2.8}
                                dot={false}
                                activeDot={{
                                    r: 4,
                                    fill: '#fff',
                                    stroke: seriesConfig[1].accentColor,
                                    strokeWidth: 2,
                                }}
                                isAnimationActive={false}
                            />
                            <Area
                                type="monotone"
                                yAxisId={isThreePhase ? 'power' : 'reactive'}
                                dataKey="reactive"
                                stroke={seriesConfig[2].accentColor}
                                fill={`url(#${reactiveGradientId})`}
                                strokeWidth={2.4}
                                dot={false}
                                activeDot={{
                                    r: 4,
                                    fill: '#fff',
                                    stroke: seriesConfig[2].accentColor,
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

PowerMetricChartBase.displayName = 'PowerMetricChartBase';

export const PowerMetricRealtimeChart = memo(function PowerMetricRealtimeChart(
    props: SharedPowerMetricChartProps,
) {
    return <PowerMetricChartBase {...props} />;
});

PowerMetricRealtimeChart.displayName = 'PowerMetricRealtimeChart';

export const PowerMetricThreePhaseChart = memo(
    function PowerMetricThreePhaseChart(props: PowerMetricChartBaseProps) {
        return <PowerMetricChartBase {...props} isThreePhase />;
    },
);

PowerMetricThreePhaseChart.displayName = 'PowerMetricThreePhaseChart';
