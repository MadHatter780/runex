export type VoltageDaily = {
    date: string;
    day: string;
    voltage: number;
    time: string;
};

export type RangeOption = '7d' | '14d' | '30d';
export type MeterOption = 'main' | 'panel-a' | 'panel-b';
export type StatusFilter = 'all' | 'normal' | 'under' | 'over';

export type StatusBadge = {
    label: 'UNDER' | 'OVER' | 'NORMAL';
    badge: string;
};
