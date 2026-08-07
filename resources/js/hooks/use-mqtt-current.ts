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

const DEFAULT_BROKER_URL = 'ws://192.168.1.52:9001/mqtt';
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
            console.info(`[${logLabel}] MQTT WS disabled`, { topic });
            const resetStateTimerId = window.setTimeout(() => {
                setMqttStatus('disconnected');
                setMqttError(null);
                setRawPayload(null);
                setPayloadData(null);
            }, 0);

            return () => window.clearTimeout(resetStateTimerId);
        }

        const clientId = `fullmes-${Math.random().toString(16).slice(2, 10)}`;

        console.info(`[${logLabel}] MQTT WS connecting`, {
            brokerUrl,
            clientId,
            topic,
        });

        const client = mqtt.connect(brokerUrl, {
            clientId,
            username,
            password,
            clean: true,
            reconnectPeriod: 3000,
            connectTimeout: 10000,
        });

        client.on('connect', () => {
            console.info(`[${logLabel}] MQTT WS connected`, {
                brokerUrl,
                clientId,
                topic,
            });
            setMqttStatus('connected');
            setMqttError(null);

            client.subscribe(topic, (error, granted) => {
                if (error) {
                    console.error(`[${logLabel}] MQTT subscribe failed`, {
                        error: error.message,
                        topic,
                    });
                    setMqttStatus('error');
                    setMqttError(error.message);
                    return;
                }

                console.info(`[${logLabel}] MQTT subscribed`, {
                    granted,
                    topic,
                });
            });
        });

        client.on('reconnect', () => {
            console.warn(`[${logLabel}] MQTT WS reconnecting`, {
                brokerUrl,
                topic,
            });
            setMqttStatus('connecting');
        });

        client.on('offline', () => {
            console.warn(`[${logLabel}] MQTT WS offline`, {
                brokerUrl,
                topic,
            });
        });

        client.on('close', () => {
            console.warn(`[${logLabel}] MQTT WS closed`, {
                brokerUrl,
                topic,
            });
            setMqttStatus('disconnected');
        });

        client.on('error', (error) => {
            console.error(`[${logLabel}] MQTT WS error`, {
                brokerUrl,
                error: error.message,
                topic,
            });
            setMqttStatus('error');
            setMqttError(error.message);
        });

        client.on('message', (messageTopic, payload) => {
            const rawMessage = payload.toString();
            const parsedPayload = parseMqttPayload(rawMessage);

            console.log(`[${logLabel}] MQTT message received`, {
                messageTopic,
                parsedPayload,
                rawPayload: rawMessage,
                subscribedTopic: topic,
            });

            if (SHOULD_LOG_MQTT_MESSAGES) {
                console.debug(`[${logLabel}] MQTT message detail`, {
                    topic: messageTopic,
                    rawPayload: rawMessage,
                    parsedPayload,
                });
            }

            if (parsedPayload === null) {
                console.warn(`[${logLabel}] MQTT payload ignored`, {
                    reason: 'Payload bukan angka atau JSON yang valid',
                    rawPayload: rawMessage,
                });
                return;
            }
            if (rawMessage === lastRawMessageRef.current) {
                console.debug(`[${logLabel}] MQTT payload ignored`, {
                    reason: 'Payload sama dengan pesan sebelumnya',
                });
                return;
            }
            const now = Date.now();
            if (now - lastStateSyncAtRef.current < minUpdateIntervalMs) {
                console.debug(`[${logLabel}] MQTT payload throttled`, {
                    minUpdateIntervalMs,
                });
                return;
            }

            setRawPayload(rawMessage);
            setPayloadData(parsedPayload);
            setLastUpdatedAt(new Date(now));
            lastStateSyncAtRef.current = now;
            lastRawMessageRef.current = rawMessage;
        });

        return () => {
            console.info(`[${logLabel}] MQTT WS disconnecting`, {
                brokerUrl,
                topic,
            });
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
