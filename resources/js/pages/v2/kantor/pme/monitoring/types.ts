import type { TrendPoint } from '@/hooks/use-mqtt-current';

export type MiniTrendChartProps = {
    accentColor: string;
    data: TrendPoint[];
    showAxes?: boolean;
    heightClassName?: string;
    chartMarginTop?: number;
    unit?: string;
    enableTooltip?: boolean;
    domainPaddingRatio?: number;
    domainSpreadRatio?: number;
    domainMinPadding?: number;
    clampMinToZero?: boolean;
    minDomainRangeRatio?: number;
    minDomainRangeFloor?: number;
};

export type DeltaTrendState = 'up' | 'down' | 'flat';

export type HourlyKwhPoint = {
    hour: number;
    value: number | null;
    plannedValue: number;
    cumulativeValue: number;
    cumulativePlannedValue: number;
    isFuture: boolean;
};

export type PowerTrendPoint = {
    x: number;
    apparent: number;
    active: number;
    reactive: number;
};
