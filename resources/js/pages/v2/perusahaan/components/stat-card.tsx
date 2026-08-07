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
            code: 'OPS-01',
            frame: 'bg-sky-300 dark:bg-sky-500/50',
            surface:
                'bg-[linear-gradient(145deg,#f7fbff_0%,#ffffff_68%)] dark:bg-[linear-gradient(145deg,#0b1722_0%,#0b111a_72%)]',
            accent: 'bg-sky-500 dark:bg-sky-400',
            icon: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-200',
            text: 'text-sky-700 dark:text-sky-200',
            muted: 'text-sky-700/65 dark:text-sky-300/65',
            line: 'border-sky-200/80 dark:border-sky-400/20',
        },
        emerald: {
            code: 'OPS-02',
            frame: 'bg-emerald-300 dark:bg-emerald-500/50',
            surface:
                'bg-[linear-gradient(145deg,#f5fdf9_0%,#ffffff_68%)] dark:bg-[linear-gradient(145deg,#0a1a17_0%,#0b111a_72%)]',
            accent: 'bg-emerald-500 dark:bg-emerald-400',
            icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-200',
            text: 'text-emerald-700 dark:text-emerald-200',
            muted: 'text-emerald-700/65 dark:text-emerald-300/65',
            line: 'border-emerald-200/80 dark:border-emerald-400/20',
        },
        amber: {
            code: 'OPS-03',
            frame: 'bg-amber-300 dark:bg-amber-500/50',
            surface:
                'bg-[linear-gradient(145deg,#fffaf0_0%,#ffffff_68%)] dark:bg-[linear-gradient(145deg,#1b160b_0%,#0b111a_72%)]',
            accent: 'bg-amber-500 dark:bg-amber-400',
            icon: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-200',
            text: 'text-amber-700 dark:text-amber-200',
            muted: 'text-amber-700/65 dark:text-amber-300/65',
            line: 'border-amber-200/80 dark:border-amber-400/20',
        },
    }[tone];

    return (
        <article
            className={`group relative p-px drop-shadow-[0_16px_24px_rgba(15,23,42,0.1)] transition duration-300 [clip-path:polygon(0_0,calc(100%_-_28px)_0,100%_28px,100%_100%,0_100%)] hover:-translate-y-1 hover:drop-shadow-[0_22px_30px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_18px_26px_rgba(0,0,0,0.48)] ${toneStyles.frame}`}
        >
            <div
                className={`relative min-h-64 overflow-hidden p-5 [clip-path:polygon(0_0,calc(100%_-_28px)_0,100%_28px,100%_100%,0_100%)] ${toneStyles.surface}`}
            >
                <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(15,23,42,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.9)_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.035] dark:[background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] dark:opacity-[0.055]" />
                <div
                    className={`absolute top-0 bottom-0 left-0 w-1 ${toneStyles.accent}`}
                />
                <div className="absolute top-0 right-0 h-7 w-7 border-b border-l border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5" />

                <div className="relative flex h-full min-h-54 flex-col">
                    <div className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] uppercase">
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                            <span
                                className={`h-1.5 w-1.5 animate-pulse rounded-full ${toneStyles.accent}`}
                            />
                            RUNEX / {toneStyles.code}
                        </div>
                        <span
                            className={`px-4 py-1.5 font-semibold [clip-path:polygon(8px_0,100%_0,calc(100%_-_8px)_100%,0_100%)] ${toneStyles.icon}`}
                        >
                            {meta}
                        </span>
                    </div>

                    <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-5">
                        <div className="min-w-0">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center [clip-path:polygon(25%_0,75%_0,100%_25%,100%_75%,75%_100%,25%_100%,0_75%,0_25%)] ${toneStyles.icon}`}
                                >
                                    {icon}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-mono text-[9px] tracking-[0.2em] text-slate-400 uppercase dark:text-slate-500">
                                        Live metric
                                    </p>
                                    <h3 className="mt-1 truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                                        {title}
                                    </h3>
                                </div>
                            </div>
                            <p className={`mt-4 text-sm ${toneStyles.muted}`}>
                                {subtitle}
                            </p>
                        </div>

                        <div className="flex items-end gap-3">
                            <div
                                className="mb-2 flex h-9 items-end gap-1"
                                aria-hidden
                            >
                                <span
                                    className={`h-2 w-1 opacity-35 ${toneStyles.accent}`}
                                />
                                <span
                                    className={`h-4 w-1 opacity-55 ${toneStyles.accent}`}
                                />
                                <span
                                    className={`h-6 w-1 opacity-75 ${toneStyles.accent}`}
                                />
                                <span
                                    className={`h-9 w-1 ${toneStyles.accent}`}
                                />
                            </div>
                            <p
                                className={`font-mono text-5xl leading-none font-black tracking-[-0.08em] tabular-nums sm:text-6xl ${toneStyles.text}`}
                            >
                                {value.padStart(2, '0')}
                            </p>
                        </div>
                    </div>

                    <div
                        className={`mt-auto flex items-start gap-3 border-t pt-4 ${toneStyles.line}`}
                    >
                        <span className="font-mono text-[9px] font-semibold tracking-[0.18em] text-slate-400 uppercase dark:text-slate-500">
                            Note
                        </span>
                        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                            {detail}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
}
