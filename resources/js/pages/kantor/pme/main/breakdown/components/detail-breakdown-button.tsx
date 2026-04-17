import { Link } from '@inertiajs/react';
import { Zap } from 'lucide-react';
interface BreakdownDetailButton {
    link?: string;
    title?: string;
    subtitle?: string;
}

export default function BreakdownButtonDetail({
    link,
    title = 'See Detail',
    subtitle = 'Tap button to view breakdown',
}: BreakdownDetailButton) {
    return (
        <div className="w-full rounded-2xl border bg-white p-4 shadow-sm sm:p-5 dark:border-slate-700/70 dark:bg-slate-900/80">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-50 ring-1 ring-yellow-200 dark:bg-yellow-500/20 dark:ring-yellow-400/35">
                        <Zap className="h-5 w-5 text-yellow-600 dark:text-yellow-200" />
                    </div>

                    <div className="leading-tight">
                        <div className="text-sm font-semibold text-slate-800 sm:text-base dark:text-slate-100">
                            {title}
                        </div>
                        <div className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            {subtitle}
                        </div>
                    </div>
                </div>
                <Link
                    href={link}
                    className="flex h-9 items-center justify-center rounded-xl bg-yellow-500 px-4 text-sm font-semibold text-white hover:bg-yellow-600 sm:h-10 sm:px-5 dark:bg-yellow-500 dark:hover:bg-yellow-400"
                >
                    Detail
                </Link>
            </div>
        </div>
    );
}
