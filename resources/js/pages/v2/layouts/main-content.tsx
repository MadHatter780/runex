import ApexCharts from 'apexcharts';
import {
    Activity,
    ArrowRight,
    BarChart3,
    BatteryCharging,
    BellRing,
    CircleCheckBig,
    Flame,
    LayoutGrid,
    Lightbulb,
    ShieldCheck,
    Sparkles,
    TimerReset,
    TrendingUp,
    Zap,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import type { MenuSection } from '@/pages/v2/layouts/pme-types';

type MainContentProps = {
    menuSections: MenuSection[];
    themeMode: 'light' | 'dark';
    children?: ReactNode;
};

export default function MainContent({
    menuSections,
    themeMode,
    children,
}: MainContentProps) {
    const [isReady, setIsReady] = useState(false);
    // CHART START: Insight Konsumsi 7 Hari (refs)
    const insightChartElRef = useRef<HTMLDivElement | null>(null);
    const insightChartRef = useRef<ApexCharts | null>(null);
    // CHART END: Insight Konsumsi 7 Hari (refs)

    useEffect(() => {
        const timer = setTimeout(() => setIsReady(true), 120);
        return () => clearTimeout(timer);
    }, []);

    const totalSections = menuSections.length;
    const totalFeatures = menuSections.reduce(
        (total, section) => total + section.items.length,
        0,
    );
    const monitoredGroups = menuSections.filter(
        (section) => section.title !== 'ADMIN',
    ).length;
    const isDarkMode = themeMode === 'dark';
    const revealClass = isReady
        ? 'translate-y-0 opacity-100'
        : 'translate-y-3 opacity-0';
    const tickerItems = [
        'Monitoring realtime aktif 24/7',
        'Alarm prioritas tinggi: 1 item',
        'Sinkronisasi perangkat: 100%',
        'Laporan harian siap diunduh',
        'Efisiensi energi meningkat minggu ini',
    ];
    const chartData = [
        { day: 'Sen', value: 4.2 },
        { day: 'Sel', value: 4.0 },
        { day: 'Rab', value: 4.6 },
        { day: 'Kam', value: 4.4 },
        { day: 'Jum', value: 4.9 },
        { day: 'Sab', value: 4.5 },
        { day: 'Min', value: 4.8 },
    ];
    const chartValues = chartData.map((item) => item.value);
    const chartAverage =
        chartValues.reduce((total, value) => total + value, 0) /
        chartValues.length;
    const chartMin = Math.min(...chartValues);
    const chartMax = Math.max(...chartValues);
    const chartMinDomain = Math.floor((chartMin - 0.2) * 10) / 10;
    const chartMaxDomain = Math.ceil((chartMax + 0.2) * 10) / 10;
    const visualFeatures = [
        {
            title: 'Panel Utama LT-2',
            subtitle: 'Beban realtime: 74%',
            image: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=1200&q=80',
        },
        {
            title: 'Ruang Server',
            subtitle: 'Suhu stabil: 24.1 C',
            image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        },
        {
            title: 'Distribusi Daya',
            subtitle: 'Efisiensi area: 91.8%',
            image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=80',
        },
    ];
    const moduleThemes = [
        {
            card: isDarkMode
                ? 'from-slate-900 via-slate-950 to-slate-900 border-sky-500/20'
                : 'from-sky-50 via-cyan-50 to-white border-sky-200',
            badge: isDarkMode
                ? 'bg-sky-500/15 text-sky-200 border-sky-400/30'
                : 'bg-sky-500/12 text-sky-700 border-sky-300/40',
            accent: 'from-sky-400 to-cyan-500',
            dot: 'bg-sky-500',
            itemHover: isDarkMode
                ? 'hover:border-sky-400/30 hover:bg-sky-500/10'
                : 'hover:border-sky-200 hover:bg-sky-50/60',
            iconBg: isDarkMode
                ? 'bg-sky-500/15 text-sky-200'
                : 'bg-sky-100 text-sky-700',
        },
        {
            card: isDarkMode
                ? 'from-slate-900 via-slate-950 to-slate-900 border-violet-500/20'
                : 'from-violet-50 via-fuchsia-50 to-white border-violet-200',
            badge: isDarkMode
                ? 'bg-violet-500/15 text-violet-200 border-violet-400/30'
                : 'bg-violet-500/12 text-violet-700 border-violet-300/40',
            accent: 'from-violet-400 to-fuchsia-500',
            dot: 'bg-violet-500',
            itemHover: isDarkMode
                ? 'hover:border-violet-400/30 hover:bg-violet-500/10'
                : 'hover:border-violet-200 hover:bg-violet-50/60',
            iconBg: isDarkMode
                ? 'bg-violet-500/15 text-violet-200'
                : 'bg-violet-100 text-violet-700',
        },
        {
            card: isDarkMode
                ? 'from-slate-900 via-slate-950 to-slate-900 border-emerald-500/20'
                : 'from-emerald-50 via-lime-50 to-white border-emerald-200',
            badge: isDarkMode
                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30'
                : 'bg-emerald-500/12 text-emerald-700 border-emerald-300/40',
            accent: 'from-emerald-400 to-lime-500',
            dot: 'bg-emerald-500',
            itemHover: isDarkMode
                ? 'hover:border-emerald-400/30 hover:bg-emerald-500/10'
                : 'hover:border-emerald-200 hover:bg-emerald-50/60',
            iconBg: isDarkMode
                ? 'bg-emerald-500/15 text-emerald-200'
                : 'bg-emerald-100 text-emerald-700',
        },
        {
            card: isDarkMode
                ? 'from-slate-900 via-slate-950 to-slate-900 border-amber-500/20'
                : 'from-amber-50 via-orange-50 to-white border-amber-200',
            badge: isDarkMode
                ? 'bg-amber-500/15 text-amber-200 border-amber-400/30'
                : 'bg-amber-500/12 text-amber-700 border-amber-300/40',
            accent: 'from-amber-400 to-orange-500',
            dot: 'bg-amber-500',
            itemHover: isDarkMode
                ? 'hover:border-amber-400/30 hover:bg-amber-500/10'
                : 'hover:border-amber-200 hover:bg-amber-50/60',
            iconBg: isDarkMode
                ? 'bg-amber-500/15 text-amber-200'
                : 'bg-amber-100 text-amber-700',
        },
    ];

    // CHART START: Insight Konsumsi 7 Hari (render ApexCharts)
    useEffect(() => {
        let isMounted = true;

        const renderInsightChart = () => {
            if (!insightChartElRef.current) return;
            if (!isMounted || !insightChartElRef.current) return;

            if (insightChartRef.current) {
                insightChartRef.current.destroy();
                insightChartRef.current = null;
            }

            const chart = new ApexCharts(insightChartElRef.current, {
                chart: {
                    type: 'area',
                    height: '100%',
                    width: '100%',
                    offsetY: 6,
                    toolbar: { show: false },
                    zoom: { enabled: false },
                    fontFamily: 'inherit',
                    animations: {
                        enabled: true,
                        speed: 520,
                        easing: 'easeinout',
                    },
                },
                series: [
                    {
                        name: 'Konsumsi',
                        data: chartData.map((item) => item.value),
                    },
                ],
                dataLabels: { enabled: false },
                stroke: {
                    curve: 'smooth',
                    width: 3,
                    colors: ['#2563eb'],
                },
                fill: {
                    type: 'gradient',
                    gradient: {
                        shadeIntensity: 1,
                        opacityFrom: 0.28,
                        opacityTo: 0.03,
                        stops: [0, 100],
                    },
                },
                grid: {
                    borderColor: isDarkMode ? '#334155' : '#cbd5e1',
                    strokeDashArray: 4,
                    xaxis: {
                        lines: { show: false },
                    },
                },
                markers: {
                    size: 4,
                    colors: ['#ffffff'],
                    strokeColors: '#2563eb',
                    strokeWidth: 2,
                    hover: { sizeOffset: 2 },
                },
                xaxis: {
                    categories: chartData.map((item) => item.day),
                    axisBorder: { show: false },
                    axisTicks: { show: false },
                    labels: {
                        style: {
                            colors: isDarkMode ? '#94a3b8' : '#64748b',
                            fontSize: '11px',
                            fontWeight: 500,
                        },
                    },
                },
                yaxis: {
                    min: chartMinDomain,
                    max: chartMaxDomain,
                    tickAmount: 4,
                    labels: {
                        formatter: (value: number) => value.toFixed(1),
                        style: {
                            colors: isDarkMode ? '#94a3b8' : '#64748b',
                            fontSize: '11px',
                        },
                    },
                },
                tooltip: {
                    theme: isDarkMode ? 'dark' : 'light',
                    x: {
                        formatter: (label: string) => `Hari ${label}`,
                    },
                    y: {
                        formatter: (value: number) => `${value.toFixed(2)} MWh`,
                    },
                },
                legend: { show: false },
            });

            chart.render();
            if (!isMounted) {
                chart.destroy();
                return;
            }

            insightChartRef.current = chart;
            window.requestAnimationFrame(() =>
                window.dispatchEvent(new Event('resize')),
            );
        };

        renderInsightChart();

        return () => {
            isMounted = false;
            if (insightChartRef.current) {
                insightChartRef.current.destroy();
                insightChartRef.current = null;
            }
        };
    }, [chartMaxDomain, chartMinDomain, isDarkMode]);
    // CHART END: Insight Konsumsi 7 Hari (render ApexCharts)

    return (
        <main className="relative space-y-6 overflow-hidden p-6 text-slate-900 dark:text-slate-100">
            <div className="pme-aurora pointer-events-none absolute -top-24 -left-24 -z-10 h-72 w-72 rounded-full bg-sky-300/20 blur-3xl" />
            <div className="pme-aurora-delay pointer-events-none absolute top-64 -right-20 -z-10 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl" />
            <div className="pme-aurora-slow pointer-events-none absolute bottom-20 left-1/3 -z-10 h-60 w-60 rounded-full bg-indigo-300/15 blur-3xl" />

            <section
                className={`relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white transition-all duration-700 lg:p-8 ${revealClass}`}
            >
                <div className="pointer-events-none absolute -top-20 -right-16 h-52 w-52 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-3xl" />
                <div className="pme-float-3 pointer-events-none absolute top-14 left-1/2 h-24 w-24 rounded-2xl border border-cyan-300/30 bg-cyan-300/10 blur-sm" />

                <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                    <div>
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide">
                            <Sparkles size={14} />
                            Smart PME Workspace
                        </div>

                        <h2 className="max-w-2xl text-2xl leading-tight font-semibold lg:text-4xl">
                            Selamat datang di pusat monitoring energi RUNEX.
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm text-slate-300 lg:text-base">
                            Pantau performa perangkat, kelola master data, dan
                            akses laporan operasional dalam satu dashboard yang
                            cepat dan terstruktur.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300"
                            >
                                Mulai Monitoring
                                <ArrowRight size={16} />
                            </button>
                            <button
                                type="button"
                                className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
                            >
                                Lihat Ringkasan Fitur
                            </button>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 text-xs">
                            <span className="rounded-full border border-cyan-300/30 bg-cyan-400/15 px-2.5 py-1">
                                Realtime Monitoring
                            </span>
                            <span className="rounded-full border border-fuchsia-300/30 bg-fuchsia-400/15 px-2.5 py-1">
                                Smart Alert
                            </span>
                            <span className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-1">
                                Daily Reporting
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        <div className="pme-float-1 rounded-2xl border border-white/15 bg-white/10 p-4">
                            <div className="mb-2 inline-flex rounded-lg bg-white/15 p-2">
                                <LayoutGrid size={16} />
                            </div>
                            <p className="text-xs text-slate-300">
                                Kelompok Menu
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                                {totalSections}
                            </p>
                        </div>
                        <div className="pme-float-2 rounded-2xl border border-white/15 bg-white/10 p-4">
                            <div className="mb-2 inline-flex rounded-lg bg-white/15 p-2">
                                <Zap size={16} />
                            </div>
                            <p className="text-xs text-slate-300">
                                Total Fitur Aktif
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                                {totalFeatures}
                            </p>
                        </div>
                        <div className="pme-float-3 rounded-2xl border border-white/15 bg-white/10 p-4">
                            <div className="mb-2 inline-flex rounded-lg bg-white/15 p-2">
                                <ShieldCheck size={16} />
                            </div>
                            <p className="text-xs text-slate-300">
                                Area Monitoring
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                                {monitoredGroups}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section
                className={`overflow-hidden rounded-2xl border border-slate-200 bg-white/90 transition-all delay-50 duration-700 dark:border-slate-800 dark:bg-slate-900/85 ${revealClass}`}
            >
                <div className="pme-marquee flex min-w-max items-center gap-8 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {[...tickerItems, ...tickerItems].map((item, index) => (
                        <span
                            key={`${item}-${index}`}
                            className="inline-flex items-center gap-2"
                        >
                            <span className="h-2 w-2 rounded-full bg-cyan-500" />
                            {item}
                        </span>
                    ))}
                </div>
            </section>

            <section
                className={`grid grid-cols-1 gap-4 transition-all delay-75 duration-700 md:grid-cols-2 xl:grid-cols-4 ${revealClass}`}
            >
                <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 to-cyan-100 p-4 dark:border-sky-500/20 dark:from-slate-900 dark:to-sky-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-sky-500/15 p-2 text-sky-700">
                        <BarChart3 size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-sky-700 uppercase dark:text-sky-200">
                        Efisiensi Energi
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-sky-900 dark:text-sky-100">
                        92.4%
                    </p>
                    <p className="text-xs text-sky-700/80 dark:text-sky-200/80">
                        Naik 3.2% dibanding minggu lalu
                    </p>
                </div>

                <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-100 p-4 dark:border-violet-500/20 dark:from-slate-900 dark:to-violet-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-violet-500/15 p-2 text-violet-700">
                        <BatteryCharging size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-200">
                        Daya Puncak
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-violet-900 dark:text-violet-100">
                        684 kW
                    </p>
                    <p className="text-xs text-violet-700/80 dark:text-violet-200/80">
                        Terjadi pada jam 14:20 WIB
                    </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-lime-100 p-4 dark:border-emerald-500/20 dark:from-slate-900 dark:to-emerald-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-emerald-500/15 p-2 text-emerald-700">
                        <Activity size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-200">
                        Uptime Sistem
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-emerald-900 dark:text-emerald-100">
                        99.8%
                    </p>
                    <p className="text-xs text-emerald-700/80 dark:text-emerald-200/80">
                        Semua gateway aktif dan stabil
                    </p>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-orange-100 p-4 dark:border-rose-500/20 dark:from-slate-900 dark:to-rose-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-rose-500/15 p-2 text-rose-700">
                        <Flame size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-200">
                        Alarm Aktif
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-rose-900 dark:text-rose-100">
                        3
                    </p>
                    <p className="text-xs text-rose-700/80 dark:text-rose-200/80">
                        2 medium dan 1 high priority
                    </p>
                </div>
            </section>

            <section
                className={`grid grid-cols-1 gap-4 transition-all delay-100 duration-700 lg:grid-cols-2 ${revealClass}`}
            >
                <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Update Hari Ini
                    </p>
                    <div className="space-y-2.5">
                        <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                            <BellRing
                                size={16}
                                className="mt-0.5 text-sky-500"
                            />
                            <div>
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                                    Alarm panel ditangani lebih cepat
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Respons notifikasi kini langsung dari
                                    dashboard.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                            <CircleCheckBig
                                size={16}
                                className="mt-0.5 text-emerald-500"
                            />
                            <div>
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                                    Sinkronisasi perangkat stabil
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Data dari meter dan gateway sudah konsisten.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Aksi Cepat
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                            type="button"
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-sky-400/40 dark:hover:bg-sky-500/10 dark:hover:text-sky-200"
                        >
                            Buka Monitoring
                        </button>
                        <button
                            type="button"
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-400/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-200"
                        >
                            Generate Laporan
                        </button>
                        <button
                            type="button"
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-200"
                        >
                            Kelola Perangkat
                        </button>
                        <button
                            type="button"
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:border-fuchsia-200 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-500/10 dark:hover:text-fuchsia-200"
                        >
                            Atur Pengguna
                        </button>
                    </div>
                </div>
            </section>

            <section
                className={`grid grid-cols-1 gap-4 transition-all delay-115 duration-700 lg:grid-cols-3 ${revealClass}`}
            >
                <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-blue-100 p-4 dark:border-cyan-500/20 dark:from-slate-900 dark:to-cyan-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-cyan-500/15 p-2 text-cyan-700">
                        <TrendingUp size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-cyan-700 uppercase dark:text-cyan-200">
                        Prediksi Beban Besok
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-cyan-900 dark:text-cyan-100">
                        641 kW
                    </p>
                    <p className="text-xs text-cyan-800/80 dark:text-cyan-200/80">
                        Naik tipis pada jam operasional puncak.
                    </p>
                </div>

                <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-100 p-4 dark:border-violet-500/20 dark:from-slate-900 dark:to-indigo-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-violet-500/15 p-2 text-violet-700">
                        <TimerReset size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-200">
                        Jadwal Maintenance
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-violet-900 dark:text-violet-100">
                        2 Hari Lagi
                    </p>
                    <p className="text-xs text-violet-800/80 dark:text-violet-200/80">
                        Panel utama akan inspeksi berkala.
                    </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-100 p-4 dark:border-amber-500/20 dark:from-slate-900 dark:to-amber-950/60">
                    <div className="mb-2 inline-flex rounded-lg bg-amber-500/15 p-2 text-amber-700">
                        <Lightbulb size={16} />
                    </div>
                    <p className="text-xs font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-200">
                        Rekomendasi Hemat
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-amber-900 dark:text-amber-100">
                        Shift Pendingin
                    </p>
                    <p className="text-xs text-amber-800/80 dark:text-amber-200/80">
                        Geser operasi non-kritis ke jam beban rendah.
                    </p>
                </div>
            </section>

            <section
                className={`flex flex-row items-center gap-4 transition-all delay-125 duration-700 xl:grid-cols-[1.25fr_1fr] ${revealClass}`}
            >
                <div className="flex h-full w-2/3 flex-col rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Insight Konsumsi 7 Hari
                        </p>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            Updated 5 menit lalu
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Rata-rata Harian
                            </p>
                            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
                                {chartAverage.toFixed(2)} MWh
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Penghematan Mingguan
                            </p>
                            <p className="mt-1 text-lg font-semibold text-emerald-700">
                                -6.3%
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Beban Tertinggi
                            </p>
                            <p className="mt-1 text-lg font-semibold text-rose-700">
                                702 kW
                            </p>
                        </div>
                    </div>

                    {/* CHART START: Insight Konsumsi 7 Hari (container) */}
                    <div className="mt-4 min-h-[300px] flex-1 rounded-xl border border-slate-100 bg-gradient-to-b from-sky-50/50 to-white p-3 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                        <div
                            ref={insightChartElRef}
                            className="h-full w-full"
                        />
                    </div>
                    {/* CHART END: Insight Konsumsi 7 Hari (container) */}
                </div>

                {children ? (
                    <div className="flex-1">{children}</div>
                ) : (
                    <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                        <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Visual Monitoring Area
                        </p>
                        <div className="space-y-3">
                            {visualFeatures.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="overflow-hidden rounded-xl border border-slate-100"
                                >
                                    <div className="relative h-28 w-full">
                                        <img
                                            src={feature.image}
                                            alt={feature.title}
                                            className="h-full w-full object-cover"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
                                        <div className="absolute right-2 bottom-2 rounded-full bg-cyan-400/90 px-2 py-0.5 text-[10px] font-semibold text-slate-900">
                                            LIVE
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-r from-sky-50 to-fuchsia-50 px-3 py-2 dark:from-slate-900 dark:to-slate-800">
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                            {feature.title}
                                        </p>
                                        <p className="text-xs text-slate-600 dark:text-slate-300">
                                            {feature.subtitle}
                                        </p>
                                    </div>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="w-full rounded-xl border border-cyan-200 bg-gradient-to-r from-cyan-100 to-indigo-100 px-3 py-2 text-sm font-semibold text-cyan-800 transition hover:from-cyan-200 hover:to-indigo-200 dark:border-cyan-500/20 dark:from-slate-900 dark:to-indigo-950 dark:text-cyan-200"
                            >
                                Lihat Semua Area Monitoring
                            </button>
                        </div>
                    </div>
                )}
            </section>

            <div
                className={`rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 p-4 text-white transition-all delay-150 duration-700 ${revealClass}`}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base font-semibold">
                            Fitur Berdasarkan Modul
                        </h3>
                        <p className="mt-1 text-sm text-slate-200">
                            Pilih modul kerja sesuai kebutuhan operasional PME
                            hari ini.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1">
                            {totalSections} modul
                        </span>
                        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1">
                            {totalFeatures} fitur aktif
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {menuSections.map((section, index) =>
                    (() => {
                        const theme = moduleThemes[index % moduleThemes.length];
                        return (
                            <div
                                key={section.title}
                                className={`rounded-2xl border bg-gradient-to-br p-4 transition-all duration-500 ${theme.card} ${revealClass}`}
                                style={{
                                    transitionDelay: `${220 + index * 90}ms`,
                                }}
                            >
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                                        {section.title}
                                    </p>
                                    <span
                                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${theme.badge}`}
                                    >
                                        {section.items.length} fitur
                                    </span>
                                </div>

                                <div
                                    className={`mb-3 h-1.5 rounded-full bg-gradient-to-r ${theme.accent}`}
                                />

                                <div className="space-y-2.5">
                                    {section.items.map((item) => (
                                        <div
                                            key={item.label}
                                            className={`rounded-xl border border-slate-100 bg-white/80 p-3 transition dark:border-slate-800 dark:bg-slate-950/80 ${theme.itemHover}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div
                                                    className={`mt-0.5 rounded-lg p-2 ${theme.iconBg}`}
                                                >
                                                    <item.icon size={14} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                        {item.label}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2 flex items-center gap-2">
                                                <span
                                                    className={`h-2 w-2 rounded-full ${theme.dot}`}
                                                />
                                                <p className="text-xs text-slate-600 dark:text-slate-400">
                                                    {item.badge
                                                        ? `${item.badge} perangkat terhubung`
                                                        : 'Siap digunakan'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })(),
                )}
            </div>

            <style>{`
                @keyframes pmeFloatA {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-8px); }
                }
                @keyframes pmeFloatB {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-12px); }
                }
                @keyframes pmeFloatC {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                @keyframes pmeMarquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes pmeAurora {
                    0%, 100% { opacity: .55; }
                    50% { opacity: .9; }
                }
                .pme-float-1 { animation: pmeFloatA 4.5s ease-in-out infinite; }
                .pme-float-2 { animation: pmeFloatB 5.2s ease-in-out infinite; }
                .pme-float-3 { animation: pmeFloatC 4.8s ease-in-out infinite; }
                .pme-marquee { animation: pmeMarquee 28s linear infinite; }
                .pme-aurora { animation: pmeAurora 5s ease-in-out infinite; }
                .pme-aurora-delay { animation: pmeAurora 6.2s ease-in-out infinite 300ms; }
                .pme-aurora-slow { animation: pmeAurora 7.5s ease-in-out infinite; }
            `}</style>
        </main>
    );
}
