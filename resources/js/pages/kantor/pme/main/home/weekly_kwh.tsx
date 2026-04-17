type WeeklySummaryKwhProps = {
    stats: {
        total: number;
        avg: number;
        max: number;
        min: number;
    };
    formatKwh: (v: number) => string;
    subtitle?: string;
};

export default function WeeklySummaryKwh({
    stats,
    formatKwh,
    subtitle = 'Statistik konsumsi selama 7 hari terakhir',
}: WeeklySummaryKwhProps) {
    return (
        <div className="rounded-2xl border border-slate-200/70 bg-white/86 p-5 backdrop-blur-md shadow-[0_12px_28px_rgba(15,23,42,0.08)] dark:border-slate-700/70 dark:bg-slate-900/74 dark:shadow-[0_14px_32px_rgba(0,0,0,0.34)]">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Ringkasan Mingguan
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {subtitle}
                    </p>
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">
                    Updated
                </span>
            </div>

            <div className="mt-5 space-y-3">
                <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Total kWh
                        </p>
                        <span className="rounded-full bg-white px-2 py-1 text-[11px] text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                            7 hari
                        </span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                        {formatKwh(stats.total)}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Rata-rata / hari
                        </p>
                        <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {formatKwh(Math.round(stats.avg))}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Peak (Max)
                        </p>
                        <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {formatKwh(stats.max)}
                        </p>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Terendah (Min)
                        </p>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                            Stabil
                        </span>
                    </div>
                    <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {formatKwh(stats.min)}
                    </p>
                </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200/70 bg-white/65 p-4 dark:border-slate-700/70 dark:bg-slate-800/60">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                    Tips: Cek beban tinggi saat nilai <b>Peak</b> untuk efisiensi energi.
                </p>
            </div>
        </div>
    );
}
