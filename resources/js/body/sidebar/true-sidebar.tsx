import { BgColorsOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useAppearance } from '@/hooks/use-appearance';

import { sidebarMenus } from './list_sidebar/list';
import SidebarHeader from './sidebar-header';
import SidebarItem from './sidebar-item';

interface SidebarCustom {
    loading?: (state: boolean) => void;
}

export type SidebarTheme = {
    id: string;
    name: string;
    logo: string;
    background: string;
    edgeGlow: string;
    glass: string;
    border: string;
    accent: string;
};
export type BackgroundMode = 'default' | 'gradient' | 'no-circles';

const SIDEBAR_THEME_KEY = 'sidebar-theme';
const SIDEBAR_BACKGROUND_MODE_KEY = 'sidebar-background-mode';
const SIDEBAR_DB_NAME = 'fullmes-ui';
const SIDEBAR_DB_STORE = 'settings';
const SIDEBAR_TOGGLE_MS = 180;

const hexToRgb = (hex: string) => {
    const raw = hex.replace('#', '');
    const full =
        raw.length === 3
            ? raw
                  .split('')
                  .map((c) => c + c)
                  .join('')
            : raw;
    const parsed = parseInt(full, 16);

    if (Number.isNaN(parsed)) return { r: 255, g: 255, b: 255 };

    return {
        r: (parsed >> 16) & 255,
        g: (parsed >> 8) & 255,
        b: parsed & 255,
    };
};

const getThemeSurface = (background: string) => {
    const match = background.match(/#[0-9a-fA-F]{3,8}/);
    return match?.[0] ?? '#0f2f44';
};

const openSidebarDb = () =>
    new Promise<IDBDatabase | null>((resolve) => {
        if (typeof window === 'undefined' || !('indexedDB' in window)) {
            resolve(null);
            return;
        }

        const request = window.indexedDB.open(SIDEBAR_DB_NAME, 1);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(SIDEBAR_DB_STORE)) {
                db.createObjectStore(SIDEBAR_DB_STORE, { keyPath: 'key' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
    });

const getSettingFromIndexedDb = async (key: string) => {
    const db = await openSidebarDb();
    if (!db) return null;

    return new Promise<string | null>((resolve) => {
        const tx = db.transaction(SIDEBAR_DB_STORE, 'readonly');
        const store = tx.objectStore(SIDEBAR_DB_STORE);
        const request = store.get(key);

        request.onsuccess = () => {
            resolve((request.result?.value as string | undefined) ?? null);
        };
        request.onerror = () => resolve(null);
        tx.oncomplete = () => db.close();
    });
};

const setSettingToIndexedDb = async (key: string, value: string) => {
    const db = await openSidebarDb();
    if (!db) return;

    await new Promise<void>((resolve) => {
        const tx = db.transaction(SIDEBAR_DB_STORE, 'readwrite');
        const store = tx.objectStore(SIDEBAR_DB_STORE);
        store.put({ key, value });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
    });

    db.close();
};

export const SIDEBAR_THEMES: SidebarTheme[] = [
    {
        id: 'ocean-gloss',
        name: 'Ocean Gloss',
        logo: 'OG',
        background:
            'linear-gradient(180deg, #123d5a 0%, #0f2f44 42%, #0a2233 100%)',
        edgeGlow:
            'radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 55%)',
        glass: 'rgba(255,255,255,0.1)',
        border: 'rgba(255,255,255,0.32)',
        accent: '#f43f5e',
    },
    {
        id: 'midnight-gloss',
        name: 'Midnight Gloss',
        logo: 'MN',
        background:
            'linear-gradient(180deg, #111827 0%, #0b1220 44%, #070c14 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(148,163,184,0.22) 0%, rgba(148,163,184,0) 52%)',
        glass: 'rgba(148,163,184,0.14)',
        border: 'rgba(148,163,184,0.42)',
        accent: '#22d3ee',
    },
    {
        id: 'emerald-gloss',
        name: 'Emerald Gloss',
        logo: 'EM',
        background:
            'linear-gradient(180deg, #0f3f3a 0%, #0b312d 45%, #082521 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(110,231,183,0.2) 0%, rgba(110,231,183,0) 54%)',
        glass: 'rgba(110,231,183,0.12)',
        border: 'rgba(110,231,183,0.42)',
        accent: '#34d399',
    },
    {
        id: 'slate-night',
        name: 'Slate Night',
        logo: 'SL',
        background:
            'linear-gradient(180deg, #223046 0%, #172235 48%, #111827 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(203,213,225,0.18) 0%, rgba(203,213,225,0) 54%)',
        glass: 'rgba(203,213,225,0.1)',
        border: 'rgba(203,213,225,0.34)',
        accent: '#60a5fa',
    },
    {
        id: 'sunset-orange',
        name: 'Sunset Orange',
        logo: 'SO',
        background:
            'linear-gradient(180deg, #4a2a1a 0%, #3a1f13 45%, #2c160d 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0) 54%)',
        glass: 'rgba(251,191,36,0.12)',
        border: 'rgba(251,191,36,0.38)',
        accent: '#fb923c',
    },
    {
        id: 'ruby-wine',
        name: 'Ruby Wine',
        logo: 'RW',
        background:
            'linear-gradient(180deg, #4a1027 0%, #360d1d 45%, #240913 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(244,114,182,0.2) 0%, rgba(244,114,182,0) 54%)',
        glass: 'rgba(244,114,182,0.12)',
        border: 'rgba(244,114,182,0.35)',
        accent: '#f43f5e',
    },
    {
        id: 'royal-indigo',
        name: 'Royal Indigo',
        logo: 'RI',
        background:
            'linear-gradient(180deg, #29235a 0%, #1f1b46 45%, #171434 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(165,180,252,0.2) 0%, rgba(165,180,252,0) 54%)',
        glass: 'rgba(165,180,252,0.12)',
        border: 'rgba(165,180,252,0.36)',
        accent: '#818cf8',
    },
    {
        id: 'graphite',
        name: 'Graphite',
        logo: 'GP',
        background:
            'linear-gradient(180deg, #3a3a3a 0%, #2c2c2c 45%, #202020 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(229,231,235,0.16) 0%, rgba(229,231,235,0) 54%)',
        glass: 'rgba(229,231,235,0.1)',
        border: 'rgba(229,231,235,0.32)',
        accent: '#f3f4f6',
    },
    {
        id: 'forest-deep',
        name: 'Forest Deep',
        logo: 'FR',
        background:
            'linear-gradient(180deg, #153724 0%, #112b1c 45%, #0a1e14 100%)',
        edgeGlow:
            'radial-gradient(130% 92% at 0% 0%, rgba(74,222,128,0.18) 0%, rgba(74,222,128,0) 54%)',
        glass: 'rgba(74,222,128,0.11)',
        border: 'rgba(74,222,128,0.34)',
        accent: '#4ade80',
    },
];

const SidebarCustom = ({ loading }: SidebarCustom) => {
    const [collapsed, setCollapsed] = useState(false);
    const [isSidebarTransitioning, setIsSidebarTransitioning] = useState(false);
    const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
    const [showThemePopup, setShowThemePopup] = useState(false);
    const [fadeFromTheme, setFadeFromTheme] = useState<SidebarTheme | null>(
        null,
    );
    const [isFadingTheme, setIsFadingTheme] = useState(false);
    const toggleTimerRef = useRef<number | null>(null);
    const [themeId, setThemeId] = useState(SIDEBAR_THEMES[0].id);
    const [backgroundMode, setBackgroundMode] =
        useState<BackgroundMode>('default');
    const [isSettingsHydrated, setIsSettingsHydrated] = useState(false);
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const activeTheme =
        SIDEBAR_THEMES.find((theme) => theme.id === themeId) ??
        SIDEBAR_THEMES[0];
    const accentRgb = hexToRgb(activeTheme.accent);
    const activeThemeSurface = getThemeSurface(activeTheme.background);

    const toggleMenu = (key: string) => {
        setOpenMenu((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleSelectTheme = (nextTheme: SidebarTheme) => {
        if (nextTheme.id === themeId) return;

        setFadeFromTheme(activeTheme);
        setIsFadingTheme(true);
        setThemeId(nextTheme.id);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => setIsFadingTheme(false));
        });
    };

    useEffect(() => {
        if (openMenu) {
            localStorage.setItem('sidebar-open-menu', JSON.stringify(openMenu));
        } else {
            localStorage.removeItem('sidebar-open-menu');
        }
    }, [openMenu]);

    useEffect(() => {
        let isMounted = true;

        const loadSettings = async () => {
            const [savedTheme, savedMode] = await Promise.all([
                getSettingFromIndexedDb(SIDEBAR_THEME_KEY),
                getSettingFromIndexedDb(SIDEBAR_BACKGROUND_MODE_KEY),
            ]);

            if (!isMounted) return;

            if (
                savedTheme &&
                SIDEBAR_THEMES.some((theme) => theme.id === savedTheme)
            ) {
                setThemeId(savedTheme);
            }

            if (
                savedMode === 'default' ||
                savedMode === 'gradient' ||
                savedMode === 'no-circles'
            ) {
                setBackgroundMode(savedMode);
            }

            setIsSettingsHydrated(true);
        };

        void loadSettings();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (!isSettingsHydrated) return;
        void setSettingToIndexedDb(SIDEBAR_THEME_KEY, themeId);
    }, [isSettingsHydrated, themeId]);

    useEffect(() => {
        if (!isSettingsHydrated) return;
        void setSettingToIndexedDb(SIDEBAR_BACKGROUND_MODE_KEY, backgroundMode);
    }, [backgroundMode, isSettingsHydrated]);

    useEffect(() => {
        if (typeof document === 'undefined') return;

        const root = document.documentElement;
        root.style.setProperty(
            '--mes-theme-accent-rgb',
            `${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}`,
        );
        root.style.setProperty('--mes-theme-border', activeTheme.border);
        root.style.setProperty('--mes-theme-glass', activeTheme.glass);
        root.style.setProperty('--mes-theme-bg', activeTheme.background);
        root.style.setProperty('--mes-theme-edge-glow', activeTheme.edgeGlow);
        root.style.setProperty('--mes-theme-surface', activeThemeSurface);

        const modeVars: Record<
            BackgroundMode,
            { gradOpacity: string; circleOpacity: string }
        > = {
            default: { gradOpacity: '0.75', circleOpacity: '1' },
            gradient: { gradOpacity: '1', circleOpacity: '0' },
            'no-circles': { gradOpacity: '0.6', circleOpacity: '0' },
        };

        root.style.setProperty(
            '--mes-bg-gradient-opacity',
            modeVars[backgroundMode].gradOpacity,
        );
        root.style.setProperty(
            '--mes-bg-circles-opacity',
            modeVars[backgroundMode].circleOpacity,
        );
    }, [
        accentRgb.b,
        accentRgb.g,
        accentRgb.r,
        activeTheme.background,
        activeTheme.edgeGlow,
        activeTheme.border,
        activeTheme.glass,
        activeThemeSurface,
        backgroundMode,
    ]);

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth >= 1024) {
                setCollapsed(false);
            }
        };

        onResize();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        return () => {
            if (toggleTimerRef.current !== null) {
                window.clearTimeout(toggleTimerRef.current);
            }
        };
    }, []);

    return (
        <div
            className={`relative flex h-full flex-col overflow-hidden transition-[width] ease-out ${
                collapsed ? 'w-[76px]' : 'w-64'
            }`}
            style={{
                backgroundColor: activeThemeSurface,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                transitionDuration: `${SIDEBAR_TOGGLE_MS}ms`,
                contain: 'layout paint',
            }}
        >
            <div
                className={`pointer-events-none absolute inset-0 z-[1] transition-opacity duration-150 ${
                    isSidebarTransitioning ? 'opacity-0' : 'opacity-100'
                }`}
            >
                <div
                    className="absolute -top-6 -left-10 h-24 w-24 rounded-full"
                    style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.34)',
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 24px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.28)`,
                        opacity: collapsed ? 0.3 : 0.58,
                        transition: 'opacity 240ms ease',
                    }}
                />
                <div
                    className="absolute top-16 -right-8 h-16 w-16 rounded-full"
                    style={{
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.38), 0 8px 18px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.22)`,
                        opacity: collapsed ? 0.2 : 0.45,
                        transition: 'opacity 240ms ease',
                    }}
                />
                <div
                    className="absolute bottom-24 -left-7 h-16 w-16 rounded-full"
                    style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.26)',
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.34), 0 10px 20px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.18)`,
                        opacity: collapsed ? 0.25 : 0.42,
                        transition: 'opacity 240ms ease',
                    }}
                />
                <div
                    className="absolute right-4 bottom-20 h-20 w-20 rounded-full"
                    style={{
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.24)',
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.34), 0 12px 26px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.22)`,
                        opacity: collapsed ? 0.2 : 0.36,
                        transition: 'opacity 240ms ease',
                    }}
                />
                <div
                    className="absolute top-1/2 -left-6 h-10 w-10 rounded-full"
                    style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 8px 18px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.2)`,
                        opacity: collapsed ? 0.14 : 0.28,
                    }}
                />
                <div
                    className="absolute top-3/4 -right-4 h-12 w-12 rounded-full"
                    style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.18)',
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.24), 0 7px 16px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.16)`,
                        opacity: collapsed ? 0.1 : 0.24,
                    }}
                />
            </div>

            {fadeFromTheme && (
                <div
                    className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 ${
                        isFadingTheme ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                        backgroundColor: getThemeSurface(fadeFromTheme.background),
                    }}
                    onTransitionEnd={() => {
                        if (!isFadingTheme) setFadeFromTheme(null);
                    }}
                />
            )}

            <SidebarHeader
                collapsed={collapsed}
                theme={activeTheme}
                collapseManual={() => {
                    if (toggleTimerRef.current !== null) {
                        window.clearTimeout(toggleTimerRef.current);
                    }

                    setIsSidebarTransitioning(true);
                    setCollapsed((value) => {
                        const nextCollapsed = !value;
                        if (nextCollapsed) setOpenMenu({});
                        return nextCollapsed;
                    });
                    setShowThemePopup(false);

                    toggleTimerRef.current = window.setTimeout(() => {
                        setIsSidebarTransitioning(false);
                    }, SIDEBAR_TOGGLE_MS + 20);
                }}
            />

            <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2 p-3 pt-2">
                <div
                    className={`flex flex-col overflow-y-auto pr-1 ${collapsed ? 'gap-y-3' : 'gap-y-5'}`}
                >
                    {sidebarMenus.map((menu) => (
                        <div key={menu.key ?? menu.header}>
                            {!collapsed && (
                                <div
                                    className="w-full border-b pb-2 text-[11px] font-medium tracking-[0.08em] text-white/80 uppercase"
                                    style={{ borderColor: activeTheme.border }}
                                >
                                    {menu.header}
                                </div>
                            )}

                            <div
                                className={`flex flex-col gap-y-2 ${collapsed ? 'mt-1' : 'mt-3'}`}
                            >
                                {menu.sub.map((submenu) => (
                                    <SidebarItem
                                        header={menu.header}
                                        key={submenu.key}
                                        loading={loading}
                                        icon={submenu.icon}
                                        label={submenu.label}
                                        href={submenu.href}
                                        subItems={submenu.subItems ?? []}
                                        openMenu={openMenu}
                                        toggleMenu={toggleMenu}
                                        collapsed={collapsed}
                                        theme={activeTheme}
                                        isTransitioning={isSidebarTransitioning}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="relative mt-auto pt-2">
                    <button
                        type="button"
                        onClick={() => {
                            setShowThemePopup(true);
                        }}
                        className={`group flex w-full items-center rounded-xl border text-white transition-colors ${
                            collapsed
                                ? 'h-11 justify-center border-white/15 bg-white/6'
                                : 'h-12 justify-start gap-3 border-white/20 bg-white/8 px-3 hover:bg-white/12'
                        } ${isSidebarTransitioning ? 'pointer-events-none opacity-80' : ''}`}
                        style={{
                            borderColor: collapsed
                                ? 'rgba(255,255,255,0.16)'
                                : activeTheme.border,
                        }}
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                            <BgColorsOutlined />
                        </span>
                        {!collapsed && (
                            <div className="flex flex-1 items-center justify-between leading-tight">
                                <div className="text-xs font-semibold">
                                    <div>Select Theme</div>
                                    <div className="text-[10px] text-white/70">
                                        Pilih warna sidebar
                                    </div>
                                </div>
                                <span
                                    className="rounded-md border px-1.5 py-0.5 text-[10px] font-semibold"
                                    style={{
                                        borderColor: activeTheme.border,
                                        backgroundColor:
                                            'rgba(255,255,255,0.08)',
                                    }}
                                >
                                    {activeTheme.logo}
                                </span>
                            </div>
                        )}
                    </button>
                </div>
            </div>

            {showThemePopup &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                    className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 backdrop-blur-sm"
                    onClick={() => setShowThemePopup(false)}
                >
                    <div
                        className="w-full max-w-[520px] rounded-2xl border p-4 text-white shadow-2xl"
                        style={{
                            borderColor: activeTheme.border,
                            backgroundImage: `radial-gradient(circle at 15% 20%, rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.28) 0%, rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0) 38%), ${activeTheme.edgeGlow}, ${activeTheme.background}`,
                            boxShadow: `0 24px 56px rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.35)`,
                        }}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <div className="text-sm font-semibold">
                                    Theme Sidebar
                                </div>
                                <div className="text-[11px] text-white/70">
                                    Pilih tema, mode background, dan mode tampilan
                                </div>
                            </div>
                            <button
                                type="button"
                                className="rounded-lg border border-white/25 px-2 py-1 text-xs hover:bg-white/10"
                                onClick={() => setShowThemePopup(false)}
                            >
                                Tutup
                            </button>
                        </div>

                        <div
                            className="mb-3 border-t pt-3"
                            style={{ borderColor: 'rgba(255,255,255,0.22)' }}
                        >
                            <div className="mb-2 text-[11px] tracking-wide text-white/80">
                                Mode Tampilan
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                {[
                                    { id: 'light' as const, label: 'Terang' },
                                    { id: 'dark' as const, label: 'Gelap' },
                                ].map((mode) => {
                                    const activeMode =
                                        resolvedAppearance === mode.id;
                                    return (
                                        <button
                                            key={mode.id}
                                            type="button"
                                            onClick={() =>
                                                updateAppearance(mode.id)
                                            }
                                            className={`rounded-lg border px-2 py-1.5 text-[10px] font-semibold text-white transition-colors ${
                                                activeMode
                                                    ? 'bg-white/18'
                                                    : 'bg-white/6 hover:bg-white/12'
                                            }`}
                                            style={{
                                                borderColor: activeMode
                                                    ? activeTheme.accent
                                                    : 'rgba(255,255,255,0.2)',
                                            }}
                                        >
                                            {mode.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="max-h-[42vh] space-y-1.5 overflow-auto pr-1">
                            {SIDEBAR_THEMES.map((theme) => {
                                const isActiveTheme = theme.id === themeId;

                                return (
                                    <button
                                        key={theme.id}
                                        type="button"
                                        title={theme.name}
                                        onClick={() => handleSelectTheme(theme)}
                                        className={`flex w-full items-center gap-2 rounded-lg border px-2 py-2 text-left transition-colors duration-150 ${
                                            isActiveTheme
                                                ? 'bg-white/16'
                                                : 'hover:bg-white/10'
                                        }`}
                                        style={{
                                            borderColor: isActiveTheme
                                                ? theme.accent
                                                : 'rgba(255,255,255,0.25)',
                                        }}
                                    >
                                        <span
                                            className="relative h-6 w-6 shrink-0 rounded-md border"
                                            style={{
                                                backgroundImage: `${theme.edgeGlow}, ${theme.background}`,
                                                borderColor: isActiveTheme
                                                    ? theme.accent
                                                    : 'rgba(255,255,255,0.25)',
                                            }}
                                        >
                                            <span
                                                className="absolute right-[-7px] bottom-[-7px] rounded border px-1 py-[1px] text-[8px] leading-none font-semibold text-white"
                                                style={{
                                                    backgroundColor:
                                                        'rgba(0,0,0,0.35)',
                                                    borderColor:
                                                        'rgba(255,255,255,0.2)',
                                                }}
                                            >
                                                {theme.logo}
                                            </span>
                                        </span>
                                        <span className="truncate text-xs text-white">
                                            {theme.name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div
                            className="mt-3 border-t pt-3"
                            style={{ borderColor: 'rgba(255,255,255,0.22)' }}
                        >
                            <div className="mb-2 text-[11px] tracking-wide text-white/80">
                                Tampilan Background
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                                {[
                                    {
                                        id: 'default' as BackgroundMode,
                                        label: 'Default',
                                    },
                                    {
                                        id: 'gradient' as BackgroundMode,
                                        label: 'Gradasi',
                                    },
                                    {
                                        id: 'no-circles' as BackgroundMode,
                                        label: 'Tanpa Lingkaran',
                                    },
                                ].map((mode) => {
                                    const activeMode = backgroundMode === mode.id;
                                    return (
                                        <button
                                            key={mode.id}
                                            type="button"
                                            onClick={() =>
                                                setBackgroundMode(mode.id)
                                            }
                                            className={`rounded-lg border px-2 py-1.5 text-[10px] font-semibold text-white transition-colors ${
                                                activeMode
                                                    ? 'bg-white/18'
                                                    : 'bg-white/6 hover:bg-white/12'
                                            }`}
                                            style={{
                                                borderColor: activeMode
                                                    ? activeTheme.accent
                                                    : 'rgba(255,255,255,0.2)',
                                            }}
                                        >
                                            {mode.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>,
                    document.body,
                )}
        </div>
    );
};

export default SidebarCustom;
