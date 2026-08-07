import { Head, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Blocks,
    ClipboardList,
    Layers3,
    LayoutTemplate,
    Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import MainLayouts from '@/pages/v2/layouts/main-layouts';

type PageProps = {
    headerName?: string;
};

type DashboardCard = {
    title: string;
    subtitle: string;
    category: string;
    metricLabel: string;
    metricValue: string;
    metricUnit: string;
    imageUrl: string;
    accent: 'sky' | 'emerald' | 'amber';
};

type OverviewCard = {
    title: string;
    value: string;
    description: string;
    icon: typeof Sparkles;
    tone: 'sky' | 'emerald' | 'amber';
};

const overviewCards: OverviewCard[] = [
    {
        title: 'Visual Direction',
        value: 'Bold',
        description:
            'Fondasi visual dibuat lebih kuat supaya halaman baru tidak terasa seperti placeholder biasa.',
        icon: Sparkles,
        tone: 'sky',
    },
    {
        title: 'Ready Blocks',
        value: '4',
        description:
            'Hero, summary, workspace panel, dan koleksi dashboard card sudah siap dipakai ulang.',
        icon: Blocks,
        tone: 'emerald',
    },
    {
        title: 'Use Case',
        value: 'CRUD',
        description:
            'Tinggal sambungkan search, data list, table, modal create/edit, dan action delete.',
        icon: ClipboardList,
        tone: 'amber',
    },
];

const dashboardCards: DashboardCard[] = [
    {
        title: 'Listrik 3 Phase',
        subtitle: 'Panel utama gedung produksi dan utilitas utama',
        category: 'Energy',
        metricLabel: 'Realtime Power',
        metricValue: '482.6',
        metricUnit: 'kWh',
        imageUrl:
            'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
        accent: 'sky',
    },
    {
        title: 'Listrik 1 Phase',
        subtitle: 'Sub panel kantor, ruang kerja, dan area servis',
        category: 'Sub Panel',
        metricLabel: 'Daily Usage',
        metricValue: '126.4',
        metricUnit: 'kWh',
        imageUrl:
            'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
        accent: 'emerald',
    },
    {
        title: 'Water Monitoring',
        subtitle: 'Flow meter untuk distribusi air dan kontrol kebocoran',
        category: 'Utilities',
        metricLabel: 'Flow Rate',
        metricValue: '18.2',
        metricUnit: 'm3',
        imageUrl:
            'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
        accent: 'amber',
    },
    {
        title: 'Air Quality',
        subtitle: 'Kualitas udara, ventilasi, dan kepadatan partikel',
        category: 'Environment',
        metricLabel: 'Live Index',
        metricValue: '72',
        metricUnit: 'AQI',
        imageUrl:
            'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80',
        accent: 'sky',
    },
];

const toneClasses = {
    sky: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200',
    emerald:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200',
    amber: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200',
} as const;

const badgeClasses = {
    sky: 'border-sky-200/80 bg-sky-50/90 text-sky-700 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200',
    emerald:
        'border-emerald-200/80 bg-emerald-50/90 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200',
    amber: 'border-amber-200/80 bg-amber-50/90 text-amber-700 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200',
} as const;

export default function TemplateIndexPage() {
    const page = usePage<PageProps>();
    const headerName = page.props.headerName ?? 'Template';
    const [searchInput, setSearchInput] = useState('');

    const filteredCards = useMemo(() => {
        const query = searchInput.trim().toLowerCase();

        if (query === '') {
            return dashboardCards;
        }

        return dashboardCards.filter((card) =>
            [card.title, card.subtitle, card.category, card.metricLabel]
                .join(' ')
                .toLowerCase()
                .includes(query),
        );
    }, [searchInput]);

    return (
        <MainLayouts
            title={`Master Data ${headerName}`}
            optional="relative z-0"
        >
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title={`Master Data ${headerName}`} />

                        <div className="space-y-6 p-6">
                            <section
                                className={`relative overflow-hidden rounded-[2rem] border p-6 ${
                                    isDarkMode
                                        ? 'border-slate-800 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.12),_transparent_28%),linear-gradient(135deg,#020617_0%,#0f172a_55%,#082f49_100%)] text-slate-100'
                                        : 'border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.18),_transparent_26%),linear-gradient(135deg,#020617_0%,#0f172a_52%,#0c4a6e_100%)] text-white'
                                }`}
                            >
                                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:26px_26px] opacity-20" />

                                <div className="relative flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
                                    <div className="max-w-3xl">
                                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-[0.22em] uppercase">
                                            <LayoutTemplate size={14} />
                                            Base Template
                                        </div>

                                        <h1 className="mt-5 max-w-2xl text-3xl leading-tight font-semibold md:text-4xl">
                                            Halaman dasar {headerName} yang siap
                                            dipakai untuk bangun master data
                                            baru
                                        </h1>

                                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                                            Template ini dirancang sebagai titik
                                            awal yang rapi dan lebih hidup, jadi
                                            Anda bisa langsung fokus ke struktur
                                            data, interaksi CRUD, dan isi
                                            halaman berikutnya.
                                        </p>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <Button
                                            type="button"
                                            className="h-11 rounded-xl bg-cyan-400 px-5 text-slate-950 hover:bg-cyan-300"
                                        >
                                            <Layers3 className="h-4 w-4" />
                                            Start Building
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-11 rounded-xl border-white/20 bg-white/10 px-5 text-white hover:bg-white/15 dark:border-white/15 dark:bg-white/5"
                                        >
                                            <ArrowUpRight className="h-4 w-4" />
                                            Preview Structure
                                        </Button>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </>
                );
            }}
        </MainLayouts>
    );
}
