import {
    HOURLY_KWH_LAST_HOUR,
    JAKARTA_TIME_PARTS_FORMATTER,
    SECONDS_PER_DAY,
    SECONDS_PER_HOUR,
} from './constants';
import type { DeltaTrendState, HourlyKwhPoint } from './types';

type HourlyKwhPeak = {
    hour: number;
    value: number;
};

export function formatMetric(value: number) {
    return value.toFixed(1);
}

const IDR_CURRENCY_FORMATTER = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function formatIdr(value: number) {
    return IDR_CURRENCY_FORMATTER.format(value);
}

export function getJakartaClockTime(date: Date) {
    const parts = JAKARTA_TIME_PARTS_FORMATTER.formatToParts(date);
    const hour = Number(
        parts.find((part) => part.type === 'hour')?.value ?? '0',
    );
    const minute = Number(
        parts.find((part) => part.type === 'minute')?.value ?? '0',
    );
    const second = Number(
        parts.find((part) => part.type === 'second')?.value ?? '0',
    );

    return { hour, minute, second };
}

export function getDayProgressPercentInJakarta(date: Date) {
    const { hour, minute, second } = getJakartaClockTime(date);
    const elapsedSeconds = hour * 3600 + minute * 60 + second;
    return (elapsedSeconds / SECONDS_PER_DAY) * 100;
}

export function formatDurationMinutes(totalMinutes: number) {
    const normalizedMinutes = Math.max(0, Math.floor(totalMinutes));
    const hours = Math.floor(normalizedMinutes / 60);
    const minutes = normalizedMinutes % 60;

    return `${hours}j ${String(minutes).padStart(2, '0')}m`;
}

export function formatTimeMarker(hour: number) {
    if (hour === 24) return '23:59';
    return `${String(hour).padStart(2, '0')}:00`;
}

export function formatHourlyTimeLabel(value: number) {
    if (value >= HOURLY_KWH_LAST_HOUR) return '23:59';
    const normalizedHour = Math.max(0, Math.min(23, Math.floor(value)));
    return `${String(normalizedHour).padStart(2, '0')}:00`;
}

export function formatHourlyRangeLabel(value: number) {
    const normalizedHour = Math.max(0, Math.min(23, Math.floor(value)));
    const startLabel = `${String(normalizedHour).padStart(2, '0')}:00`;
    const endLabel =
        normalizedHour === 23
            ? '23:59'
            : `${String(normalizedHour + 1).padStart(2, '0')}:00`;
    return `${startLabel} - ${endLabel}`;
}

function getHourlyKwhDummyValue(hour: number) {
    const nightBase = 3.8 + Math.cos((hour / 24) * Math.PI * 2) * 0.85;
    const workHourBoost = hour >= 8 && hour <= 16 ? 1.45 : 0;
    const eveningBoost = hour >= 18 && hour <= 22 ? 1.1 : 0;
    return Number(
        Math.max(2.4, nightBase + workHourBoost + eveningBoost).toFixed(2),
    );
}

export function buildHourlyKwhDummyData(
    realtimeHour: number,
    realtimeMinute: number,
    realtimeSecond: number,
) {
    let cumulativeValue = 0;
    let cumulativePlannedValue = 0;
    const elapsedSecondInHour = realtimeMinute * 60 + realtimeSecond;
    const currentHourProgress = Math.max(
        0,
        Math.min(1, elapsedSecondInHour / SECONDS_PER_HOUR),
    );

    return Array.from({ length: 24 }, (_, hour): HourlyKwhPoint => {
        const plannedValue = getHourlyKwhDummyValue(hour);
        cumulativePlannedValue += plannedValue;

        let value: number | null = null;
        if (hour < realtimeHour) {
            value = plannedValue;
        } else if (hour === realtimeHour) {
            value = Number((plannedValue * currentHourProgress).toFixed(2));
        }

        const actualContribution = value ?? 0;
        cumulativeValue += actualContribution;

        return {
            hour,
            plannedValue,
            value,
            cumulativeValue: Number(cumulativeValue.toFixed(2)),
            cumulativePlannedValue: Number(cumulativePlannedValue.toFixed(2)),
            isFuture: hour > realtimeHour,
        };
    });
}

export function buildHourlyKwhDataFromPeaks(
    realtimeHour: number,
    hourlyPeaks: HourlyKwhPeak[],
) {
    const peakByHour = new Map<number, number>();

    for (const point of hourlyPeaks) {
        const normalizedHour = Math.max(0, Math.min(23, Math.floor(point.hour)));
        const normalizedValue = Number.isFinite(point.value)
            ? Math.max(0, point.value)
            : 0;
        const previousPeak = peakByHour.get(normalizedHour) ?? 0;
        peakByHour.set(normalizedHour, Math.max(previousPeak, normalizedValue));
    }

    let cumulativeValue = 0;

    return Array.from({ length: 24 }, (_, hour): HourlyKwhPoint => {
        const peakValue = peakByHour.get(hour);
        const value = hour <= realtimeHour ? (peakValue ?? 0) : null;
        const actualContribution = value ?? 0;
        cumulativeValue += actualContribution;

        return {
            hour,
            plannedValue: actualContribution,
            value,
            cumulativeValue: Number(cumulativeValue.toFixed(2)),
            cumulativePlannedValue: Number(cumulativeValue.toFixed(2)),
            isFuture: hour > realtimeHour,
        };
    });
}

export function getDeltaTrendState(
    deltaValue: number,
    epsilon = 0.01,
): DeltaTrendState {
    if (deltaValue > epsilon) return 'up';
    if (deltaValue < -epsilon) return 'down';
    return 'flat';
}

export function formatDeltaChange(
    deltaValue: number,
    unit: string,
    epsilon = 0.01,
) {
    const trendState = getDeltaTrendState(deltaValue, epsilon);
    if (trendState === 'flat') return '';

    const sign = trendState === 'up' ? '+' : '-';
    return `${sign}${formatMetric(Math.abs(deltaValue))} ${unit}`;
}
