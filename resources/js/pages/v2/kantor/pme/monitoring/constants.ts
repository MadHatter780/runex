import type { MetricTrendConfig } from './metric-trend';

export const JAKARTA_TIME_FORMATTER = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
});
export const JAKARTA_HOUR_MINUTE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
});
export const JAKARTA_TIME_PARTS_FORMATTER = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
});
export const TIMELAPSE_MARKER_HOURS = [0, 3, 6, 9, 12, 15, 18, 21, 24] as const;
export const TIMELAPSE_COMPACT_MARKER_HOURS = [0, 6, 12, 18, 24] as const;
export const MINUTES_PER_DAY = 24 * 60;
export const SECONDS_PER_DAY = 24 * 60 * 60;
export const SECONDS_PER_HOUR = 60 * 60;
export const DEFAULT_KWH_TARIFF_IDR = 1444.7;
export const DEFAULT_PPJ_RATE = 0.03;
export const DEFAULT_ADMIN_RATE = 0.015;
export const METRIC_TREND_POINTS = 12;
export const METRIC_TREND_MIN_APPEND_INTERVAL_MS = 1800;
export const HOURLY_KWH_LAST_HOUR = 23 + 59 / 60;
export const HOURLY_KWH_ALERT_THRESHOLD = 5;
export const HOURLY_KWH_AXIS_TICKS = [
    0,
    3,
    6,
    9,
    12,
    15,
    18,
    21,
    HOURLY_KWH_LAST_HOUR,
];

export const MQTT_TOPIC_CONFIG = {
    brokerUrl: 'wss://broker.emqx.io:8084/mqtt',
    logLabel: 'MQTT kantor kwh',
};
export const DEFAULT_MQTT_TOPIC = 'esp32/data/kantor_kwh';

const DEFAULT_TREND = [18, 18.5, 19, 19.3, 19.8, 20, 20.5, 21, 21.5, 22];
const DEFAULT_POWER_TREND = [0, 0, 0, 0, 0, 0, 0, 0];

export const CURRENT_METRIC_CONFIG = {
    initialTrend: DEFAULT_TREND,
    min: 0,
    max: 60,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: ['currentA', 'current_a', 'current', 'value', 'amp'],
} satisfies MetricTrendConfig;

export const VOLTAGE_METRIC_CONFIG = {
    initialTrend: DEFAULT_TREND,
    min: 180,
    max: 260,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: ['voltageA', 'voltage_a', 'voltage', 'value'],
} satisfies MetricTrendConfig;

export const KWH_METRIC_CONFIG = {
    initialTrend: DEFAULT_TREND,
    min: 0,
    max: 100000,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: ['kwh_total', 'kwhTotal', 'kwh', 'energy', 'value'],
} satisfies MetricTrendConfig;

export const FREQUENCY_METRIC_CONFIG = {
    initialTrend: [49.82, 49.88, 49.91, 49.95, 50.0, 50.03, 49.99, 50.01],
    min: 45,
    max: 55,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: ['frequency', 'freq', 'hz', 'frequencyHz'],
} satisfies MetricTrendConfig;

export const APPARENT_POWER_METRIC_CONFIG = {
    initialTrend: DEFAULT_POWER_TREND,
    min: 0,
    max: 100000,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: [
        'apparentPowerA',
        'apparent_power_a',
        'apparentPower',
        'apparent',
    ],
} satisfies MetricTrendConfig;

export const ACTIVE_POWER_METRIC_CONFIG = {
    initialTrend: DEFAULT_POWER_TREND,
    min: -100000,
    max: 100000,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: ['powerA', 'power_a', 'powerA', 'power'],
    normalizeValue: (value: number) => Math.abs(value),
} satisfies MetricTrendConfig;

export const REACTIVE_POWER_METRIC_CONFIG = {
    initialTrend: DEFAULT_POWER_TREND,
    min: -100000,
    max: 100000,
    points: METRIC_TREND_POINTS,
    minAppendIntervalMs: METRIC_TREND_MIN_APPEND_INTERVAL_MS,
    valueKeys: [
        'reactivePowerA',
        'reactive_power_a',
        'reactivePower',
        'reactive',
    ],
} satisfies MetricTrendConfig;

const SEQUENTIAL_REVEAL_DURATION_MS = 380;
const SEQUENTIAL_REVEAL_GAP_MS = 50;
export const REVEAL_DELAYS_MS = {
    timeLapse: 0,
    powerKwh: SEQUENTIAL_REVEAL_DURATION_MS + SEQUENTIAL_REVEAL_GAP_MS,
    current: (SEQUENTIAL_REVEAL_DURATION_MS + SEQUENTIAL_REVEAL_GAP_MS) * 2,
    voltage: (SEQUENTIAL_REVEAL_DURATION_MS + SEQUENTIAL_REVEAL_GAP_MS) * 3,
    frequency: (SEQUENTIAL_REVEAL_DURATION_MS + SEQUENTIAL_REVEAL_GAP_MS) * 4,
} as const;
