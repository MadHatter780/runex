import { useEffect, useMemo, useState } from 'react';

import { useMqttTopicData } from '@/hooks/use-mqtt-current';

import {
    ACTIVE_POWER_METRIC_CONFIG,
    APPARENT_POWER_METRIC_CONFIG,
    CURRENT_METRIC_CONFIG,
    DEFAULT_ADMIN_RATE,
    DEFAULT_KWH_TARIFF_IDR,
    DEFAULT_PPJ_RATE,
    FREQUENCY_METRIC_CONFIG,
    HOURLY_KWH_LAST_HOUR,
    JAKARTA_HOUR_MINUTE_FORMATTER,
    JAKARTA_TIME_FORMATTER,
    KWH_METRIC_CONFIG,
    MINUTES_PER_DAY,
    MQTT_TOPIC_CONFIG,
    REACTIVE_POWER_METRIC_CONFIG,
    REVEAL_DELAYS_MS,
    SECONDS_PER_HOUR,
    VOLTAGE_METRIC_CONFIG,
} from './constants';
import {
    buildHourlyKwhDataFromPeaks,
    formatDeltaChange,
    getDayProgressPercentInJakarta,
    getDeltaTrendState,
    getJakartaClockTime,
} from './formatters';
import { useDelayedVisibility } from './hooks';
import { useMetricTrend } from './metric-trend';

function resolvePerformanceProfile() {
    if (typeof window === 'undefined') {
        return {
            timelapseTickMs: 1000,
            mqttMinUpdateIntervalMs: 800,
        };
    }

    const hardwareThreads = navigator.hardwareConcurrency ?? 4;
    const prefersReducedMotion =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
        false;
    const isLowSpecDevice = hardwareThreads <= 4 || prefersReducedMotion;

    return {
        timelapseTickMs: isLowSpecDevice ? 5000 : 1500,
        mqttMinUpdateIntervalMs: isLowSpecDevice ? 2500 : 1200,
    };
}

type InitialHourlyKwhPeak = {
    hour: number;
    value: number;
};

const HOURLY_KWH_REFRESH_INTERVAL_MS = 60 * 60 * 1000;

export function useMonitoringDashboardData(
    initialTopic: string | null | undefined,
    lokasiSlug: string,
    initialHourlyKwhPeaks: InitialHourlyKwhPeak[] = [],
) {
    const performanceProfile = useMemo(() => resolvePerformanceProfile(), []);
    const isFrequencyPanelVisible = useDelayedVisibility(
        REVEAL_DELAYS_MS.frequency,
    );
    const [timeLapseNow, setTimeLapseNow] = useState(() => new Date());
    const [hourlyKwhPeaks, setHourlyKwhPeaks] = useState<InitialHourlyKwhPeak[]>(
        initialHourlyKwhPeaks,
    );

    useEffect(() => {
        const timer = window.setInterval(() => {
            setTimeLapseNow(new Date());
        }, performanceProfile.timelapseTickMs);

        return () => window.clearInterval(timer);
    }, [performanceProfile.timelapseTickMs]);

    useEffect(() => {
        if (!lokasiSlug) {
            setHourlyKwhPeaks([]);
            return;
        }

        let isCancelled = false;
        const fetchHourlyKwhPeaks = async () => {
            try {
                const response = await fetch(
                    `/api/monitoring/${lokasiSlug}/hourly-kwh-peaks`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                    },
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const payload = (await response.json()) as {
                    data?: InitialHourlyKwhPeak[];
                };

                if (!isCancelled) {
                    setHourlyKwhPeaks(
                        Array.isArray(payload.data) ? payload.data : [],
                    );
                }
            } catch {
                if (!isCancelled) {
                    setHourlyKwhPeaks([]);
                }
            }
        };

        void fetchHourlyKwhPeaks();
        const intervalId = window.setInterval(() => {
            void fetchHourlyKwhPeaks();
        }, HOURLY_KWH_REFRESH_INTERVAL_MS);

        return () => {
            isCancelled = true;
            window.clearInterval(intervalId);
        };
    }, [lokasiSlug]);

    const mqttTopic =
        typeof initialTopic === 'string' ? initialTopic.trim() : '';
    const { payloadData, lastUpdatedAt: mqttLastUpdatedAt } = useMqttTopicData({
        ...MQTT_TOPIC_CONFIG,
        minUpdateIntervalMs: performanceProfile.mqttMinUpdateIntervalMs,
        topic: mqttTopic || undefined,
    });
    const {
        trendData: currentTrendData,
        currentValue,
        deltaValue: currentDeltaValue,
        lastUpdatedAt: currentLastUpdatedAt,
    } = useMetricTrend(payloadData, mqttLastUpdatedAt, CURRENT_METRIC_CONFIG);
    const {
        trendData: voltageTrendData,
        currentValue: voltageValue,
        deltaValue: voltageDeltaValue,
        lastUpdatedAt: voltageLastUpdatedAt,
    } = useMetricTrend(payloadData, mqttLastUpdatedAt, VOLTAGE_METRIC_CONFIG);
    const {
        trendData: kwhTrendData,
        currentValue: kwhValue,
        deltaValue: kwhDeltaValue,
        lastUpdatedAt: kwhLastUpdatedAt,
    } = useMetricTrend(payloadData, mqttLastUpdatedAt, KWH_METRIC_CONFIG);
    const {
        trendData: frequencyTrendData,
        currentValue: frequencyValue,
        deltaValue: frequencyDeltaValue,
        lastUpdatedAt: frequencyLastUpdatedAt,
    } = useMetricTrend(payloadData, mqttLastUpdatedAt, FREQUENCY_METRIC_CONFIG);
    const {
        trendData: apparentPowerTrendData,
        currentValue: apparentPowerValue,
        lastUpdatedAt: apparentPowerLastUpdatedAt,
    } = useMetricTrend(
        payloadData,
        mqttLastUpdatedAt,
        APPARENT_POWER_METRIC_CONFIG,
    );
    const {
        trendData: activePowerTrendData,
        currentValue: activePowerValue,
        lastUpdatedAt: activePowerLastUpdatedAt,
    } = useMetricTrend(
        payloadData,
        mqttLastUpdatedAt,
        ACTIVE_POWER_METRIC_CONFIG,
    );
    const {
        trendData: reactivePowerTrendData,
        currentValue: reactivePowerValue,
        lastUpdatedAt: reactivePowerLastUpdatedAt,
    } = useMetricTrend(
        payloadData,
        mqttLastUpdatedAt,
        REACTIVE_POWER_METRIC_CONFIG,
    );

    const currentTrendState = getDeltaTrendState(currentDeltaValue);
    const voltageTrendState = getDeltaTrendState(voltageDeltaValue);
    const kwhTrendState = getDeltaTrendState(kwhDeltaValue);
    const normalizedKwhValue = Math.max(0, kwhValue);
    const kwhEnergyCost = normalizedKwhValue * DEFAULT_KWH_TARIFF_IDR;
    const kwhPpjCost = kwhEnergyCost * DEFAULT_PPJ_RATE;
    const kwhAdminCost = kwhEnergyCost * DEFAULT_ADMIN_RATE;
    const kwhEstimatedTotalCost = kwhEnergyCost + kwhPpjCost + kwhAdminCost;
    const kwhDailyProjectionCost = kwhEstimatedTotalCost * 24;
    const kwhMonthlyProjectionCost = kwhDailyProjectionCost * 30;
    const kwhAverageWindowValue =
        kwhTrendData.reduce((sum, point) => sum + point.y, 0) /
        Math.max(1, kwhTrendData.length);
    const kwhAverageWindowCost = kwhAverageWindowValue * DEFAULT_KWH_TARIFF_IDR;
    const frequencyTrendState = getDeltaTrendState(frequencyDeltaValue);
    const powerFactorA = Math.max(
        0,
        Math.min(
            1,
            apparentPowerValue > 0 ? activePowerValue / apparentPowerValue : 0,
        ),
    );
    const powerFactorAMaskWidthPercent = Math.max(
        0,
        Math.min(100, 100 - powerFactorA * 100),
    );
    const timeLapseProgressPercent = Math.max(
        0,
        Math.min(100, getDayProgressPercentInJakarta(timeLapseNow)),
    );
    const mqttProgressPercent = Math.max(
        0,
        Math.min(100, getDayProgressPercentInJakarta(mqttLastUpdatedAt)),
    );
    const elapsedMinutes = (timeLapseProgressPercent / 100) * MINUTES_PER_DAY;
    const remainingMinutes = MINUTES_PER_DAY - elapsedMinutes;
    const {
        hour: realtimeHour,
        minute: realtimeMinute,
        second: realtimeSecond,
    } = getJakartaClockTime(timeLapseNow);
    const hasServerHourlyKwhPeaks = hourlyKwhPeaks.length > 0;
    const hourlyKwhData = buildHourlyKwhDataFromPeaks(
        realtimeHour,
        hourlyKwhPeaks,
    );
    const realtimeHourPosition = Math.min(
        HOURLY_KWH_LAST_HOUR,
        realtimeHour + realtimeMinute / 60 + realtimeSecond / 3600,
    );
    const currentHourPoint = hourlyKwhData[realtimeHour] ?? hourlyKwhData[23];
    const currentHourKwhValue = currentHourPoint.value ?? 0;
    const dailyTotalKwh = hourlyKwhData.reduce(
        (total, point) => total + point.plannedValue,
        0,
    );
    const realizedTotalKwh = currentHourPoint.cumulativeValue;
    const remainingTotalKwh = Math.max(
        0,
        dailyTotalKwh - realizedTotalKwh,
    );
    const realtimeCost = currentHourKwhValue * DEFAULT_KWH_TARIFF_IDR;
    const remainingCost = remainingTotalKwh * DEFAULT_KWH_TARIFF_IDR;
    const hourlyProgressPercent = Math.max(
        0,
        Math.min(
            100,
            ((realtimeMinute * 60 + realtimeSecond) / SECONDS_PER_HOUR) * 100,
        ),
    );
    const filledHourSlots = Math.min(24, realtimeHour + 1);
    const remainingHourSlots = Math.max(0, 24 - filledHourSlots);

    return {
        currentMetric: {
            trendData: currentTrendData,
            value: currentValue,
            deltaText: formatDeltaChange(currentDeltaValue, 'Amp'),
            deltaColorClass:
                currentTrendState === 'up'
                    ? 'text-emerald-500'
                    : currentTrendState === 'down'
                      ? 'text-rose-500'
                      : 'text-slate-500',
            chartAccentColor:
                currentTrendState === 'up'
                    ? '#10b981'
                    : currentTrendState === 'down'
                      ? '#f43f5e'
                      : '#94a3b8',
            trendIndicatorClass:
                currentTrendState === 'up'
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                    : currentTrendState === 'down'
                      ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
                      : 'border-slate-600 bg-slate-800/60 text-slate-300',
            trendState: currentTrendState,
            latestTimeText: JAKARTA_TIME_FORMATTER.format(currentLastUpdatedAt),
        },
        voltageMetric: {
            trendData: voltageTrendData,
            value: voltageValue,
            deltaText: formatDeltaChange(voltageDeltaValue, 'Volt'),
            deltaColorClass:
                voltageTrendState === 'up'
                    ? 'text-emerald-500'
                    : voltageTrendState === 'down'
                      ? 'text-rose-500'
                      : 'text-slate-500',
            chartAccentColor:
                voltageTrendState === 'up'
                    ? '#0ea5e9'
                    : voltageTrendState === 'down'
                      ? '#f97316'
                      : '#94a3b8',
            trendIndicatorClass:
                voltageTrendState === 'up'
                    ? 'border-sky-400/40 bg-sky-500/10 text-sky-300'
                    : voltageTrendState === 'down'
                      ? 'border-orange-400/40 bg-orange-500/10 text-orange-300'
                      : 'border-slate-600 bg-slate-800/60 text-slate-300',
            trendState: voltageTrendState,
            latestTimeText: JAKARTA_TIME_FORMATTER.format(voltageLastUpdatedAt),
        },
        kwhMetric: {
            trendData: kwhTrendData,
            value: kwhValue,
            deltaText: formatDeltaChange(kwhDeltaValue, 'kWh'),
            deltaColorClass:
                kwhTrendState === 'up'
                    ? 'text-emerald-500'
                    : kwhTrendState === 'down'
                      ? 'text-rose-500'
                      : 'text-slate-500',
            chartAccentColor:
                kwhTrendState === 'up'
                    ? '#8b5cf6'
                    : kwhTrendState === 'down'
                      ? '#f59e0b'
                      : '#94a3b8',
            trendIndicatorClass:
                kwhTrendState === 'up'
                    ? 'border-violet-400/40 bg-violet-500/10 text-violet-300'
                    : kwhTrendState === 'down'
                      ? 'border-amber-400/40 bg-amber-500/10 text-amber-300'
                      : 'border-slate-600 bg-slate-800/60 text-slate-300',
            trendState: kwhTrendState,
            latestTimeText: JAKARTA_TIME_FORMATTER.format(kwhLastUpdatedAt),
            normalizedValue: normalizedKwhValue,
            energyCost: kwhEnergyCost,
            ppjCost: kwhPpjCost,
            adminCost: kwhAdminCost,
            estimatedTotalCost: kwhEstimatedTotalCost,
            dailyProjectionCost: kwhDailyProjectionCost,
            monthlyProjectionCost: kwhMonthlyProjectionCost,
            averageWindowValue: kwhAverageWindowValue,
            averageWindowCost: kwhAverageWindowCost,
        },
        frequencyMetric: {
            trendData: frequencyTrendData,
            value: frequencyValue,
            previousValue:
                frequencyTrendData[frequencyTrendData.length - 2]?.y ??
                frequencyValue,
            latestTimeText: JAKARTA_TIME_FORMATTER.format(
                frequencyLastUpdatedAt,
            ),
            trendState: frequencyTrendState,
            deltaText: formatDeltaChange(frequencyDeltaValue, 'Hz'),
            deltaTextClass:
                frequencyTrendState === 'up'
                    ? 'text-emerald-200'
                    : frequencyTrendState === 'down'
                      ? 'text-rose-200'
                      : 'text-slate-300',
            statusText:
                Math.abs(frequencyValue - 50) <= 0.1
                    ? 'Nominal'
                    : Math.abs(frequencyValue - 50) <= 0.3
                      ? 'Watch'
                      : 'Out of Range',
            statusClass:
                Math.abs(frequencyValue - 50) <= 0.1
                    ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                    : Math.abs(frequencyValue - 50) <= 0.3
                      ? 'border-amber-400/30 bg-amber-400/10 text-amber-200'
                      : 'border-rose-400/30 bg-rose-400/10 text-rose-200',
            maskWidthPercent: Math.max(
                0,
                Math.min(100, frequencyValue * 0.005 * 100),
            ),
            isPanelVisible: isFrequencyPanelVisible,
        },
        powerMetric: {
            apparentTrendData: apparentPowerTrendData,
            activeTrendData: activePowerTrendData,
            reactiveTrendData: reactivePowerTrendData,
            apparentValue: apparentPowerValue,
            activeValue: activePowerValue,
            reactiveValue: reactivePowerValue,
            powerFactorA,
            powerFactorAMaskWidthPercent,
            latestTimeText: JAKARTA_TIME_FORMATTER.format(
                new Date(
                    Math.max(
                        apparentPowerLastUpdatedAt.getTime(),
                        activePowerLastUpdatedAt.getTime(),
                        reactivePowerLastUpdatedAt.getTime(),
                    ),
                ),
            ),
        },
        timeLapse: {
            nowText: JAKARTA_HOUR_MINUTE_FORMATTER.format(timeLapseNow),
            progressPercent: timeLapseProgressPercent,
            mqttProgressPercent,
            mqttLatestTimeText:
                JAKARTA_TIME_FORMATTER.format(mqttLastUpdatedAt),
            elapsedMinutes,
            remainingMinutes,
        },
        hourlyKwh: {
            data: hourlyKwhData,
            realtimeHour,
            realtimeHourPosition,
            currentHourKwhValue,
            dummyDailyTotalKwh: dailyTotalKwh,
            realizedDummyTotalKwh: realizedTotalKwh,
            remainingDummyTotalKwh: remainingTotalKwh,
            dummyRealtimeCost: realtimeCost,
            remainingDummyCost: remainingCost,
            hourlyProgressPercent,
            filledHourSlots,
            remainingHourSlots,
            hasFutureWindow: realtimeHourPosition < HOURLY_KWH_LAST_HOUR,
            usesRealtimeSensorData: hasServerHourlyKwhPeaks,
            isDataEmpty: hourlyKwhPeaks.length === 0,
            realtimeHourText: `${String(realtimeHour).padStart(2, '0')}:${String(
                realtimeMinute,
            ).padStart(2, '0')}`,
        },
        mqttTopic,
    };
}
