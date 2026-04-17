import type { StatusBadge } from './types';

export const LIMIT = {
    low: 210,
    high: 240,
};

export const formatVolt = (v: number) => `${v.toFixed(0)} V`;

export const getVoltageStatus = (v: number): StatusBadge => {
    if (v < LIMIT.low)
        return {
            label: 'UNDER',
            badge: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/40',
        };

    if (v > LIMIT.high)
        return {
            label: 'OVER',
            badge: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/20 dark:text-rose-200 dark:ring-rose-400/40',
        };

    return {
        label: 'NORMAL',
        badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:ring-emerald-400/40',
    };
};
