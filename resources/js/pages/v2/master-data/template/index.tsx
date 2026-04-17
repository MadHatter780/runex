import { Head, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Blocks,
    ClipboardList,
    Layers3,
    LayoutTemplate,
    Search,
    Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

const overviewCards = [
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

                            <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                                {overviewCards.map((card) => {
                                    const Icon = card.icon;

                                    return (
                                        <article
                                            key={card.title}
                                            className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.35)] dark:border-slate-800 dark:bg-slate-900"
                                        >
                                            <div
                                                className={`inline-flex rounded-2xl border p-2.5 ${toneClasses[card.tone]}`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase dark:text-slate-400">
                                                {card.title}
                                            </p>
                                            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                                                {card.value}
                                            </p>
                                            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                                {card.description}
                                            </p>
                                        </article>
                                    );
                                })}
                            </section>

                            <section>
                                <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                                        <div>
                                            <p className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">
                                                Workspace
                                            </p>
                                            <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                                                Dashboard cards preview
                                            </h2>
                                        </div>

                                        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:items-center">
                                            <div className="relative min-w-[18rem]">
                                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                                <Input
                                                    value={searchInput}
                                                    onChange={(event) =>
                                                        setSearchInput(
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="Cari card dashboard..."
                                                    className="pl-9 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                                />
                                            </div>

                                            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                {filteredCards.length} card
                                            </span>
                                        </div>
                                    </div>

                                    {filteredCards.length ? (
                                        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                                            {filteredCards.map((card) => (
                                                <DashboardPreviewCard
                                                    key={card.title}
                                                    card={card}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="mt-6 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50/80 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-950/60">
                                            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                                                Card tidak ditemukan
                                            </p>
                                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                                Coba kata kunci lain untuk
                                                menampilkan koleksi dashboard.
                                            </p>
                                        </div>
                                    )}
                                </article>
                            </section>
                        </div>
                    </>
                );
            }}
        </MainLayouts>
    );
}

function DashboardPreviewCard({ card }: { card: DashboardCard }) {
    return (
        <article className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_42px_-28px_rgba(15,23,42,0.4)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_48px_-26px_rgba(15,23,42,0.42)] dark:border-slate-800 dark:bg-slate-900">
            <div className="relative h-72 overflow-hidden">
                <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <span
                                className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur ${badgeClasses[card.accent]}`}
                            >
                                {card.category}
                            </span>
                            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
                                {card.title}
                            </p>
                            <p className="mt-1 text-sm text-slate-200/90">
                                {card.subtitle}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/15 bg-black/25 px-4 py-3 text-right backdrop-blur-sm">
                            <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-300 uppercase">
                                {card.metricLabel}
                            </p>
                            <div className="mt-1 flex items-end justify-end gap-1.5 text-white">
                                <span className="text-3xl font-semibold tracking-tight">
                                    {card.metricValue}
                                </span>
                                <span className="pb-1 text-xs font-medium text-slate-200">
                                    {card.metricUnit}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4 p-5">
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Modul ini cocok dipakai sebagai dasar tampilan dashboard
                    monitoring dengan visual foto besar dan highlight angka
                    utama.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        className="rounded-2xl"
                    >
                        Lihat Panel
                    </Button>
                    <Button
                        type="button"
                        className="rounded-2xl bg-slate-900 px-5 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                    >
                        Pakai Template
                    </Button>
                </div>
            </div>
        </article>
    );
}
