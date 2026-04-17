import {
    DashboardOutlined,
    FundOutlined,
    ThunderboltOutlined,
} from '@ant-design/icons';

import DashboardLayout from '@/body/body';

import ChartKwh, { KwhDaily } from './chart_kwh';
import KpiCard from './kpi';
import WeeklySummaryKwh from './weekly_kwh';

const formatKwh = (v: number) =>
    `${new Intl.NumberFormat('id-ID').format(v)} kWh`;

const formatVolt = (v: number) => `${v.toFixed(0)} V`;
const formatAmp = (v: number) => `${v.toFixed(1)} A`;

const KWH_WEEKLY_FROM_API: KwhDaily[] = [
    {
        date: '2026-01-08',
        day: 'Sen',
        kwh: 120,
        voltage: 220,
        current: 12.5,
    },
    {
        date: '2026-01-09',
        day: 'Sel',
        kwh: 135,
        voltage: 221,
        current: 13.1,
    },
    {
        date: '2026-01-10',
        day: 'Rab',
        kwh: 110,
        voltage: 219,
        current: 11.7,
    },
    {
        date: '2026-01-11',
        day: 'Kam',
        kwh: 150,
        voltage: 222,
        current: 14.0,
    },
    {
        date: '2026-01-12',
        day: 'Jum',
        kwh: 160,
        voltage: 223,
        current: 15.2,
    },
    {
        date: '2026-01-13',
        day: 'Sab',
        kwh: 140,
        voltage: 220,
        current: 13.6,
    },
    {
        date: '2026-01-14',
        day: 'Min',
        kwh: 155,
        voltage: 221,
        current: 14.4,
    },
];

export default function KwhWeeklyChartPage() {
    const latest = KWH_WEEKLY_FROM_API[KWH_WEEKLY_FROM_API.length - 1] ?? null;

    const stats = (() => {
        if (!KWH_WEEKLY_FROM_API.length) {
            return { total: 0, avg: 0, max: 0, min: 0 };
        }

        const total = KWH_WEEKLY_FROM_API.reduce((acc, x) => acc + x.kwh, 0);
        const avg = total / KWH_WEEKLY_FROM_API.length;
        const max = Math.max(...KWH_WEEKLY_FROM_API.map((x) => x.kwh));
        const min = Math.min(...KWH_WEEKLY_FROM_API.map((x) => x.kwh));

        return { total, avg, max, min };
    })();

    return (
        <DashboardLayout title="KWH Meter">
            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <KpiCard
                        title="kWh Terbaru"
                        value={latest ? formatKwh(latest.kwh) : '-'}
                        subtitle={
                            latest
                                ? `${latest.day} - ${latest.date}`
                                : 'No data'
                        }
                        variant="blue"
                        icon={<ThunderboltOutlined className="text-lg" />}
                    />

                    <KpiCard
                        title="Tegangan (Voltage)"
                        value={
                            latest?.voltage != null
                                ? formatVolt(latest.voltage)
                                : '-'
                        }
                        subtitle="Rata-rata sistem"
                        variant="purple"
                        icon={<DashboardOutlined className="text-lg" />}
                    />

                    <KpiCard
                        title="Arus (Current)"
                        value={
                            latest?.current != null
                                ? formatAmp(latest.current)
                                : '-'
                        }
                        subtitle="Beban listrik saat ini"
                        variant="orange"
                        icon={<FundOutlined className="text-lg" />}
                    />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <ChartKwh data={KWH_WEEKLY_FROM_API} />
                    </div>

                    <div className="lg:col-span-1">
                        <WeeklySummaryKwh stats={stats} formatKwh={formatKwh} />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200/70 bg-white/86 p-5 backdrop-blur-md shadow-[0_12px_28px_rgba(15,23,42,0.08)] lg:col-span-2 dark:border-slate-700/70 dark:bg-slate-900/74 dark:shadow-[0_14px_32px_rgba(0,0,0,0.34)]">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Detail Pemakaian (7 Hari)
                                </h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Data konsumsi kWh, tegangan dan arus per hari
                                </p>
                            </div>

                            <span className="rounded-full border border-slate-200/70 bg-white/75 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700/70 dark:bg-slate-800/65 dark:text-slate-300">
                                Weekly
                            </span>
                        </div>

                        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/70 bg-white/70 dark:border-slate-700/70 dark:bg-slate-900/30">
                            <table className="w-full text-sm">
                                <thead className="bg-white/70 text-xs text-slate-500 dark:bg-slate-800/75 dark:text-slate-300">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Hari
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Tanggal
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            kWh
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Volt
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Ampere
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-700/70">
                                    {KWH_WEEKLY_FROM_API.map((row) => (
                                        <tr
                                            key={row.date}
                                            className="hover:bg-white/75 dark:hover:bg-slate-800/55"
                                        >
                                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                                {row.day}
                                            </td>
                                            <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                                                {row.date}
                                            </td>

                                            <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                                                {formatKwh(row.kwh)}
                                            </td>

                                            <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                                                {row.voltage != null
                                                    ? `${row.voltage} V`
                                                    : '-'}
                                            </td>

                                            <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                                                {row.current != null
                                                    ? `${row.current.toFixed(1)} A`
                                                    : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-sky-200/80 bg-white/86 p-5 backdrop-blur-md shadow-[0_12px_28px_rgba(15,23,42,0.08)] dark:border-sky-500/35 dark:bg-slate-900/74 dark:shadow-[0_14px_32px_rgba(0,0,0,0.34)]">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Insight Otomatis
                        </h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Ringkasan cepat berdasarkan pola konsumsi
                        </p>

                        <div className="mt-4 space-y-3">
                            <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Hari Tertinggi
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Peak: {stats.max} kWh
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Hari Terendah
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Min: {stats.min} kWh
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/70 bg-white/75 p-4 dark:border-slate-700/70 dark:bg-slate-800/65">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Stabilitas
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Avg: {Math.round(stats.avg)} kWh/hari
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/70 bg-white/65 p-4 text-xs text-slate-600 dark:border-slate-700/70 dark:bg-slate-800/60 dark:text-slate-300">
                                Rekomendasi: Cek operasional mesin saat konsumsi mendekati nilai <b>Peak</b> untuk menekan beban puncak.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
