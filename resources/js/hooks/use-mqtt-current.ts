import mqtt from 'mqtt';
import { useEffect, useRef, useState } from 'react';

export type TrendPoint = {
    x: number;
    y: number;
};

export type MqttStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export type MqttPayloadData = number | Record<string, unknown> | null;

type UseMqttTopicDataOptions = {
    brokerUrl?: string;
    enabled?: boolean;
    topic?: string;
    username?: string;
    password?: string;
    logLabel?: string;
    minUpdateIntervalMs?: number;
};

type UseMqttTopicDataResult = {
    payloadData: MqttPayloadData;
    rawPayload: string | null;
    lastUpdatedAt: Date;
    mqttStatus: MqttStatus;
    mqttError: string | null;
    topic: string;
};

const DEFAULT_BROKER_URL =
    import.meta.env.VITE_MQTT_WS_URL ?? 'wss://broker.emqx.io:8084/mqtt';
const DEFAULT_TOPIC =
    import.meta.env.VITE_MQTT_TOPIC_CURRENT ?? 'fullmes/current';
const DEFAULT_USERNAME = import.meta.env.VITE_MQTT_USERNAME;
const DEFAULT_PASSWORD = import.meta.env.VITE_MQTT_PASSWORD;
const DEFAULT_MIN_UPDATE_INTERVAL_MS = Number(
    import.meta.env.VITE_MQTT_MIN_UPDATE_INTERVAL_MS ?? 1500,
);
const SHOULD_LOG_MQTT_MESSAGES = import.meta.env.VITE_MQTT_DEBUG_LOG === 'true';

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(value, max));
}

function pickValueByKeys(
    source: Record<string, unknown> | undefined,
    keys: string[],
) {
    if (!source) return undefined;

    for (const key of keys) {
        if (source[key] !== undefined) {
            return source[key];
        }
    }

    return undefined;
}

function parseMqttPayload(payloadText: string): MqttPayloadData {
    const trimmed = payloadText.trim();
    if (!trimmed) return null;

    const directNumber = Number(trimmed);
    if (!Number.isNaN(directNumber)) {
        return directNumber;
    }

    try {
        const parsed = JSON.parse(trimmed) as number | Record<string, unknown>;
        return typeof parsed === 'number' || typeof parsed === 'object'
            ? parsed
            : null;
    } catch {
        return null;
    }
}

export function extractMetricValue(
    payloadData: MqttPayloadData,
    min: number,
    max: number,
    valueKeys: string[],
) {
    if (payloadData === null) return null;

    if (typeof payloadData === 'number') {
        return clamp(payloadData, min, max);
    }

    const nestedData =
        typeof payloadData.data === 'object' && payloadData.data !== null
            ? (payloadData.data as Record<string, unknown>)
            : undefined;
    const candidate =
        pickValueByKeys(payloadData, valueKeys) ??
        pickValueByKeys(nestedData, valueKeys);

    if (typeof candidate !== 'string' && typeof candidate !== 'number') {
        return null;
    }

    const numericValue = Number(candidate);
    return Number.isNaN(numericValue) ? null : clamp(numericValue, min, max);
}

export function useMqttTopicData(
    options: UseMqttTopicDataOptions = {},
): UseMqttTopicDataResult {
    const brokerUrl = options.brokerUrl ?? DEFAULT_BROKER_URL;
    const enabled = options.enabled ?? true;
    const topic = options.topic ?? DEFAULT_TOPIC;
    const username = options.username ?? DEFAULT_USERNAME;
    const password = options.password ?? DEFAULT_PASSWORD;
    const logLabel = options.logLabel ?? 'MQTT topic';
    const minUpdateIntervalMs =
        options.minUpdateIntervalMs ?? DEFAULT_MIN_UPDATE_INTERVAL_MS;

    const [payloadData, setPayloadData] = useState<MqttPayloadData>(null);
    const [rawPayload, setRawPayload] = useState<string | null>(null);
    const [lastUpdatedAt, setLastUpdatedAt] = useState<Date>(new Date());
    const [mqttStatus, setMqttStatus] = useState<MqttStatus>('connecting');
    const [mqttError, setMqttError] = useState<string | null>(null);
    const lastStateSyncAtRef = useRef<number>(0);
    const lastRawMessageRef = useRef<string | null>(null);

    useEffect(() => {
        if (!enabled) {
            setMqttStatus('disconnected');
            setMqttError(null);
            setRawPayload(null);
            setPayloadData(null);

            return;
        }

        const client = mqtt.connect(brokerUrl, {
            clientId: `fullmes-${Math.random().toString(16).slice(2, 10)}`,
            username,
            password,
            clean: true,
            reconnectPeriod: 3000,
            connectTimeout: 10000,
        });

        client.on('connect', () => {
            setMqttStatus('connected');
            setMqttError(null);

            client.subscribe(topic, (error) => {
                if (error) {
                    setMqttStatus('error');
                    setMqttError(error.message);
                }
            });
        });

        client.on('reconnect', () => {
            setMqttStatus('connecting');
        });

        client.on('close', () => {
            setMqttStatus('disconnected');
        });

        client.on('error', (error) => {
            setMqttStatus('error');
            setMqttError(error.message);
        });

        client.on('message', (messageTopic, payload) => {
            const rawMessage = payload.toString();
            const parsedPayload = parseMqttPayload(rawMessage);

            if (SHOULD_LOG_MQTT_MESSAGES) {
                console.log(`[${logLabel}]`, {
                    topic: messageTopic,
                    rawPayload: rawMessage,
                    parsedPayload,
                });
            }

            if (parsedPayload === null) return;
            if (rawMessage === lastRawMessageRef.current) {
                return;
            }
            const now = Date.now();
            if (now - lastStateSyncAtRef.current < minUpdateIntervalMs) {
                return;
            }

            setRawPayload(rawMessage);
            setPayloadData(parsedPayload);
            setLastUpdatedAt(new Date(now));
            lastStateSyncAtRef.current = now;
            lastRawMessageRef.current = rawMessage;
        });

        return () => {
            client.end(true);
        };
    }, [
        brokerUrl,
        enabled,
        logLabel,
        minUpdateIntervalMs,
        password,
        topic,
        username,
    ]);

    return {
        payloadData,
        rawPayload,
        lastUpdatedAt,
        mqttStatus,
        mqttError,
        topic,
    };
}
