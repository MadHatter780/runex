import type { VoltageDaily } from './types';
import { formatVolt, getVoltageStatus } from './voltage-utils';

type BreakdownTableProps = {
    data: VoltageDaily[];
    title?: string;
    subtitle?: string;
    valueColumnLabel?: string;
    formatValue?: (value: number) => string;
};

export default function BreakdownTable({
    data,
    title = 'Detail Tegangan',
    subtitle = 'Catatan berdasarkan filter',
    valueColumnLabel = 'Voltage',
    formatValue = formatVolt,
}: BreakdownTableProps) {
    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:col-span-2 dark:bg-slate-900/80 dark:ring-slate-700/70">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {subtitle}
                    </p>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {data.length} rows
                </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl ring-1 ring-slate-200 dark:ring-slate-700/70">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/80 dark:text-slate-300">
                        <tr>
                            <th className="px-4 py-3 text-left font-medium">
                                Tanggal
                            </th>
                            <th className="px-4 py-3 text-left font-medium">
                                Hari
                            </th>
                            <th className="px-4 py-3 text-right font-medium">
                                {valueColumnLabel}
                            </th>
                            <th className="px-4 py-3 text-right font-medium">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700/70">
                        {data.map((row) => {
                            const st = getVoltageStatus(row.voltage);
                            return (
                                <tr
                                    key={row.date}
                                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                                >
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                        {row.date}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                        {row.day}
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                                        {formatValue(row.voltage)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <span
                                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ${st.badge}`}
                                        >
                                            {st.label}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}

                        {!data.length && (
                            <tr>
                                <td
                                    colSpan={4}
                                    className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                                >
                                    Tidak ada data untuk filter ini.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
