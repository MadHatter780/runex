import { Link } from '@inertiajs/react';
import { ChevronLast, X } from 'lucide-react';
import { useEffect, type Dispatch, type SetStateAction } from 'react';

import type { MenuItem, MenuSection } from '@/pages/v2/layouts/pme-types';
import { logout } from '@/routes';

type SidebarProps = {
    sidebarCollapsed: boolean;
    setSidebarCollapsed: Dispatch<SetStateAction<boolean>>;
    menuSections: MenuSection[];
    themeMode: 'light' | 'dark';
    isDrawerMode: boolean;
    isDrawerOpen: boolean;
    setIsDrawerOpen: Dispatch<SetStateAction<boolean>>;
};

const SidebarItem = ({
    item,
    collapsed,
    themeMode,
}: {
    item: MenuItem;
    collapsed: boolean;
    themeMode: 'light' | 'dark';
}) => {
    const Icon = item.icon;
    const isDarkMode = themeMode === 'dark';
    const itemClassName = `flex w-full items-center rounded-lg px-3 py-2.5 text-sm transition-colors ${
        collapsed ? 'justify-center' : 'gap-x-3'
    } ${
        item.active
            ? isDarkMode
                ? 'bg-[#202020] font-semibold text-[#f4f5f8] ring-1 ring-cyan-400/20'
                : 'bg-slate-100 font-semibold text-slate-900'
            : isDarkMode
              ? 'text-[#a6adbb] hover:bg-[#181818] hover:text-[#f4f5f8]'
              : 'text-slate-600 hover:bg-slate-50'
    }`;
    const content = (
        <>
            <Icon
                size={18}
                className={`shrink-0 ${isDarkMode ? 'text-[#a6adbb]' : 'text-slate-500'}`}
            />
            {!collapsed && (
                <>
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                        <span
                            className={`ml-auto rounded-full px-2 py-0.5 text-[11px] ${
                                isDarkMode
                                    ? 'bg-[#202020] text-[#d8dce3]'
                                    : 'bg-slate-200 text-slate-700'
                            }`}
                        >
                            {item.badge}
                        </span>
                    )}
                </>
            )}
        </>
    );

    if (item.href) {
        return (
            <Link
                href={item.href}
                className={itemClassName}
                title={collapsed ? item.label : undefined}
            >
                {content}
            </Link>
        );
    }

    if (item.action === 'logout') {
        return (
            <Link
                href={logout()}
                as="button"
                className={itemClassName}
                title={collapsed ? item.label : undefined}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={itemClassName}
            title={collapsed ? item.label : undefined}
        >
            {content}
        </button>
    );
};

const SidebarSection = ({
    section,
    collapsed,
    themeMode,
}: {
    section: MenuSection;
    collapsed: boolean;
    themeMode: 'light' | 'dark';
}) => (
    <section className="space-y-2">
        {!collapsed && (
            <p
                className={`px-1 text-[11px] font-semibold tracking-wider uppercase ${
                    themeMode === 'dark' ? 'text-[#7f8898]' : 'text-slate-400'
                }`}
            >
                {section.title}
            </p>
        )}
        <div className="space-y-1">
            {section.items.map((item) => (
                <div key={item.label}>
                    <SidebarItem
                        item={item}
                        collapsed={collapsed}
                        themeMode={themeMode}
                    />
                </div>
            ))}
        </div>
    </section>
);

export default function Sidebar({
    sidebarCollapsed,
    setSidebarCollapsed,
    menuSections,
    themeMode,
    isDrawerMode,
    isDrawerOpen,
    setIsDrawerOpen,
}: SidebarProps) {
    const isDarkMode = themeMode === 'dark';
    const isCollapsed = isDrawerMode ? false : sidebarCollapsed;

    useEffect(() => {
        if (!isDrawerMode || !isDrawerOpen) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsDrawerOpen(false);
            }
        };

        window.addEventListener('keydown', handleEscape);
        return () => {
            window.removeEventListener('keydown', handleEscape);
        };
    }, [isDrawerMode, isDrawerOpen, setIsDrawerOpen]);

    const sidebarContent = (
        <>
            <nav
                className={`flex h-20 items-center overflow-hidden border-b px-3 ${
                    isDarkMode
                        ? 'border-[#2a2a2a] bg-[#111111] text-[#f4f5f8]'
                        : 'border-slate-200 text-black'
                } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
            >
                {isCollapsed ? (
                    <button
                        type="button"
                        onClick={() =>
                            setSidebarCollapsed((prevState) => !prevState)
                        }
                        className={`rounded-md p-1 ${
                            isDarkMode
                                ? 'hover:bg-[#202020]'
                                : 'hover:bg-slate-100'
                        }`}
                        aria-label="Expand sidebar"
                    >
                        <img
                            src="/runex.svg"
                            alt="Runex Logo"
                            className="h-10 w-10"
                        />
                    </button>
                ) : (
                    <>
                        <div className="flex min-w-0 flex-1 flex-row items-center gap-x-3 overflow-hidden">
                            <img
                                src="/runex.svg"
                                alt="Runex Logo"
                                className="h-10 w-auto shrink-0"
                            />
                            <div className="min-w-0 overflow-hidden">
                                <div
                                    className={`overflow-hidden text-2xl leading-none font-black tracking-wider text-ellipsis whitespace-nowrap ${
                                        isDarkMode
                                            ? 'text-white'
                                            : 'bg-gradient-to-r from-[#8A002A] via-[#56003F] to-[#1F1B8F] bg-clip-text text-transparent'
                                    }`}
                                >
                                    RUNEX
                                </div>
                                <p
                                    className={`truncate overflow-hidden text-[8px] leading-tight font-medium tracking-[0.12em] whitespace-nowrap uppercase ${
                                        isDarkMode
                                            ? 'text-white/75'
                                            : 'text-slate-500'
                                    }`}
                                >
                                    Run Better. Think Smarter.
                                </p>
                            </div>
                        </div>

                        {isDrawerMode ? (
                            <button
                                type="button"
                                onClick={() => setIsDrawerOpen(false)}
                                className={`rounded-md border p-1 ${
                                    isDarkMode
                                        ? 'border-[#2a2a2a] text-[#a6adbb] hover:border-cyan-400/40 hover:bg-[#202020] hover:text-white'
                                        : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                                }`}
                                aria-label="Close sidebar"
                            >
                                <X size={18} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() =>
                                    setSidebarCollapsed(
                                        (prevState) => !prevState,
                                    )
                                }
                                className={`rounded-md border p-1 ${
                                    isDarkMode
                                        ? 'border-[#2a2a2a] text-[#a6adbb] hover:border-cyan-400/40 hover:bg-[#202020] hover:text-white'
                                        : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                                }`}
                                aria-label="Collapse sidebar"
                            >
                                <ChevronLast
                                    size={18}
                                    className="transition-transform"
                                />
                            </button>
                        )}
                    </>
                )}
            </nav>

            <div className="flex-1 space-y-6 overflow-x-hidden overflow-y-auto px-4 py-6">
                {menuSections.map((section) => (
                    <div key={section.title}>
                        <SidebarSection
                            section={section}
                            collapsed={isCollapsed}
                            themeMode={themeMode}
                        />
                    </div>
                ))}
            </div>
        </>
    );

    if (isDrawerMode) {
        return (
            <>
                <div
                    className={`fixed inset-0 z-40 transition-opacity duration-200 ${
                        isDrawerOpen
                            ? 'pointer-events-auto bg-slate-950/55 opacity-100'
                            : 'pointer-events-none bg-slate-950/0 opacity-0'
                    }`}
                    onClick={() => setIsDrawerOpen(false)}
                    aria-hidden="true"
                />
                <aside
                    className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[84vw] flex-col overflow-hidden border-r shadow-2xl transition-transform duration-200 ${
                        isDarkMode
                            ? 'border-[#2a2a2a] bg-[#111111] text-[#f4f5f8]'
                            : 'border-slate-200 bg-white text-slate-800'
                    } ${isDrawerOpen ? 'translate-x-0' : '-translate-x-full'}`}
                >
                    {sidebarContent}
                </aside>
            </>
        );
    }

    return (
        <aside
            className={`flex h-screen shrink-0 flex-col overflow-hidden border-r transition-all duration-200 ${
                isDarkMode
                    ? 'border-[#2a2a2a] bg-[#111111] text-[#f4f5f8] shadow-none'
                    : 'border-slate-200 bg-white text-slate-800'
            } ${sidebarCollapsed ? 'w-20' : 'w-72'}`}
        >
            {sidebarContent}
        </aside>
    );
}
