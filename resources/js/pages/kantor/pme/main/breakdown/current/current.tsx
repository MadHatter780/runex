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
import { getVoltageStatus } from '../components/voltage-utils';
import FilterBar from '../private_component/filter-bar';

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
const formatAmp = (value: number) => `${value.toFixed(1)} A`;

export default function CurrentBreakdown() {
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
        <DashboardLayout title="Current Breakdown">
            <div className="space-y-4">
                <FilterBar
                    title="Current Breakdown"
                    subtitle="Monitoring arus - Analisis stabilitas - Filter data"
                    range={range}
                    setRange={setRange}
                    meter={meter}
                    setMeter={setMeter}
                    status={status}
                    setStatus={setStatus}
                    healthLabel={healthLabel}
                    statusUnderLabel="Under Current"
                    statusOverLabel="Over Current"
                />

                <BreakdownKpiCards
                    items={[
                        {
                            title: 'Arus Terbaru',
                            value: latest ? formatAmp(latest.voltage) : '-',
                            subtitle: latest
                                ? `${latest.day} - ${latest.date}`
                                : 'No data',
                            variant: 'purple',
                            icon: <ThunderboltOutlined />,
                        },
                        {
                            title: 'Rata-rata',
                            value: stats.avg ? formatAmp(stats.avg) : '-',
                            subtitle: `Meter: ${meter}`,
                            variant: 'blue',
                            icon: <LineChartOutlined />,
                        },
                        {
                            title: 'Tertinggi',
                            value: stats.max ? formatAmp(stats.max) : '-',
                            subtitle: 'Max current',
                            variant: 'emerald',
                            icon: <AlertOutlined />,
                        },
                        {
                            title: 'Terendah',
                            value: stats.min ? formatAmp(stats.min) : '-',
                            subtitle: 'Min current',
                            variant: 'orange',
                            icon: <AlertOutlined />,
                        },
                    ]}
                />

                <BreakdownHealthCards
                    normal={analysis.normal}
                    under={analysis.under}
                    over={analysis.over}
                    normalTitle="Normal Current"
                    underTitle="Under Current"
                    overTitle="Over Current"
                    normalRangeText="Range: 210-240A"
                    underHint="Arus cenderung rendah"
                    overHint="Arus cenderung tinggi"
                />

                <BreakdownChart
                    data={data}
                    title="Trend Arus"
                    subtitle={`Grafik perubahan arus (${range} terakhir)`}
                    avgText={stats.avg ? formatAmp(stats.avg) : '-'}
                    formatValue={formatAmp}
                    normalRangeText="Normal range: 210A - 240A"
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <BreakdownTable
                        data={data}
                        title="Detail Arus"
                        subtitle="Catatan arus berdasarkan filter"
                        valueColumnLabel="Current"
                        formatValue={formatAmp}
                    />
                    <BreakdownInsight
                        healthLabel={healthLabel}
                        normal={analysis.normal}
                        under={analysis.under}
                        over={analysis.over}
                        min={stats.min}
                        max={stats.max}
                        metricLabel="arus"
                        normalRangeText="Normal target: 210-240A"
                        formatValue={formatAmp}
                    />
                </div>

                <BreakdownButtonDetail
                    link="/breakdown/current"
                    title="See Detail Current"
                />
                <div className="h-2" />
            </div>
        </DashboardLayout>
    );
}
