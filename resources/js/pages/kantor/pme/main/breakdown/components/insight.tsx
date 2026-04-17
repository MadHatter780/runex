import { LIMIT, formatVolt } from './voltage-utils';

type BreakdownInsightProps = {
    healthLabel: 'Stable' | 'Warning';
    normal: number;
    under: number;
    over: number;
    min: number;
    max: number;
    metricLabel?: string;
    normalRangeText?: string;
    formatValue?: (value: number) => string;
};

export default function BreakdownInsight({
    healthLabel,
    normal,
    under,
    over,
    min,
    max,
    metricLabel = 'tegangan',
    normalRangeText = `Normal target: ${LIMIT.low}-${LIMIT.high}V`,
    formatValue = formatVolt,
}: BreakdownInsightProps) {
    return (
        <div className="rounded-2xl bg-gradient-to-br from-violet-500/10 via-white to-white p-5 shadow-sm ring-1 ring-violet-200 dark:from-violet-900/25 dark:via-slate-900/80 dark:to-slate-900/90 dark:ring-violet-500/35">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Insight Otomatis
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Analisis singkat berdasarkan data
                    </p>
                </div>

                <span className="rounded-full bg-white px-3 py-1 text-xs text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700/70">
                    Smart
                </span>
            </div>

            <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-800/70 dark:ring-slate-700/70">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Stabilitas</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {healthLabel === 'Stable'
                            ? `${metricLabel} stabil`
                            : `Ada anomali ${metricLabel}`}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Normal: {normal} | Under: {under} | Over: {over}
                    </p>
                </div>

                <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-800/70 dark:ring-slate-700/70">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Rentang Minggu Ini</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {formatValue(min)} - {formatValue(max)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{normalRangeText}</p>
                </div>

                <div className="rounded-xl bg-white/80 p-4 text-xs text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:ring-slate-700/70">
                    Rekomendasi:
                    <br />- Jika sering <b>UNDER</b>, cek beban puncak dan panel distribusi.
                    <br />- Jika <b>OVER</b>, cek stabilizer atau suplai utama.
                </div>
            </div>
        </div>
    );
}
