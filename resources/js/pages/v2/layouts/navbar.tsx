import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Bell,
    ChevronDown,
    Menu,
    Moon,
    Search,
    Settings,
    Sun,
} from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getNotificationToneClass } from '@/pages/v2/layouts/pme-data';
import type { NotificationItem } from '@/pages/v2/layouts/pme-types';
import { logout } from '@/routes';
import { type SharedData } from '@/types';

type NavbarProps = {
    headerName: string;
    showBackButton: boolean;
    showNotifications: boolean;
    setShowNotifications: Dispatch<SetStateAction<boolean>>;
    notifications: NotificationItem[];
    unreadCount: number;
    themeMode: 'light' | 'dark';
    isDrawerMode: boolean;
    onOpenSidebar: () => void;
    onToggleTheme: () => void;
};

export default function Navbar({
    headerName,
    showBackButton,
    showNotifications,
    setShowNotifications,
    notifications,
    unreadCount,
    themeMode,
    isDrawerMode,
    onOpenSidebar,
    onToggleTheme,
}: NavbarProps) {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const isDarkMode = themeMode === 'dark';
    const user = auth.user;
    const userName = user?.name ?? 'Guest';
    const userEmail = user?.email ?? '-';
    const userRole = user?.role;
    const userInitials =
        userName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('') || 'G';
    const currentPath = page.url.split('?')[0];
    const breadcrumbSegments = currentPath
        .split('/')
        .filter(Boolean)
        .map((segment) =>
            decodeURIComponent(segment)
                .replace(/-/g, ' ')
                .replace(/\b\w/g, (char) => char.toUpperCase()),
        )
        .filter((segment) => segment !== '');
    const resolvedBreadcrumbSegments =
        breadcrumbSegments.length > 0 ? breadcrumbSegments : ['Home'];
    const handleBack = () => {
        if (typeof window === 'undefined') {
            return;
        }

        if (window.history.length > 1) {
            window.history.back();
            return;
        }

        router.visit('/dashboard', {
            preserveScroll: true,
        });
    };

    return (
        <nav
            className={`sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between border-b px-3 backdrop-blur sm:px-4 lg:px-6 ${
                isDarkMode
                    ? 'border-[#2a2a2a] bg-[#111111]/95 shadow-none'
                    : 'border-slate-200 bg-white/95'
            }`}
        >
            <div className="flex min-w-0 items-center gap-2">
                {showBackButton ? (
                    <button
                        type="button"
                        onClick={handleBack}
                        className={`rounded-lg border p-2 transition-colors ${
                            isDarkMode
                                ? 'border-[#2a2a2a] bg-[#181818] text-[#d8dce3] hover:border-cyan-400/40 hover:bg-[#202020] hover:text-white'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                        aria-label="Kembali"
                    >
                        <ArrowLeft size={18} />
                    </button>
                ) : null}
                {isDrawerMode ? (
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        className={`rounded-lg border p-2 transition-colors ${
                            isDarkMode
                                ? 'border-[#2a2a2a] bg-[#181818] text-[#d8dce3] hover:border-cyan-400/40 hover:bg-[#202020] hover:text-white'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                        aria-label="Open sidebar"
                    >
                        <Menu size={18} />
                    </button>
                ) : null}
                <div className="hidden items-center gap-1.5 text-xs tracking-wide sm:flex">
                    {resolvedBreadcrumbSegments.map((segment, index) => {
                        const isLastSegment =
                            index === resolvedBreadcrumbSegments.length - 1;

                        return (
                            <div
                                key={`${segment}-${index}`}
                                className="flex items-center gap-1.5"
                            >
                                {index > 0 ? (
                                    <span className="text-slate-500">
                                        {'>'}
                                    </span>
                                ) : null}
                                <span
                                    className={
                                        isLastSegment
                                            ? isDarkMode
                                                ? 'font-semibold text-[#f4f5f8]'
                                                : 'font-semibold text-slate-900'
                                            : isDarkMode
                                              ? 'text-[#7f8898]'
                                              : 'text-slate-400'
                                    }
                                >
                                    {segment}
                                </span>
                            </div>
                        );
                    })}
                </div>
                <h1 className="max-w-[42vw] truncate text-sm font-semibold sm:hidden sm:max-w-none">
                    {headerName}
                </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <div
                    className={`hidden h-10 w-72 items-center rounded-lg border px-3 ${
                        isDarkMode
                            ? 'border-[#2a2a2a] bg-[#181818]/90'
                            : 'border-slate-200 bg-white'
                    }`}
                >
                    <Search
                        size={16}
                        className={
                            isDarkMode ? 'text-slate-400' : 'text-slate-400'
                        }
                    />
                    <input
                        type="text"
                        placeholder="Cari panel, data, atau lokasi..."
                        className={`w-full bg-transparent pl-2 text-sm outline-none ${
                            isDarkMode
                                ? 'text-[#f4f5f8] placeholder:text-[#7f8898]'
                                : 'text-slate-700 placeholder:text-slate-400'
                        }`}
                    />
                </div>

                <button
                    type="button"
                    onClick={onToggleTheme}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        isDarkMode
                            ? 'border-[#2a2a2a] bg-[#181818] text-[#d8dce3] hover:border-cyan-400/40 hover:bg-[#202020] hover:text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                    title={
                        isDarkMode
                            ? 'Ganti ke Light Mode'
                            : 'Ganti ke Dark Mode'
                    }
                >
                    {isDarkMode ? <Sun size={15} /> : <Moon size={15} />}
                    <span className="hidden sm:inline">
                        {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                    </span>
                </button>

                <div className="relative hidden">
                    <button
                        type="button"
                        onClick={() =>
                            setShowNotifications((prevState) => !prevState)
                        }
                        className="relative rounded-lg border border-sky-200 bg-gradient-to-br from-sky-50 to-blue-100 p-2 text-sky-700 hover:from-sky-100 hover:to-blue-100"
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-red-500 px-1 text-[10px] font-semibold text-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div
                            className={`absolute top-12 right-0 z-20 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border shadow-xl ${
                                isDarkMode
                                    ? 'border-slate-700 bg-slate-900'
                                    : 'border-sky-100 bg-white'
                            }`}
                        >
                            <div className="flex items-center justify-between bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-[10px] font-bold tracking-wide text-white">
                                        PME
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            Semua Notifikasi
                                        </p>
                                        <p className="text-[11px] text-white/80">
                                            Power Monitoring
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowNotifications(false)}
                                    className="rounded-md bg-white/20 px-2 py-1 text-xs text-white hover:bg-white/30"
                                >
                                    Tutup
                                </button>
                            </div>

                            <div
                                className={`max-h-80 space-y-2 overflow-y-auto p-3 ${
                                    isDarkMode
                                        ? 'bg-slate-900'
                                        : 'bg-gradient-to-b from-white to-sky-50/50'
                                }`}
                            >
                                {notifications.map((notification) => {
                                    const toneClass = getNotificationToneClass(
                                        notification.tone,
                                    );

                                    return (
                                        <div
                                            key={notification.id}
                                            className={`rounded-xl border p-3 shadow-sm ${
                                                toneClass.card
                                            } ${
                                                notification.unread
                                                    ? 'ring-1 ring-white/70'
                                                    : ''
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <p
                                                    className={`flex items-center gap-2 text-sm font-semibold ${toneClass.title}`}
                                                >
                                                    <span
                                                        className={`h-2.5 w-2.5 rounded-full ${toneClass.dot}`}
                                                    />
                                                    {notification.title}
                                                </p>
                                                <span
                                                    className={`text-[11px] ${toneClass.time}`}
                                                >
                                                    {notification.time}
                                                </span>
                                            </div>
                                            <p
                                                className={`mt-1 text-xs ${
                                                    isDarkMode
                                                        ? 'text-slate-300'
                                                        : 'text-slate-600'
                                                }`}
                                            >
                                                {notification.message}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className={`hidden rounded-lg border p-2 transition-colors ${
                        isDarkMode
                            ? 'border-[#2a2a2a] text-[#a6adbb] hover:bg-[#202020]'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                >
                    <Settings size={18} />
                </button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className={`hidden items-center gap-2 rounded-lg border px-2 py-1.5 transition-colors lg:flex ${
                                isDarkMode
                                    ? 'border-[#2a2a2a] bg-[#181818] hover:border-cyan-400/40 hover:bg-[#202020]'
                                    : 'border-slate-200 hover:bg-slate-100'
                            }`}
                        >
                            <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                                    isDarkMode
                                        ? 'bg-[#202020] text-[#f4f5f8] ring-1 ring-white/8'
                                        : 'bg-slate-900 text-white'
                                }`}
                            >
                                {userInitials}
                            </div>
                            <div className="text-left">
                                <p className="text-xs text-slate-400">
                                    {userRole === 'superadmin'
                                        ? 'Superadmin'
                                        : userRole === 'admin'
                                          ? 'Admin'
                                          : userRole === 'admin-pt'
                                            ? 'Admin PT'
                                            : userRole === 'operator'
                                              ? 'Operator'
                                              : 'Guest'}
                                </p>
                                <p className="max-w-32 truncate text-sm font-medium">
                                    {userName}
                                </p>
                            </div>
                            <ChevronDown size={16} className="text-slate-400" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className={`w-64 rounded-xl border p-2 ${
                            isDarkMode
                                ? 'border-[#2a2a2a] bg-[#111111] text-[#f4f5f8]'
                                : 'border-slate-200 bg-white text-slate-800'
                        }`}
                    >
                        <DropdownMenuLabel className="px-3 py-2">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                                        isDarkMode
                                            ? 'bg-[#202020] text-[#f4f5f8] ring-1 ring-white/8'
                                            : 'bg-slate-900 text-white'
                                    }`}
                                >
                                    {userInitials}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">
                                        {userName}
                                    </p>
                                    <p className="truncate text-xs text-slate-400">
                                        {userEmail}
                                    </p>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator
                            className={
                                isDarkMode ? 'bg-[#2a2a2a]' : 'bg-slate-200'
                            }
                        />
                        <DropdownMenuItem
                            asChild
                            className={`rounded-lg ${
                                isDarkMode
                                    ? 'focus:bg-[#202020] focus:text-[#f4f5f8]'
                                    : 'focus:bg-slate-100 focus:text-slate-900'
                            }`}
                        >
                            <Link
                                href={logout()}
                                as="button"
                                className="w-full justify-start"
                            >
                                Log out
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </nav>
    );
}
