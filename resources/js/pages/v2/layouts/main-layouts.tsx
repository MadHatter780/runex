import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

import { useAppearance } from '@/hooks/use-appearance';
import Navbar from '@/pages/v2/layouts/navbar';
import { getMenuSections, notifications } from '@/pages/v2/layouts/pme-data';
import Sidebar from '@/pages/v2/layouts/sidebar';
import { type SharedData } from '@/types';

type MainLayoutsProps = {
    children: ReactNode | ((context: { themeMode: ThemeMode }) => ReactNode);
    title?: string;
    optional?: string;
    headerName?: string;
    fullscreen?: boolean;
};

type PageProps = {
    headerName?: string;
};

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'pme-theme-mode';
const SIDEBAR_COLLAPSED_STORAGE_KEY = 'pme-sidebar-collapsed';
const DRAWER_BREAKPOINT_PX = 1024;

function resolveHeaderNameFromPath(path: string): string {
    const segments = path.split('/').filter(Boolean);

    if (segments.length === 0) {
        return 'Home';
    }

    const lastSegment = segments[segments.length - 1];

    return decodeURIComponent(lastSegment)
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function MainLayouts({
    children,
    title,
    headerName: headerNameProp,
    optional,
    fullscreen = false,
}: MainLayoutsProps) {
    const page = usePage<SharedData & PageProps>();
    const { updateAppearance } = useAppearance();
    const userRole = page.props.auth.user?.role;
    const currentPath = page.url.split('?')[0];
    const pageHeaderName =
        page.props.headerName ?? resolveHeaderNameFromPath(currentPath);
    const headerName = headerNameProp ?? pageHeaderName;
    const pageTitle = title ?? headerName;
    const menuSections = getMenuSections(
        userRole,
        currentPath,
        page.props.sidebarLokasi ?? [],
    );
    const rootMenuPaths = new Set(
        menuSections.flatMap((section) =>
            section.items
                .map((item) =>
                    typeof item.href === 'string'
                        ? item.href.split('?')[0]
                        : null,
                )
                .filter((path): path is string => path !== null),
        ),
    );
    const showBackButton = !rootMenuPaths.has(currentPath);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window === 'undefined') return false;
        return (
            window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) ===
            'true'
        );
    });
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isDrawerMode, setIsDrawerMode] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.innerWidth <= DRAWER_BREAKPOINT_PX;
    });
    const [showNotifications, setShowNotifications] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
        if (typeof window === 'undefined') return 'light';
        const storedThemeMode = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (storedThemeMode === 'light' || storedThemeMode === 'dark') {
            return storedThemeMode;
        }
        return 'light';
    });
    const isDarkMode = themeMode === 'dark';
    const sfProFont =
        "'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    const unreadCount = notifications.filter(
        (notification) => notification.unread,
    ).length;

    useEffect(() => {
        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
        };
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
        updateAppearance(themeMode);
    }, [themeMode, updateAppearance]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        window.localStorage.setItem(
            SIDEBAR_COLLAPSED_STORAGE_KEY,
            String(sidebarCollapsed),
        );
    }, [sidebarCollapsed]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const syncDrawerMode = () => {
            setIsDrawerMode(window.innerWidth <= DRAWER_BREAKPOINT_PX);
        };

        syncDrawerMode();
        window.addEventListener('resize', syncDrawerMode);

        return () => {
            window.removeEventListener('resize', syncDrawerMode);
        };
    }, []);

    useEffect(() => {
        const removeStart = router.on('start', (event) => {
            if (typeof window === 'undefined') {
                return;
            }

            const targetUrl = new URL(
                event.detail.visit.url,
                window.location.origin,
            );

            if (targetUrl.pathname !== window.location.pathname) {
                setIsPageLoading(true);
                setShowNotifications(false);
                setIsDrawerOpen(false);
            }
        });

        const removeFinish = router.on('finish', () => {
            setIsPageLoading(false);
        });

        const removeError = router.on('error', () => {
            setIsPageLoading(false);
        });

        const removeHttpException = router.on('httpException', () => {
            setIsPageLoading(false);
        });

        const removeNetworkError = router.on('networkError', () => {
            setIsPageLoading(false);
        });

        return () => {
            removeStart();
            removeFinish();
            removeError();
            removeHttpException();
            removeNetworkError();
        };
    }, []);

    return (
        <>
            <Head title={pageTitle} />
            <div
                className={`flex h-screen w-screen flex-row overflow-hidden overscroll-none ${
                    isDarkMode
                        ? 'theme-dark dark bg-[#090909] text-[#f4f5f8]'
                        : 'theme-light bg-slate-100 text-slate-800'
                }`}
                style={{ fontFamily: sfProFont }}
            >
                {isPageLoading ? (
                    <div className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] overflow-hidden bg-slate-900/10">
                        <div className="h-full w-full animate-pulse bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500" />
                    </div>
                ) : null}

                {!fullscreen ? (
                    <Sidebar
                        sidebarCollapsed={sidebarCollapsed}
                        setSidebarCollapsed={setSidebarCollapsed}
                        menuSections={menuSections}
                        themeMode={themeMode}
                        isDrawerMode={isDrawerMode}
                        isDrawerOpen={isDrawerOpen}
                        setIsDrawerOpen={setIsDrawerOpen}
                    />
                ) : null}

                <div
                    className={`flex h-screen min-w-0 flex-1 flex-col ${
                        isDarkMode ? 'bg-[#090909]' : 'bg-slate-100'
                    }`}
                >
                    {!fullscreen ? (
                        <Navbar
                            headerName={headerName}
                            showBackButton={showBackButton}
                            showNotifications={showNotifications}
                            setShowNotifications={setShowNotifications}
                            notifications={notifications}
                            unreadCount={unreadCount}
                            themeMode={themeMode}
                            isDrawerMode={isDrawerMode}
                            onOpenSidebar={() => setIsDrawerOpen(true)}
                            onToggleTheme={() =>
                                setThemeMode((prevMode) =>
                                    prevMode === 'dark' ? 'light' : 'dark',
                                )
                            }
                        />
                    ) : null}
                    <div
                        className={`flex-1 overflow-y-scroll overscroll-none [scrollbar-gutter:stable] ${optional ?? ''}`}
                        onWheelCapture={(event) => event.stopPropagation()}
                    >
                        {typeof children === 'function'
                            ? children({ themeMode })
                            : children}
                    </div>
                </div>
            </div>
        </>
    );
}
