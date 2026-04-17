import React from 'react';

export type Variant =
    | 'slate'
    | 'purple'
    | 'blue'
    | 'emerald'
    | 'orange'
    | 'rose';

export type KpiItem = {
    title: string;
    value: string;
    subtitle?: string;
    icon?: React.ReactNode;
    variant?: Variant;
};

const variantStyle: Record<
    Variant,
    {
        ring: string;
        accentText: string;
        iconSolidBg: string;
        cardTint: string;
    }
> = {
    slate: {
        ring: 'ring-slate-200 dark:ring-slate-700/70',
        accentText: 'text-slate-600 dark:text-slate-300',
        iconSolidBg: 'bg-slate-600',
        cardTint: 'bg-white dark:bg-slate-900/80',
    },
    purple: {
        ring: 'ring-violet-200 dark:ring-violet-500/40',
        accentText: 'text-violet-700 dark:text-violet-300',
        iconSolidBg: 'bg-violet-600',
        cardTint:
            'bg-gradient-to-br from-violet-50/60 to-white dark:from-violet-900/30 dark:to-slate-900/70',
    },
    blue: {
        ring: 'ring-sky-200 dark:ring-sky-500/40',
        accentText: 'text-sky-700 dark:text-sky-300',
        iconSolidBg: 'bg-sky-600',
        cardTint:
            'bg-gradient-to-br from-sky-50/60 to-white dark:from-sky-900/30 dark:to-slate-900/70',
    },
    emerald: {
        ring: 'ring-emerald-200 dark:ring-emerald-500/40',
        accentText: 'text-emerald-700 dark:text-emerald-300',
        iconSolidBg: 'bg-emerald-600',
        cardTint:
            'bg-gradient-to-br from-emerald-50/60 to-white dark:from-emerald-900/25 dark:to-slate-900/70',
    },
    orange: {
        ring: 'ring-amber-200 dark:ring-amber-500/40',
        accentText: 'text-amber-700 dark:text-amber-300',
        iconSolidBg: 'bg-amber-500',
        cardTint:
            'bg-gradient-to-br from-amber-50/60 to-white dark:from-amber-900/25 dark:to-slate-900/70',
    },
    rose: {
        ring: 'ring-rose-200 dark:ring-rose-500/40',
        accentText: 'text-rose-700 dark:text-rose-300',
        iconSolidBg: 'bg-rose-600',
        cardTint:
            'bg-gradient-to-br from-rose-50/60 to-white dark:from-rose-900/25 dark:to-slate-900/70',
    },
};

function KpiCard({ item }: { item: KpiItem }) {
    const v = item.variant ?? 'slate';
    const vs = variantStyle[v];

    return (
        <div
            className={`rounded-2xl p-4 shadow-sm ring-1 transition hover:shadow-md ${vs.ring} ${vs.cardTint}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {item.title}
                    </p>

                    <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {item.value}
                    </p>

                    {item.subtitle && (
                        <p
                            className={`mt-1 text-xs font-medium ${vs.accentText}`}
                        >
                            {item.subtitle}
                        </p>
                    )}
                </div>

                {item.icon && (
                    <div
                        className={`rounded-xl p-3 text-white shadow-sm ${vs.iconSolidBg}`}
                    >
                        {item.icon}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function BreakdownKpiCards({ items }: { items: KpiItem[] }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((it, idx) => (
                <KpiCard key={idx} item={it} />
            ))}
        </div>
    );
}
