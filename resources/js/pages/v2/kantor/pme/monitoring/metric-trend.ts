import { useEffect, useReducer, useRef } from 'react';

import {
    extractMetricValue,
    type MqttPayloadData,
    type TrendPoint,
} from '@/hooks/use-mqtt-current';

export type MetricTrendConfig = {
    initialTrend: number[];
    min: number;
    max: number;
    points: number;
    valueKeys: string[];
    normalizeValue?: (value: number) => number;
    minAppendIntervalMs?: number;
};

type MetricTrendState = {
    trendData: TrendPoint[];
    currentValue: number;
    deltaValue: number;
    lastUpdatedAt: Date;
};

type MetricTrendAction = {
    type: 'append' | 'reset';
    nextValue?: number;
    updatedAt?: Date;
};

function createMetricTrendState(initialTrend: number[]): MetricTrendState {
    const start = Date.now() - (initialTrend.length - 1) * 1000;

    return {
        trendData: initialTrend.map((value, index) => ({
            x: start + index * 1000,
            y: value,
        })),
        currentValue: Number(initialTrend[initialTrend.length - 1].toFixed(2)),
        deltaValue: 0,
        lastUpdatedAt: new Date(),
    };
}

function createMetricTrendReducer(config: MetricTrendConfig) {
    return (
        state: MetricTrendState,
        action: MetricTrendAction,
    ): MetricTrendState => {
        if (action.type === 'reset') {
            return createMetricTrendState(config.initialTrend);
        }
        if (action.type !== 'append') return state;
        if (action.nextValue === undefined || action.updatedAt === undefined) {
            return state;
        }

        const previousValue =
            state.trendData[state.trendData.length - 1]?.y ??
            config.initialTrend[config.initialTrend.length - 1];
        const normalizedNextValue = Number(action.nextValue.toFixed(2));
        const normalizedDeltaValue = Number(
            (normalizedNextValue - previousValue).toFixed(2),
        );

        return {
            trendData: [
                ...state.trendData.slice(-(config.points - 1)),
                { x: action.updatedAt.getTime(), y: normalizedNextValue },
            ],
            currentValue: normalizedNextValue,
            deltaValue: normalizedDeltaValue,
            lastUpdatedAt: action.updatedAt,
        };
    };
}

export function useMetricTrend(
    payloadData: MqttPayloadData,
    sourceUpdatedAt: Date,
    config: MetricTrendConfig,
    resetKey?: string,
) {
    const {
        initialTrend,
        min,
        max,
        valueKeys,
        normalizeValue,
        minAppendIntervalMs = 0,
    } = config;
    const [state, dispatch] = useReducer(
        createMetricTrendReducer(config),
        initialTrend,
        createMetricTrendState,
    );
    const lastAppendAtRef = useRef<number>(0);

    useEffect(() => {
        if (!resetKey) return;
        dispatch({ type: 'reset' });
    }, [resetKey]);

    useEffect(() => {
        const nextValue = extractMetricValue(payloadData, min, max, valueKeys);
        if (nextValue === null) return;
        const normalizedNextValue = normalizeValue
            ? normalizeValue(nextValue)
            : nextValue;
        const sourceTimestamp = sourceUpdatedAt.getTime();
        if (
            minAppendIntervalMs > 0 &&
            sourceTimestamp - lastAppendAtRef.current < minAppendIntervalMs
        ) {
            return;
        }

        dispatch({
            type: 'append',
            nextValue: normalizedNextValue,
            updatedAt: sourceUpdatedAt,
        });
        lastAppendAtRef.current = sourceTimestamp;
    }, [
        max,
        min,
        minAppendIntervalMs,
        normalizeValue,
        payloadData,
        sourceUpdatedAt,
        valueKeys,
    ]);

    return state;
}
