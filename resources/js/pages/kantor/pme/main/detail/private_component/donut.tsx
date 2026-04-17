import { FrownTwoTone, SmileTwoTone } from '@ant-design/icons';
import ApexCharts from 'apexcharts';
import { useEffect, useRef } from 'react';

type HealthDonutCardProps = {
    title?: string;
    subtitle?: string;
    healthPercent: number;
    downCount: number;
    totalCount: number;
    isHealthy: boolean;
};

export default function HealthDonutCard({
    title = 'Health Percentage Voltage',
    subtitle = 'Seberapa banyak tegangan down',
    healthPercent,
    downCount,
    totalCount,
    isHealthy,
}: HealthDonutCardProps) {
    const donutElRef = useRef<HTMLDivElement | null>(null);
    const donutChartRef = useRef<ApexCharts | null>(null);

    useEffect(() => {
        if (!donutElRef.current) return;
        if (donutChartRef.current) {
            donutChartRef.current.destroy();
            donutChartRef.current = null;
        }

        const chart = new ApexCharts(donutElRef.current, {
            chart: {
                type: 'donut',
                height: 140,
                width: 140,
                sparkline: { enabled: true },
            },
            series: [healthPercent, Math.max(0, 100 - healthPercent)],
            labels: ['Healthy', 'Down'],
            colors: [isHealthy ? '#22c55e' : '#f59e0b', '#e2e8f0'],
            dataLabels: { enabled: false },
            legend: { show: false },
            stroke: { width: 0 },
            plotOptions: {
                pie: {
                    donut: {
                        size: '78%',
                        labels: {
                            show: true,
                            name: { show: false },
                            value: { show: false },
                            total: {
                                show: true,
                                label: 'Health',
                                formatter: () => `${healthPercent}%`,
                            },
                        },
                    },
                },
            },
        });

        chart.render();
        donutChartRef.current = chart;

        return () => {
            chart.destroy();
        };
    }, [healthPercent, isHealthy]);

    return (
        <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-4 shadow-sm">
            <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-emerald-200/60 blur-2xl" />
            <div className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-sky-200/60 blur-2xl" />
            <div className="relative">
                <div className="text-sm font-semibold text-slate-800">
                    {title}
                </div>
                <div className="text-xs text-slate-500">{subtitle}</div>
            </div>

            <div className="relative mt-4 flex flex-col items-center gap-3 text-center">
                <div className="relative flex h-[140px] w-[140px] items-center justify-center">
                    <div className="absolute h-full w-full rounded-full bg-white/70 shadow-inner" />
                    <div
                        ref={donutElRef}
                        className="relative z-10 h-[140px] w-[140px]"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="text-3xl font-semibold text-slate-900">
                            {healthPercent}%
                        </div>
                        <div className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
                            Health
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                    <div
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                            isHealthy
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                : 'bg-rose-50 text-rose-700 ring-rose-200'
                        }`}
                    >
                        {isHealthy ? (
                            <SmileTwoTone twoToneColor="#22c55e" />
                        ) : (
                            <FrownTwoTone twoToneColor="#ef4444" />
                        )}
                        <span>{isHealthy ? 'Sehat' : 'Tidak Sehat'}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                        Down:{' '}
                        <span className="font-semibold text-slate-700">
                            {downCount}
                        </span>{' '}
                        dari{' '}
                        <span className="font-semibold text-slate-700">
                            {totalCount}
                        </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                        Target sehat 90%
                    </div>
                </div>
            </div>
        </div>
    );
}
