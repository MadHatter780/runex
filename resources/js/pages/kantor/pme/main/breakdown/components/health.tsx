import { LIMIT } from './voltage-utils';

type BreakdownHealthCardsProps = {
    normal: number;
    under: number;
    over: number;
    normalTitle?: string;
    underTitle?: string;
    overTitle?: string;
    normalRangeText?: string;
    underHint?: string;
    overHint?: string;
};

export default function BreakdownHealthCards({
    normal,
    under,
    over,
    normalTitle = 'Normal Days',
    underTitle = 'Under Range',
    overTitle = 'Over Range',
    normalRangeText = `Range: ${LIMIT.low}-${LIMIT.high}V`,
    underHint = 'Perlu cek kondisi beban',
    overHint = 'Perlu cek kondisi suplai',
}: BreakdownHealthCardsProps) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-emerald-50 p-4 shadow-sm ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:ring-emerald-400/35">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-200">{normalTitle}</p>
                <p className="mt-1 text-lg font-semibold text-emerald-900 dark:text-emerald-100">{normal} hari</p>
                <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-200/80">{normalRangeText}</p>
            </div>

            <div className="rounded-2xl bg-amber-50 p-4 shadow-sm ring-1 ring-amber-200 dark:bg-amber-500/15 dark:ring-amber-400/35">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-200">{underTitle}</p>
                <p className="mt-1 text-lg font-semibold text-amber-900 dark:text-amber-100">{under} hari</p>
                <p className="mt-1 text-xs text-amber-700/80 dark:text-amber-200/80">{underHint}</p>
            </div>

            <div className="rounded-2xl bg-rose-50 p-4 shadow-sm ring-1 ring-rose-200 dark:bg-rose-500/15 dark:ring-rose-400/35">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-200">{overTitle}</p>
                <p className="mt-1 text-lg font-semibold text-rose-900 dark:text-rose-100">{over} hari</p>
                <p className="mt-1 text-xs text-rose-700/80 dark:text-rose-200/80">{overHint}</p>
            </div>
        </div>
    );
}
