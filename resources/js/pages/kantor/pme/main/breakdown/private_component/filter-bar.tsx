import { DashboardOutlined } from '@ant-design/icons';

export type RangeOption = '7d' | '14d' | '30d';
export type MeterOption = 'main' | 'panel-a' | 'panel-b';
export type StatusFilter = 'all' | 'normal' | 'under' | 'over';

type FilterBarProps = {
    title?: string;
    subtitle?: string;

    range: RangeOption;
    setRange: (v: RangeOption) => void;

    meter: MeterOption;
    setMeter: (v: MeterOption) => void;

    status: StatusFilter;
    setStatus: (v: StatusFilter) => void;

    healthLabel?: string;
    statusAllLabel?: string;
    statusNormalLabel?: string;
    statusUnderLabel?: string;
    statusOverLabel?: string;
};

export default function FilterBar({
    title = 'Voltage Breakdown',
    subtitle = 'Monitoring data - Analisis stabilitas - Filter data',

    range,
    setRange,

    meter,
    setMeter,

    status,
    setStatus,

    healthLabel = 'Stable',
    statusAllLabel = 'All Status',
    statusNormalLabel = 'Normal',
    statusUnderLabel = 'Under Range',
    statusOverLabel = 'Over Range',
}: FilterBarProps) {
    return (
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900/80 dark:ring-slate-700/70">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-white shadow-sm">
                        <DashboardOutlined />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={range}
                        onChange={(e) => setRange(e.target.value as RangeOption)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="7d">7 Hari</option>
                        <option value="14d">14 Hari</option>
                        <option value="30d">30 Hari</option>
                    </select>

                    <select
                        value={meter}
                        onChange={(e) => setMeter(e.target.value as MeterOption)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="main">Meter Utama</option>
                        <option value="panel-a">Panel A</option>
                        <option value="panel-b">Panel B</option>
                    </select>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as StatusFilter)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="all">{statusAllLabel}</option>
                        <option value="normal">{statusNormalLabel}</option>
                        <option value="under">{statusUnderLabel}</option>
                        <option value="over">{statusOverLabel}</option>
                    </select>

                    <div
                        className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 ${
                            healthLabel === 'Stable'
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:ring-emerald-400/40'
                                : 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/40'
                        }`}
                    >
                        {healthLabel}
                    </div>
                </div>
            </div>
        </div>
    );
}
