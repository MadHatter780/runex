import { useMemo } from 'react';
import {
    Area,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export type KwhDaily = {
    date: string;
    day: string;
    kwh: number;
    voltage?: number;
    current?: number;
};

type ChartKwhProps = {
    data: KwhDaily[];
    title?: string;
    subtitle?: string;
};

const formatKwh = (v: number) =>
    `${new Intl.NumberFormat('id-ID').format(v)} kWh`;

const formatDateShort = (isoDate: string) => {
    const d = new Date(isoDate);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
};

const CustomTooltip = ({
    active,
    payload,
}: {
    active?: boolean;
    payload?: Array<{ payload: KwhDaily }>;
}) => {
    if (!active || !payload || payload.length === 0) return null;

    const item = payload[0]?.payload as KwhDaily;

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-md dark:border-slate-700 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.day} - {formatDateShort(item.date)}
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatKwh(item.kwh)}
            </div>
        </div>
    );
};

export default function ChartKwh({
    data,
    title = 'Pemakaian kWh (7 Hari)',
    subtitle = 'Trend konsumsi listrik per hari',
}: ChartKwhProps) {
    const panelClass =
        'rounded-2xl border border-slate-200/70 bg-white/86 p-5 backdrop-blur-md shadow-[0_12px_28px_rgba(15,23,42,0.08)] dark:border-slate-700/70 dark:bg-slate-900/74 dark:shadow-[0_14px_32px_rgba(0,0,0,0.34)]';

    const stats = useMemo(() => {
        if (!data || data.length === 0) {
            return { total: 0, avg: 0, max: 0, min: 0 };
        }

        const total = data.reduce((acc, x) => acc + x.kwh, 0);
        const avg = total / data.length;
        const max = Math.max(...data.map((x) => x.kwh));
        const min = Math.min(...data.map((x) => x.kwh));

        return { total, avg, max, min };
    }, [data]);

    if (!data || data.length === 0) {
        return (
            <div className={`${panelClass} lg:col-span-2`}>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {title}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    {subtitle}
                </p>

                <div className="mt-4 rounded-xl border border-slate-200/70 bg-white/75 p-6 text-center text-sm text-slate-500 dark:border-slate-700/70 dark:bg-slate-800/65 dark:text-slate-300">
                    Data kWh belum tersedia
                </div>
            </div>
        );
    }

    return (
        <div className="lg:col-span-2">
            <div className={panelClass}>
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {title}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {subtitle}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/70 bg-white/75 px-3 py-2 text-right dark:border-slate-700/70 dark:bg-slate-800/65">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                            Rata-rata
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {formatKwh(Math.round(stats.avg))}
                        </div>
                    </div>
                </div>

                <div className="mt-4 h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={data}
                            margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="kwhGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="currentColor"
                                        stopOpacity={0.18}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="currentColor"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="day"
                                tickMargin={8}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                tickMargin={8}
                                axisLine={false}
                                tickLine={false}
                                width={48}
                                tickFormatter={(v) =>
                                    new Intl.NumberFormat('id-ID').format(v)
                                }
                            />

                            <Tooltip content={<CustomTooltip />} />

                            <Area
                                type="monotone"
                                dataKey="kwh"
                                stroke="none"
                                fill="url(#kwhGradient)"
                                className="text-sky-500"
                            />

                            <Line
                                type="monotone"
                                dataKey="kwh"
                                strokeWidth={3}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                                className="text-sky-500"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-300">
                    <span className="rounded-full border border-slate-200/70 bg-white/75 px-3 py-1 dark:border-slate-700/70 dark:bg-slate-800/65">
                        Total: {formatKwh(stats.total)}
                    </span>
                    <span className="rounded-full border border-slate-200/70 bg-white/75 px-3 py-1 dark:border-slate-700/70 dark:bg-slate-800/65">
                        Max: {formatKwh(stats.max)}
                    </span>
                    <span className="rounded-full border border-slate-200/70 bg-white/75 px-3 py-1 dark:border-slate-700/70 dark:bg-slate-800/65">
                        Min: {formatKwh(stats.min)}
                    </span>
                </div>
            </div>
        </div>
    );
}
