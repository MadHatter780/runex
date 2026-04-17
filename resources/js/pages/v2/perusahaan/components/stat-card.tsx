import { type ReactNode } from 'react';

type StatCardProps = {
    title: string;
    value: string;
    subtitle: string;
    detail: string;
    meta: string;
    tone: 'sky' | 'emerald' | 'amber';
    icon: ReactNode;
};

export function StatCard({
    title,
    value,
    subtitle,
    detail,
    meta,
    tone,
    icon,
}: StatCardProps) {
    const toneStyles = {
        sky: {
            icon: 'border-sky-200/80 bg-sky-100 text-sky-700 dark:border-sky-400/15 dark:bg-sky-500/10 dark:text-sky-200',
            badge: 'border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-400/15 dark:bg-sky-500/10 dark:text-sky-200',
            line: 'from-sky-400/80 via-sky-200/70 to-transparent dark:from-sky-400/50 dark:via-sky-400/10 dark:to-transparent',
            panel: 'border-sky-100 bg-sky-50/70 dark:border-sky-400/10 dark:bg-sky-500/5',
        },
        emerald: {
            icon: 'border-emerald-200/80 bg-emerald-100 text-emerald-700 dark:border-emerald-400/15 dark:bg-emerald-500/10 dark:text-emerald-200',
            badge: 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-400/15 dark:bg-emerald-500/10 dark:text-emerald-200',
            line: 'from-emerald-400/80 via-emerald-200/70 to-transparent dark:from-emerald-400/50 dark:via-emerald-400/10 dark:to-transparent',
            panel: 'border-emerald-100 bg-emerald-50/70 dark:border-emerald-400/10 dark:bg-emerald-500/5',
        },
        amber: {
            icon: 'border-amber-200/80 bg-amber-100 text-amber-700 dark:border-amber-400/15 dark:bg-amber-500/10 dark:text-amber-200',
            badge: 'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-400/15 dark:bg-amber-500/10 dark:text-amber-200',
            line: 'from-amber-400/80 via-amber-200/70 to-transparent dark:from-amber-400/50 dark:via-amber-400/10 dark:to-transparent',
            panel: 'border-amber-100 bg-amber-50/70 dark:border-amber-400/10 dark:bg-amber-500/5',
        },
    }[tone];

    return (
        <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.22)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-30px_rgba(15,23,42,0.3)] dark:border-slate-800 dark:bg-slate-900">
            <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${toneStyles.line}`}
            />

            <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-sm ${toneStyles.icon}`}
                    >
                        {icon}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-[0.2em] text-slate-400 uppercase dark:text-slate-500">
                            Statistik
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {title}
                        </p>
                    </div>
                </div>
                <span
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase ${toneStyles.badge}`}
                >
                    {meta}
                </span>
            </div>

            <div className="mt-6">
                <div className="flex items-end justify-end gap-4">
                    <div>
                        <p className="text-center text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            {value}
                        </p>
                        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                            {subtitle}
                        </p>
                    </div>
                </div>

                <div
                    className={`mt-5 rounded-2xl border px-4 py-3.5 ${toneStyles.panel}`}
                >
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {detail}
                    </p>
                </div>
            </div>
        </div>
    );
}
