import React from 'react';

type KpiCardProps = {
    title: string;
    value: string;
    subtitle?: string;
    icon: React.ReactNode;
    variant?: 'blue' | 'purple' | 'orange' | 'emerald';
};

export default function KpiCard({
    title,
    value,
    subtitle,
    icon,
    variant = 'blue',
}: KpiCardProps) {
    const styles = {
        blue: {
            border: 'border-sky-200/80 dark:border-sky-500/35',
            glow: 'bg-sky-400/25 dark:bg-sky-500/18',
            bar: 'bg-sky-400/80 dark:bg-sky-400/55',
            icon: 'bg-sky-500 text-white shadow-[0_10px_18px_rgba(14,165,233,0.35)]',
            text: 'text-sky-700 dark:text-sky-300',
        },
        purple: {
            border: 'border-violet-200/80 dark:border-violet-500/35',
            glow: 'bg-violet-400/25 dark:bg-violet-500/18',
            bar: 'bg-violet-400/80 dark:bg-violet-400/55',
            icon: 'bg-violet-500 text-white shadow-[0_10px_18px_rgba(139,92,246,0.35)]',
            text: 'text-violet-700 dark:text-violet-300',
        },
        orange: {
            border: 'border-amber-200/80 dark:border-amber-500/35',
            glow: 'bg-amber-400/25 dark:bg-amber-500/18',
            bar: 'bg-amber-400/80 dark:bg-amber-400/55',
            icon: 'bg-amber-500 text-white shadow-[0_10px_18px_rgba(245,158,11,0.35)]',
            text: 'text-amber-700 dark:text-amber-300',
        },
        emerald: {
            border: 'border-emerald-200/80 dark:border-emerald-500/35',
            glow: 'bg-emerald-400/25 dark:bg-emerald-500/18',
            bar: 'bg-emerald-400/80 dark:bg-emerald-400/55',
            icon: 'bg-emerald-500 text-white shadow-[0_10px_18px_rgba(16,185,129,0.35)]',
            text: 'text-emerald-700 dark:text-emerald-300',
        },
    }[variant];

    return (
        <div className={`relative overflow-hidden rounded-2xl border bg-white/86 p-5 shadow-[0_12px_28px_rgba(15,23,42,0.08)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(15,23,42,0.12)] dark:bg-slate-900/74 dark:shadow-[0_14px_32px_rgba(0,0,0,0.34)] ${styles.border}`}>
            <span className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] ${styles.bar}`} />
            <span
                className={`pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full blur-2xl ${styles.glow}`}
            />

            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium text-slate-500">
                        {title}
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                        {value}
                    </p>
                    {subtitle && (
                        <p className={`mt-1 text-xs ${styles.text}`}>
                            {subtitle}
                        </p>
                    )}
                </div>

                <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/45 ${styles.icon}`}
                >
                    {icon}
                </div>
            </div>
        </div>
    );
}
