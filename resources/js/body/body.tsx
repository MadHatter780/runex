import {
    BellOutlined,
    ClockCircleOutlined,
    MenuOutlined,
    MoonOutlined,
    SunOutlined,
} from '@ant-design/icons';
import { router } from '@inertiajs/react';
import { ConfigProvider, Drawer, theme } from 'antd';
import React, { useEffect, useState } from 'react';

import { useAppearance } from '@/hooks/use-appearance';

import TrueBreadcrumbs from './content/breadcrumb';
import SidebarCustom from './sidebar/true-sidebar';

interface LayoutProps {
    title: string;
    children: React.ReactNode;
}

const RANDOM_RINGS = [
    { top: '-10%', left: '94%', size: 124, alpha: 0.34 },
    { top: '16%', left: '92%', size: 72, alpha: 0.3 },
    { top: '42%', left: '90%', size: 62, alpha: 0.28 },
    { top: '68%', left: '93%', size: 82, alpha: 0.32 },
    { top: '22%', left: '-4%', size: 76, alpha: 0.2 },
    { top: '74%', left: '-3%', size: 62, alpha: 0.18 },
];

const DashboardLayout = ({ children }: LayoutProps) => {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const [openLoading, setOpenLoading] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);

    useEffect(() => {
        const removeStart = router.on('start', () => {
            setOpenLoading(true);
        });

        const removeFinish = router.on('finish', () => {
            setOpenLoading(false);
            setOpenDrawer(false);
        });

        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    return (
        <ConfigProvider
            theme={{
                algorithm: isDark
                    ? theme.darkAlgorithm
                    : theme.defaultAlgorithm,
            }}
        >
            <div
                className="relative flex h-screen flex-col overflow-hidden"
                style={{
                    backgroundImage:
                        'var(--mes-theme-edge-glow, radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 55%)), var(--mes-theme-bg, linear-gradient(180deg, #123d5a 0%, #0f2f44 100%))',
                }}
            >
                <header
                    className="relative z-50 backdrop-blur-md"
                    style={{
                        backgroundColor: 'var(--mes-theme-surface, #0f2f44)',
                    }}
                >
                    <div className="flex h-14 items-center">
                        <div className="hidden h-full w-64 items-center gap-3 px-4 lg:flex">
                            <div className="relative h-6 w-7">
                                <span
                                    className="absolute top-0 left-0 h-[3px] w-7 rounded-full"
                                    style={{
                                        backgroundColor:
                                            'rgba(var(--mes-theme-accent-rgb,56,189,248),0.95)',
                                    }}
                                />
                                <span
                                    className="absolute top-[9px] left-2 h-[3px] w-5 rounded-full"
                                    style={{
                                        backgroundColor:
                                            'rgba(var(--mes-theme-accent-rgb,56,189,248),0.85)',
                                    }}
                                />
                                <span
                                    className="absolute top-[18px] left-0 h-[3px] w-7 rounded-full"
                                    style={{
                                        backgroundColor:
                                            'rgba(var(--mes-theme-accent-rgb,56,189,248),0.72)',
                                    }}
                                />
                            </div>

                            <div className="leading-tight">
                                <p className="text-[11px] text-white/70">
                                    Monitoring Panel
                                </p>
                                <p className="text-[27px] leading-none font-bold text-white">
                                    RL
                                </p>
                            </div>
                        </div>

                        <div className="flex min-w-0 flex-1 items-center justify-between px-3 lg:px-5">
                            <div className="flex items-center gap-2 lg:hidden">
                                <button
                                    type="button"
                                    onClick={() => setOpenDrawer(true)}
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition hover:bg-white/16"
                                >
                                    <MenuOutlined />
                                </button>

                                <div className="leading-tight">
                                    <p className="text-sm font-semibold text-white">
                                        RevLifter Energy
                                    </p>
                                    <p className="text-[10px] text-white/65">
                                        Monitoring Panel
                                    </p>
                                </div>
                            </div>

                            <div className="hidden min-w-0 items-center gap-3 lg:flex">
                                <div>
                                    <p className="text-sm font-semibold text-white">
                                        RevLifter Energy
                                    </p>
                                </div>
                            </div>

                            <div className="ml-auto flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        updateAppearance(
                                            isDark ? 'light' : 'dark',
                                        )
                                    }
                                    className="relative h-9 w-[124px] overflow-hidden rounded-full border p-1 transition-all"
                                    title={
                                        isDark
                                            ? 'Ganti ke mode terang'
                                            : 'Ganti ke mode gelap'
                                    }
                                    style={{
                                        borderColor:
                                            'var(--mes-theme-border, rgba(148,163,184,0.35))',
                                        backgroundColor: isDark
                                            ? 'rgba(2,6,23,0.42)'
                                            : 'var(--mes-theme-glass, rgba(255,255,255,0.18))',
                                    }}
                                >
                                    <span
                                        className={`absolute top-1 h-7 w-[58px] rounded-full transition-transform duration-300 ease-out ${
                                            isDark
                                                ? 'translate-x-[60px]'
                                                : 'translate-x-0'
                                        }`}
                                        style={{
                                            left: 4,
                                            background:
                                                'linear-gradient(135deg, rgba(var(--mes-theme-accent-rgb,56,189,248),0.95) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.6) 100%)',
                                            boxShadow:
                                                '0 4px 12px rgba(0,0,0,0.2)',
                                        }}
                                    />
                                    <span className="relative z-10 grid h-full grid-cols-2 text-[11px] font-semibold">
                                        <span
                                            className={`flex items-center justify-center gap-1 transition-colors ${
                                                !isDark
                                                    ? 'text-white'
                                                    : 'text-slate-300'
                                            }`}
                                        >
                                            <SunOutlined />
                                            <span>Terang</span>
                                        </span>
                                        <span
                                            className={`flex items-center justify-center gap-1 transition-colors ${
                                                isDark
                                                    ? 'text-white'
                                                    : 'text-white/80'
                                            }`}
                                        >
                                            <MoonOutlined />
                                            <span>Gelap</span>
                                        </span>
                                    </span>
                                </button>

                                <div
                                    className="hidden items-center gap-2 rounded-lg border px-3 py-1.5 text-xs lg:flex"
                                    style={{
                                        borderColor:
                                            'var(--mes-theme-border, rgba(148,163,184,0.35))',
                                        backgroundColor: isDark
                                            ? 'rgba(255,255,255,0.08)'
                                            : 'var(--mes-theme-glass, rgba(255,255,255,0.16))',
                                        color: isDark
                                            ? 'rgba(226,232,240,0.95)'
                                            : 'rgba(255,255,255,0.94)',
                                    }}
                                >
                                    <ClockCircleOutlined />
                                    <span>Live Monitor</span>
                                </div>

                                <button
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border transition"
                                    style={{
                                        borderColor:
                                            'var(--mes-theme-border, rgba(148,163,184,0.35))',
                                        backgroundColor: isDark
                                            ? 'rgba(255,255,255,0.08)'
                                            : 'var(--mes-theme-glass, rgba(255,255,255,0.16))',
                                        color: isDark
                                            ? '#fff'
                                            : 'rgba(255,255,255,0.94)',
                                    }}
                                >
                                    <BellOutlined />
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                <div
                    className="flex min-h-0 flex-1"
                    style={{
                        backgroundImage:
                            'var(--mes-theme-edge-glow, radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 55%)), var(--mes-theme-bg, linear-gradient(180deg, #123d5a 0%, #0f2f44 100%))',
                    }}
                >
                    <aside className="hidden lg:flex">
                        <SidebarCustom />
                    </aside>

                    <main
                        className="relative min-h-0 flex-1 overflow-y-auto lg:rounded-tl-2xl"
                        style={{
                            backgroundColor: isDark ? '#0b1424' : '#edf4fb',
                            backgroundImage: isDark
                                ? 'linear-gradient(180deg, rgba(2,6,23,0.7) 0%, rgba(2,6,23,0.28) 18%, rgba(2,6,23,0) 40%), radial-gradient(circle at 8% 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.16) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 36%)'
                                : 'linear-gradient(180deg, rgba(var(--mes-theme-accent-rgb,56,189,248),0.14) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 22%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 52%), radial-gradient(circle at 90% 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.12) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 34%)',
                            transition:
                                'background-image 260ms ease, background-color 260ms ease',
                        }}
                    >
                        {openLoading && (
                            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
                                <div className="flex flex-col items-center gap-4 rounded-2xl bg-white/10 px-10 py-8 shadow-xl ring-1 ring-white/20">
                                    <div className="relative h-12 w-12">
                                        <div className="absolute inset-0 rounded-full border-4 border-white/20" />
                                        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-white" />
                                    </div>

                                    <p className="text-sm tracking-wide text-white/90">
                                        Loading, please wait...
                                    </p>
                                </div>
                            </div>
                        )}

                        <div
                            className="relative flex min-h-0 flex-1 flex-col p-6"
                            style={{
                                backgroundImage:
                                    'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 16%)',
                            }}
                        >
                            <div className="pointer-events-none absolute inset-0 z-0">
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        opacity:
                                            'var(--mes-bg-gradient-opacity, 0.55)',
                                        backgroundImage:
                                            'radial-gradient(circle at 50% 52%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.2) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.09) 10%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 24%), radial-gradient(circle at 10% 12%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.18) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.08) 7%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 18%), radial-gradient(circle at 88% 10%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.16) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.07) 8%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 20%), radial-gradient(circle at 31% 22%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.14) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.06) 6%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 16%), radial-gradient(circle at 72% 30%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.12) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 6%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 16%), radial-gradient(circle at 16% 52%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.14) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.06) 7%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 18%), radial-gradient(circle at 84% 58%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.13) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 7%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 17%), radial-gradient(circle at 38% 68%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.12) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 6%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 16%), radial-gradient(circle at 62% 76%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.12) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 6%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 16%), radial-gradient(circle at 12% 88%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.13) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 7%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 17%), radial-gradient(circle at 90% 86%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.13) 0%, rgba(var(--mes-theme-accent-rgb,56,189,248),0.05) 7%, rgba(var(--mes-theme-accent-rgb,56,189,248),0) 17%)',
                                    }}
                                />
                                {RANDOM_RINGS.map((ring, index) => (
                                    <span
                                        key={`${ring.top}-${ring.left}-${index}`}
                                        className="absolute rounded-full"
                                        style={{
                                            top: ring.top,
                                            left: ring.left,
                                            width: ring.size,
                                            height: ring.size,
                                            opacity:
                                                'calc(0.36 + (var(--mes-bg-circles-opacity, 1) * 0.64))',
                                            background: 'transparent',
                                            border: `1.5px solid rgba(var(--mes-theme-accent-rgb,56,189,248),${ring.alpha})`,
                                            boxShadow:
                                                'inset 0 0 0 1px rgba(255,255,255,0.08), 0 0 0 6px rgba(var(--mes-theme-accent-rgb,56,189,248),0.08), 0 12px 24px rgba(var(--mes-theme-accent-rgb,56,189,248),0.14)',
                                        }}
                                    />
                                ))}
                            </div>

                            <div className="relative z-10 mb-3 text-sm text-slate-600 dark:text-slate-200">
                                <TrueBreadcrumbs />
                            </div>

                            <div className="relative z-10 flex-1">
                                {children}
                            </div>
                        </div>
                    </main>
                </div>

                <Drawer
                    placement="left"
                    open={openDrawer}
                    onClose={() => setOpenDrawer(false)}
                    width={320}
                    title={
                        <div className="text-base font-semibold text-white">
                            Menu
                        </div>
                    }
                    closeIcon={<span className="text-white">x</span>}
                    headerStyle={{
                        padding: '14px 16px',
                        background: 'var(--mes-theme-surface, #0f2f44)',
                        borderBottom:
                            '1px solid var(--mes-theme-border, rgba(255,255,255,0.08))',
                    }}
                    bodyStyle={{
                        padding: 0,
                        background: 'var(--mes-theme-surface, #0f2f44)',
                    }}
                    drawerStyle={{
                        background: 'var(--mes-theme-surface, #0f2f44)',
                        overflow: 'hidden',
                        borderRadius: '0px 18px 18px 0px',
                    }}
                    maskStyle={{
                        backgroundColor: 'rgba(0,0,0,0.55)',
                        backdropFilter: 'blur(4px)',
                    }}
                >
                    <div className="h-full w-full">
                        <SidebarCustom />
                    </div>
                </Drawer>
            </div>
        </ConfigProvider>
    );
};

export default DashboardLayout;
