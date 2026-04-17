import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Bot,
    CircleCheck,
    ClipboardCheck,
    Cpu,
    Flag,
    Gauge,
    Layers,
    Orbit,
    Rocket,
    ScrollText,
    ShieldCheck,
    Sparkles,
    Target,
    Users,
    Workflow,
} from 'lucide-react';

import MainLayouts from '@/pages/v2/layouts/main-layouts';

const runexValues = [
    {
        title: 'Run Better',
        description:
            'Proses kerja lebih rapi, lebih cepat, dan lebih percaya diri untuk operasional harian.',
        icon: Rocket,
        tone: 'from-cyan-500/25 via-cyan-500/10 to-transparent',
    },
    {
        title: 'Think Smarter',
        description:
            'Keputusan berbasis insight nyata, bukan tebakan. Tim fokus ke hal yang berdampak.',
        icon: Bot,
        tone: 'from-fuchsia-500/25 via-violet-500/10 to-transparent',
    },
    {
        title: 'Secure by Design',
        description:
            'Keamanan, kontrol akses, dan jejak aktivitas dibangun dari fondasi sejak awal.',
        icon: ShieldCheck,
        tone: 'from-emerald-500/25 via-emerald-500/10 to-transparent',
    },
];

const runexFlows = ['Collect', 'Connect', 'Understand', 'Act', 'Improve'];

const runexCapabilities = [
    {
        title: 'Unified Monitoring Workspace',
        description:
            'Satu ruang kerja untuk memantau kondisi perangkat, status area, dan progres operasional tanpa berpindah konteks.',
        icon: Gauge,
        points: [
            'Tampilan terstruktur per area dan per lokasi',
            'Navigasi cepat dari ringkasan ke detail',
            'Riwayat aktivitas untuk jejak operasional',
        ],
    },
    {
        title: 'Operational Collaboration',
        description:
            'Menyatukan peran admin, operator, dan PIC dalam alur kerja yang sama agar koordinasi lebih jelas.',
        icon: Users,
        points: [
            'Penugasan lokasi dan tanggung jawab yang eksplisit',
            'Pengelolaan akses berbasis role',
            'Kolaborasi antar tim lebih konsisten',
        ],
    },
    {
        title: 'Actionable Governance',
        description:
            'Bukan hanya melihat data, RUNEX membantu tim menindaklanjuti temuan secara terukur dan terdokumentasi.',
        icon: ClipboardCheck,
        points: [
            'Struktur proses yang mudah diaudit',
            'Standarisasi pelaporan untuk keputusan cepat',
            'Kontrol perubahan dan jejak pembaruan',
        ],
    },
];

const runexUseCases = [
    {
        title: 'Control Room Monitoring',
        description:
            'Pantau status perangkat kritikal dari satu titik kendali untuk mempercepat respon dan menjaga stabilitas operasi.',
    },
    {
        title: 'Area-Based Supervision',
        description:
            'Lihat performa per area agar eskalasi masalah, prioritas tim, dan distribusi tugas menjadi lebih objektif.',
    },
    {
        title: 'Routine Operational Review',
        description:
            'Gunakan history dan ringkasan aktivitas untuk evaluasi harian/mingguan berbasis proses kerja nyata.',
    },
    {
        title: 'Cross-Team Coordination',
        description:
            'Selaraskan tim lapangan dan tim pusat lewat sumber informasi yang sama untuk mengurangi miskomunikasi.',
    },
];

const runexRoadmap = [
    {
        phase: 'Phase 1',
        title: 'Platform Foundation',
        status: 'Now',
        description:
            'Menata struktur workspace, role, dan standar data agar implementasi antartim konsisten sejak awal.',
    },
    {
        phase: 'Phase 2',
        title: 'Operational Rollout',
        status: 'Next',
        description:
            'Ekspansi penggunaan ke lebih banyak area operasional dengan alur kerja, ownership, dan SOP yang seragam.',
    },
    {
        phase: 'Phase 3',
        title: 'Decision Intelligence',
        status: 'Later',
        description:
            'Menguatkan insight operasional untuk mendukung keputusan prioritas, eskalasi, dan perbaikan berkelanjutan.',
    },
    {
        phase: 'Phase 4',
        title: 'Continuous Improvement',
        status: 'Later',
        description:
            'Siklus evaluasi rutin lintas tim agar kualitas operasi terus meningkat dan adopsi tetap terjaga.',
    },
];

const runexPrinciples = [
    {
        title: 'Clarity First',
        description:
            'Informasi harus mudah dibaca, mudah dipahami, dan langsung bisa ditindaklanjuti oleh tim.',
        icon: ScrollText,
    },
    {
        title: 'Structured by Design',
        description:
            'Setiap fitur dirancang agar mendukung proses kerja yang rapi, bukan menambah kompleksitas.',
        icon: Layers,
    },
    {
        title: 'Reliable Foundation',
        description:
            'Keandalan sistem dan ketertelusuran aktivitas menjadi fondasi agar operasional tetap konsisten.',
        icon: Cpu,
    },
];

export default function Home(): JSX.Element {
    return (
        <MainLayouts>
            {({ themeMode }) => {
                const isDark = themeMode === 'dark';

                return (
                    <main className="relative overflow-hidden p-4 sm:p-6">
                        <div
                            className={`pointer-events-none absolute inset-0 ${
                                isDark
                                    ? 'bg-[radial-gradient(1200px_420px_at_12%_-6%,rgba(14,165,233,0.16),transparent_55%),radial-gradient(960px_360px_at_88%_0%,rgba(244,114,182,0.12),transparent_52%)]'
                                    : 'bg-[radial-gradient(1100px_420px_at_10%_-4%,rgba(14,165,233,0.10),transparent_54%),radial-gradient(860px_320px_at_86%_0%,rgba(236,72,153,0.08),transparent_50%)]'
                            }`}
                        />

                        <section
                            className={`runex-hero relative rounded-3xl border p-6 sm:p-8 ${
                                isDark
                                    ? 'border-slate-700/70 bg-slate-950/80'
                                    : 'border-slate-200 bg-white/90'
                            }`}
                        >
                            <div className="absolute inset-0 overflow-hidden rounded-3xl">
                                <div className="runex-orb-left absolute top-8 left-8 h-36 w-36 rounded-full bg-cyan-400/20 blur-2xl" />
                                <div className="runex-orb-right absolute right-16 bottom-8 h-40 w-40 rounded-full bg-fuchsia-400/15 blur-2xl" />
                                <div className="runex-grid-mask absolute inset-0 opacity-35" />
                            </div>

                            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                                <div className="space-y-6">
                                    <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-500">
                                        <Sparkles className="h-3.5 w-3.5" />
                                        ABOUT RUNEX
                                    </div>

                                    <div className="max-w-3xl space-y-4">
                                        <h1
                                            className={`text-3xl leading-tight font-semibold sm:text-4xl lg:text-5xl ${
                                                isDark
                                                    ? 'text-slate-100'
                                                    : 'text-slate-900'
                                            }`}
                                        >
                                            RUNEX is not just data.
                                            <br />
                                            RUNEX is how teams move smarter.
                                        </h1>
                                        <p
                                            className={`max-w-2xl text-base leading-relaxed sm:text-lg ${
                                                isDark
                                                    ? 'text-slate-300'
                                                    : 'text-slate-600'
                                            }`}
                                        >
                                            Platform yang menyatukan operasi,
                                            monitoring, dan eksekusi dalam satu
                                            ritme kerja modern. Dibuat untuk
                                            bantu tim Anda bergerak lebih cepat,
                                            lebih fokus, dan lebih konsisten.
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <Link
                                            href="/management/perusahaan"
                                            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                                        >
                                            Perusahaan
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </div>

                                <div
                                    className={`relative rounded-2xl border p-4 ${
                                        isDark
                                            ? 'border-slate-700 bg-slate-900/80'
                                            : 'border-slate-200 bg-slate-50/80'
                                    }`}
                                >
                                    <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-cyan-500">
                                        <Orbit className="h-4 w-4" />
                                        RUNEX Flow
                                    </div>

                                    <div className="space-y-3">
                                        {runexFlows.map((flow, index) => (
                                            <div
                                                key={flow}
                                                className={`runex-flow-item relative overflow-hidden rounded-xl border px-4 py-3 ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-950/70'
                                                        : 'border-slate-200 bg-white'
                                                }`}
                                                style={{
                                                    animationDelay: `${index * 120}ms`,
                                                }}
                                            >
                                                <div className="runex-flow-shine absolute inset-y-0 -left-28 w-24 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
                                                <div className="relative flex items-center justify-between">
                                                    <span
                                                        className={`text-sm font-medium ${
                                                            isDark
                                                                ? 'text-slate-100'
                                                                : 'text-slate-800'
                                                        }`}
                                                    >
                                                        {flow}
                                                    </span>
                                                    <Workflow className="h-4 w-4 text-cyan-500" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="mt-6 grid gap-4 md:grid-cols-3">
                            {runexValues.map((value, index) => {
                                const Icon = value.icon;

                                return (
                                    <article
                                        key={value.title}
                                        className={`runex-value-card relative overflow-hidden rounded-2xl border p-5 ${
                                            isDark
                                                ? 'border-slate-700 bg-slate-950/80'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                        style={{
                                            animationDelay: `${index * 140}ms`,
                                        }}
                                    >
                                        <div
                                            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${value.tone}`}
                                        />
                                        <div className="relative space-y-3">
                                            <div className="inline-flex rounded-xl bg-cyan-500/15 p-2 text-cyan-500">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <h2
                                                className={`text-lg font-semibold ${
                                                    isDark
                                                        ? 'text-slate-100'
                                                        : 'text-slate-900'
                                                }`}
                                            >
                                                {value.title}
                                            </h2>
                                            <p
                                                className={`text-sm leading-relaxed ${
                                                    isDark
                                                        ? 'text-slate-300'
                                                        : 'text-slate-600'
                                                }`}
                                            >
                                                {value.description}
                                            </p>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>

                        <section className="mt-6">
                            <article
                                className={`rounded-2xl border p-5 ${
                                    isDark
                                        ? 'border-slate-700 bg-slate-950/80'
                                        : 'border-slate-200 bg-white'
                                }`}
                            >
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-500">
                                    <Flag className="h-3.5 w-3.5" />
                                    RUNEX Roadmap
                                </div>

                                <div className="relative mt-2">
                                    <div
                                        className={`runex-roadmap-line pointer-events-none absolute top-5 right-[8%] left-[8%] hidden h-px xl:block ${
                                            isDark
                                                ? 'bg-[linear-gradient(90deg,rgba(56,189,248,0.15),rgba(56,189,248,0.65),rgba(56,189,248,0.15))]'
                                                : 'bg-[linear-gradient(90deg,rgba(2,132,199,0.12),rgba(2,132,199,0.45),rgba(2,132,199,0.12))]'
                                        }`}
                                    />
                                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                                        {runexRoadmap.map((item, index) => (
                                            <div
                                                key={item.phase}
                                                className={`runex-highlight-card runex-roadmap-card relative overflow-hidden rounded-xl border p-4 ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/80'
                                                }`}
                                                style={{
                                                    animationDelay: `${index * 120}ms`,
                                                }}
                                            >
                                                <div className="runex-roadmap-node absolute top-4 right-4 hidden h-2.5 w-2.5 rounded-full bg-cyan-400 xl:block" />
                                                <img
                                                    src="/runex.svg"
                                                    alt=""
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute right-3 bottom-3 h-8 w-8 opacity-15"
                                                />
                                                <div className="mb-3 flex items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold tracking-wide text-cyan-500">
                                                        {item.phase}
                                                    </span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                            item.status ===
                                                            'Now'
                                                                ? 'bg-emerald-500/15 text-emerald-500'
                                                                : item.status ===
                                                                    'Next'
                                                                  ? 'bg-amber-500/15 text-amber-500'
                                                                  : 'bg-slate-500/15 text-slate-400'
                                                        }`}
                                                    >
                                                        <Target className="h-3 w-3" />
                                                        {item.status}
                                                    </span>
                                                </div>
                                                <h3
                                                    className={`text-sm font-semibold sm:text-base ${
                                                        isDark
                                                            ? 'text-slate-100'
                                                            : 'text-slate-900'
                                                    }`}
                                                >
                                                    {item.title}
                                                </h3>
                                                <p
                                                    className={`mt-2 text-sm leading-relaxed ${
                                                        isDark
                                                            ? 'text-slate-300'
                                                            : 'text-slate-600'
                                                    }`}
                                                >
                                                    {item.description}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </article>
                        </section>

                        <section className="mt-6">
                            <article
                                className={`rounded-2xl border p-5 ${
                                    isDark
                                        ? 'border-slate-700 bg-slate-950/80'
                                        : 'border-slate-200 bg-white'
                                }`}
                            >
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-fuchsia-500">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    RUNEX Capabilities
                                </div>
                                <div className="grid gap-4 lg:grid-cols-3">
                                    {runexCapabilities.map(
                                        (capability, index) => {
                                            const Icon = capability.icon;

                                            return (
                                                <div
                                                    key={capability.title}
                                                    className={`runex-highlight-card rounded-xl border p-4 ${
                                                        isDark
                                                            ? 'border-slate-700 bg-slate-900/70'
                                                            : 'border-slate-200 bg-slate-50/80'
                                                    }`}
                                                    style={{
                                                        animationDelay: `${index * 90}ms`,
                                                    }}
                                                >
                                                    <div className="mb-3 inline-flex rounded-lg bg-cyan-500/15 p-2 text-cyan-500">
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <h3
                                                        className={`text-base font-semibold ${
                                                            isDark
                                                                ? 'text-slate-100'
                                                                : 'text-slate-900'
                                                        }`}
                                                    >
                                                        {capability.title}
                                                    </h3>
                                                    <p
                                                        className={`mt-2 text-sm leading-relaxed ${
                                                            isDark
                                                                ? 'text-slate-300'
                                                                : 'text-slate-600'
                                                        }`}
                                                    >
                                                        {capability.description}
                                                    </p>
                                                    <ul className="mt-3 space-y-1.5">
                                                        {capability.points.map(
                                                            (point) => (
                                                                <li
                                                                    key={point}
                                                                    className={`flex items-start gap-2 text-sm ${
                                                                        isDark
                                                                            ? 'text-slate-300'
                                                                            : 'text-slate-600'
                                                                    }`}
                                                                >
                                                                    <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
                                                                    <span>
                                                                        {point}
                                                                    </span>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            );
                                        },
                                    )}
                                </div>
                            </article>
                        </section>

                        <section className="mt-6 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                            <article
                                className={`rounded-2xl border p-5 ${
                                    isDark
                                        ? 'border-slate-700 bg-slate-950/80'
                                        : 'border-slate-200 bg-white'
                                }`}
                            >
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-500">
                                    <Workflow className="h-3.5 w-3.5" />
                                    Operational Use-Cases
                                </div>
                                <div className="grid gap-3 md:grid-cols-2">
                                    {runexUseCases.map((useCase, index) => (
                                        <div
                                            key={useCase.title}
                                            className={`runex-highlight-card rounded-xl border p-4 ${
                                                isDark
                                                    ? 'border-slate-700 bg-slate-900/70'
                                                    : 'border-slate-200 bg-slate-50/80'
                                            }`}
                                            style={{
                                                animationDelay: `${index * 100}ms`,
                                            }}
                                        >
                                            <h3
                                                className={`text-sm font-semibold sm:text-base ${
                                                    isDark
                                                        ? 'text-slate-100'
                                                        : 'text-slate-900'
                                                }`}
                                            >
                                                {useCase.title}
                                            </h3>
                                            <p
                                                className={`mt-2 text-sm leading-relaxed ${
                                                    isDark
                                                        ? 'text-slate-300'
                                                        : 'text-slate-600'
                                                }`}
                                            >
                                                {useCase.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </article>

                            <article
                                className={`rounded-2xl border p-5 ${
                                    isDark
                                        ? 'border-slate-700 bg-slate-950/80'
                                        : 'border-slate-200 bg-white'
                                }`}
                            >
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-500">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    RUNEX Principles
                                </div>
                                <div className="space-y-3">
                                    {runexPrinciples.map((principle, index) => {
                                        const Icon = principle.icon;

                                        return (
                                            <div
                                                key={principle.title}
                                                className={`runex-highlight-card rounded-xl border p-4 ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-900/70'
                                                        : 'border-slate-200 bg-slate-50/80'
                                                }`}
                                                style={{
                                                    animationDelay: `${index * 100}ms`,
                                                }}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="mt-0.5 inline-flex rounded-lg bg-emerald-500/15 p-2 text-emerald-500">
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <h3
                                                            className={`text-sm font-semibold sm:text-base ${
                                                                isDark
                                                                    ? 'text-slate-100'
                                                                    : 'text-slate-900'
                                                            }`}
                                                        >
                                                            {principle.title}
                                                        </h3>
                                                        <p
                                                            className={`mt-1.5 text-sm leading-relaxed ${
                                                                isDark
                                                                    ? 'text-slate-300'
                                                                    : 'text-slate-600'
                                                            }`}
                                                        >
                                                            {
                                                                principle.description
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </article>
                        </section>

                        <section
                            className={`mt-6 overflow-hidden rounded-2xl border ${
                                isDark
                                    ? 'border-slate-700 bg-slate-950/80'
                                    : 'border-slate-200 bg-white'
                            }`}
                        >
                            <div className="runex-marquee flex py-3 whitespace-nowrap">
                                {Array.from({ length: 2 }).map((_, row) => (
                                    <div
                                        key={`marquee-row-${row}`}
                                        className="mx-6 inline-flex items-center gap-8 text-sm"
                                    >
                                        <span className="text-cyan-500">
                                            RUNEX
                                        </span>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Operate with clarity.
                                        </span>
                                        <span className="text-fuchsia-500">
                                            Monitor with confidence.
                                        </span>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Execute with precision.
                                        </span>
                                        <span className="text-emerald-500">
                                            Scale with consistency.
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <style>{`
                            .runex-grid-mask {
                                background-image:
                                    linear-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(148, 163, 184, 0.12) 1px, transparent 1px);
                                background-size: 26px 26px;
                                mask-image: radial-gradient(circle at center, black, transparent 82%);
                            }

                            .runex-hero {
                                animation: runex-rise 480ms ease-out both;
                            }

                            .runex-value-card {
                                animation: runex-rise 540ms ease-out both;
                            }

                            .runex-highlight-card {
                                animation: runex-rise 520ms ease-out both;
                            }

                            .runex-flow-item {
                                animation: runex-rise 500ms ease-out both;
                            }

                            .runex-flow-item:hover .runex-flow-shine {
                                animation: runex-shine 850ms ease-out;
                            }

                            .runex-orb-left {
                                animation: runex-float-left 7s ease-in-out infinite;
                            }

                            .runex-orb-right {
                                animation: runex-float-right 8s ease-in-out infinite;
                            }

                            .runex-marquee {
                                animation: runex-marquee-slide 22s linear infinite;
                            }

                            .runex-roadmap-line {
                                background-size: 180% 100%;
                                animation: runex-roadmap-flow 5.5s linear infinite;
                            }

                            .runex-roadmap-card:hover .runex-roadmap-node {
                                animation: runex-roadmap-pulse 1.2s ease-out infinite;
                            }

                            @keyframes runex-rise {
                                from {
                                    opacity: 0;
                                    transform: translateY(14px) scale(0.992);
                                }
                                to {
                                    opacity: 1;
                                    transform: translateY(0) scale(1);
                                }
                            }

                            @keyframes runex-shine {
                                from {
                                    transform: translateX(0);
                                }
                                to {
                                    transform: translateX(430px);
                                }
                            }

                            @keyframes runex-float-left {
                                0%, 100% {
                                    transform: translate3d(0, 0, 0);
                                }
                                50% {
                                    transform: translate3d(8px, -10px, 0);
                                }
                            }

                            @keyframes runex-float-right {
                                0%, 100% {
                                    transform: translate3d(0, 0, 0);
                                }
                                50% {
                                    transform: translate3d(-10px, 8px, 0);
                                }
                            }

                            @keyframes runex-marquee-slide {
                                from {
                                    transform: translateX(0);
                                }
                                to {
                                    transform: translateX(-50%);
                                }
                            }

                            @keyframes runex-roadmap-flow {
                                from {
                                    background-position: 0% 50%;
                                }
                                to {
                                    background-position: 180% 50%;
                                }
                            }

                            @keyframes runex-roadmap-pulse {
                                0% {
                                    box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.45);
                                }
                                100% {
                                    box-shadow: 0 0 0 7px rgba(34, 211, 238, 0);
                                }
                            }

                        `}</style>
                    </main>
                );
            }}
        </MainLayouts>
    );
}
