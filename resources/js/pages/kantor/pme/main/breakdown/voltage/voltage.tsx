import {
    AlertOutlined,
    LineChartOutlined,
    ThunderboltOutlined,
} from '@ant-design/icons';
import { useMemo, useState } from 'react';

import DashboardLayout from '@/body/body';


import BreakdownChart from '../components/chart';
import BreakdownButtonDetail from '../components/detail-breakdown-button';
import BreakdownHealthCards from '../components/health';
import BreakdownInsight from '../components/insight';
import BreakdownKpiCards from '../components/kpi';
import BreakdownTable from '../components/table';
import type {
    MeterOption,
    RangeOption,
    StatusFilter,
    VoltageDaily,
} from '../components/types';
import { formatVolt, getVoltageStatus } from '../components/voltage-utils';
import FilterBar from '../private_component/filter-bar';

export default function VoltageBreakdown() {
    const rawData: VoltageDaily[] = [
        { time: '08:00', date: '2026-01-10', day: '2026-01-10', voltage: 220 },
        { time: '10:00', date: '2026-01-10', day: '2026-01-10', voltage: 221 },
        { time: '12:00', date: '2026-01-10', day: '2026-01-10', voltage: 219 },
        { time: '14:00', date: '2026-01-10', day: '2026-01-10', voltage: 222 },
        { time: '16:00', date: '2026-01-10', day: '2026-01-10', voltage: 223 },

        { time: '08:00', date: '2026-01-10', day: '2026-01-11', voltage: 100 },
        { time: '10:00', date: '2026-01-10', day: '2026-01-11', voltage: 220 },
        { time: '12:00', date: '2026-01-10', day: '2026-01-11', voltage: 222 },
        { time: '14:00', date: '2026-01-10', day: '2026-01-11', voltage: 219 },
        { time: '16:00', date: '2026-01-10', day: '2026-01-11', voltage: 223 },
    ];

    const [range, setRange] = useState<RangeOption>('7d');
    const [meter, setMeter] = useState<MeterOption>('main');
    const [status, setStatus] = useState<StatusFilter>('all');

    const rangeData = useMemo(() => {
        if (range === '7d') return rawData.slice(-7);
        if (range === '14d') return rawData.slice(-14);
        return rawData.slice(-30);
    }, [range]);

    const data = useMemo(() => {
        if (status === 'all') return rangeData;
        return rangeData.filter(
            (d) => getVoltageStatus(d.voltage).label === status.toUpperCase(),
        );
    }, [rangeData, status]);

    const latest = useMemo(
        () => (data.length ? data[data.length - 1] : null),
        [data],
    );

    const stats = useMemo(() => {
        if (!data.length) return { avg: 0, max: 0, min: 0 };
        const total = data.reduce((acc, x) => acc + x.voltage, 0);
        return {
            avg: total / data.length,
            max: Math.max(...data.map((x) => x.voltage)),
            min: Math.min(...data.map((x) => x.voltage)),
        };
    }, [data]);

    const analysis = useMemo(() => {
        let normal = 0,
            under = 0,
            over = 0;
        data.forEach((d) => {
            const st = getVoltageStatus(d.voltage).label;
            if (st === 'NORMAL') normal++;
            if (st === 'UNDER') under++;
            if (st === 'OVER') over++;
        });
        return { normal, under, over };
    }, [data]);

    const healthLabel =
        analysis.under > 0 || analysis.over > 0 ? 'Warning' : 'Stable';

    return (
        <DashboardLayout title="Voltage Breakdown">
            <div className="space-y-4">
                <FilterBar
                    range={range}
                    setRange={setRange}
                    meter={meter}
                    setMeter={setMeter}
                    status={status}
                    setStatus={setStatus}
                    healthLabel={healthLabel}
                />

                <BreakdownKpiCards
                    items={[
                        {
                            title: 'Voltage Terbaru',
                            value: latest ? formatVolt(latest.voltage) : '-',
                            subtitle: latest
                                ? `${latest.day} • ${latest.date}`
                                : 'No data',
                            variant: 'purple',
                            icon: <ThunderboltOutlined />,
                        },
                        {
                            title: 'Rata-rata',
                            value: stats.avg ? formatVolt(stats.avg) : '-',
                            subtitle: `Meter: ${meter}`,
                            variant: 'blue',
                            icon: <LineChartOutlined />,
                        },
                        {
                            title: 'Tertinggi',
                            value: stats.max ? formatVolt(stats.max) : '-',
                            subtitle: 'Max voltage',
                            variant: 'emerald',
                            icon: <AlertOutlined />,
                        },
                        {
                            title: 'Terendah',
                            value: stats.min ? formatVolt(stats.min) : '-',
                            subtitle: 'Min voltage',
                            variant: 'orange',
                            icon: <AlertOutlined />,
                        },
                    ]}
                />

                <BreakdownHealthCards
                    normal={analysis.normal}
                    under={analysis.under}
                    over={analysis.over}
                />

                <BreakdownChart
                    data={data}
                    subtitle={`Grafik perubahan voltage (${range} terakhir)`}
                    avgText={stats.avg ? formatVolt(stats.avg) : '-'}
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <BreakdownTable data={data} />
                    <BreakdownInsight
                        healthLabel={healthLabel}
                        normal={analysis.normal}
                        under={analysis.under}
                        over={analysis.over}
                        min={stats.min}
                        max={stats.max}
                    />
                </div>

                <BreakdownButtonDetail
                    link="/breakdown/voltage/detail"
                    title="See Detail Voltage"
                />
                <div className="h-2" />
            </div>
        </DashboardLayout>
    );
}
