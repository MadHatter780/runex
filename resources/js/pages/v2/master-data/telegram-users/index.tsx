import { Head, Link, router } from '@inertiajs/react';
import {
    Ban,
    CheckCircle2,
    Clock3,
    MessageCircle,
    Search,
    Send,
    ShieldCheck,
    Trash2,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import MainLayouts from '@/pages/v2/layouts/main-layouts';

type TelegramRegistrationStatus = 'pending' | 'approved' | string;

type TelegramUser = {
    id: number;
    telegram_id: string;
    chat_id: string;
    username: string | null;
    first_name: string | null;
    last_name: string | null;
    registration_status: TelegramRegistrationStatus;
    registered_at: string | null;
    is_confirmed: boolean;
    confirmed_at: string | null;
    created_at: string | null;
};

type PageProps = {
    telegramUsers: TelegramUser[];
    filters: {
        search: string;
        status: string;
    };
    stats: {
        total: number;
        pending: number;
        approved: number;
        blocked: number;
        confirmed: number;
    };
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
};

const statusOptions = [
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Blocked', value: 'blocked' },
    { label: 'Semua', value: 'all' },
];

export default function TelegramUsersIndex({
    telegramUsers,
    filters,
    stats,
    pagination,
}: PageProps) {
    const [searchInput, setSearchInput] = useState(filters.search);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [processingAction, setProcessingAction] = useState<string | null>(
        null,
    );

    const visiblePages = useMemo(() => {
        const start = Math.max(1, pagination.current_page - 2);
        const end = Math.min(pagination.last_page, start + 4);

        return Array.from(
            { length: end - start + 1 },
            (_, index) => start + index,
        );
    }, [pagination.current_page, pagination.last_page]);

    useEffect(() => {
        setSearchInput(filters.search);
    }, [filters.search]);

    const submitSearch = () => {
        router.get(
            '/management/telegram-users',
            {
                search: searchInput,
                status: filters.status,
            },
            {
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const changeStatus = (status: string) => {
        router.get(
            '/management/telegram-users',
            {
                search: searchInput,
                status,
            },
            {
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const deleteTelegramUser = (user: TelegramUser) => {
        const label = formatFullName(user);

        if (
            !window.confirm(
                `Hapus pendaftaran Telegram untuk ${label}? Data ini akan dihapus dari pending list.`,
            )
        ) {
            return;
        }

        setDeletingId(user.id);
        router.delete(`/management/telegram-users/${user.id}`, {
            preserveScroll: true,
            onFinish: () => setDeletingId(null),
        });
    };

    const approveTelegramUser = (user: TelegramUser) => {
        setProcessingAction(`approve-${user.id}`);
        router.put(
            `/management/telegram-users/${user.id}/approve`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessingAction(null),
            },
        );
    };

    const blockTelegramUser = (user: TelegramUser) => {
        const label = formatFullName(user);

        if (!window.confirm(`Blokir pendaftaran Telegram untuk ${label}?`)) {
            return;
        }

        setProcessingAction(`block-${user.id}`);
        router.put(
            `/management/telegram-users/${user.id}/block`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessingAction(null),
            },
        );
    };

    return (
        <MainLayouts title="Telegram Pending" headerName="Telegram Pending">
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title="Telegram Pending" />

                        <main
                            className={`min-h-full overflow-y-auto p-4 sm:p-6 ${
                                isDarkMode
                                    ? 'bg-[#090909] text-[#f4f5f8]'
                                    : 'bg-slate-100 text-slate-900'
                            }`}
                        >
                            <section
                                className={`rounded-2xl border p-5 shadow-sm ${
                                    isDarkMode
                                        ? 'border-[#2a2a2a] bg-[#111111]'
                                        : 'border-slate-200 bg-white'
                                }`}
                            >
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white shadow-[0_12px_28px_rgba(6,182,212,0.25)]">
                                            <Send className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <p
                                                className={`text-xs font-bold tracking-[0.14em] uppercase ${
                                                    isDarkMode
                                                        ? 'text-cyan-300'
                                                        : 'text-cyan-700'
                                                }`}
                                            >
                                                Bot Telegram
                                            </p>
                                            <h1 className="mt-1 text-xl font-semibold">
                                                Pending List Pendaftaran
                                            </h1>
                                            <p
                                                className={`mt-1 text-sm ${
                                                    isDarkMode
                                                        ? 'text-[#a6adbb]'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                User yang mengetik /start di bot
                                                Telegram akan masuk ke daftar
                                                ini.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                        <StatPill
                                            icon={Users}
                                            label="Total"
                                            value={stats.total}
                                            isDarkMode={isDarkMode}
                                        />
                                        <StatPill
                                            icon={Clock3}
                                            label="Pending"
                                            value={stats.pending}
                                            isDarkMode={isDarkMode}
                                        />
                                        <StatPill
                                            icon={CheckCircle2}
                                            label="Approved"
                                            value={stats.approved}
                                            isDarkMode={isDarkMode}
                                        />
                                        <StatPill
                                            icon={Ban}
                                            label="Blocked"
                                            value={stats.blocked}
                                            isDarkMode={isDarkMode}
                                        />
                                        <StatPill
                                            icon={ShieldCheck}
                                            label="Confirmed"
                                            value={stats.confirmed}
                                            isDarkMode={isDarkMode}
                                        />
                                    </div>
                                </div>
                            </section>

                            <section
                                className={`mt-4 overflow-hidden rounded-2xl border shadow-sm ${
                                    isDarkMode
                                        ? 'border-[#2a2a2a] bg-[#111111]'
                                        : 'border-slate-200 bg-white'
                                }`}
                            >
                                <div
                                    className={`flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between ${
                                        isDarkMode
                                            ? 'border-[#2a2a2a]'
                                            : 'border-slate-200'
                                    }`}
                                >
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            submitSearch();
                                        }}
                                        className="relative w-full lg:max-w-md"
                                    >
                                        <Search
                                            className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${
                                                isDarkMode
                                                    ? 'text-[#7f8898]'
                                                    : 'text-slate-400'
                                            }`}
                                        />
                                        <input
                                            type="search"
                                            value={searchInput}
                                            onChange={(event) =>
                                                setSearchInput(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Cari telegram id, chat id, username..."
                                            className={`h-10 w-full rounded-xl border py-2 pr-3 pl-9 text-sm outline-none transition ${
                                                isDarkMode
                                                    ? 'border-[#2a2a2a] bg-[#181818] text-[#f4f5f8] placeholder:text-[#7f8898] focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/15'
                                                    : 'border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100'
                                            }`}
                                        />
                                    </form>

                                    <div className="flex flex-wrap gap-2">
                                        {statusOptions.map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() =>
                                                    changeStatus(option.value)
                                                }
                                                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                                    filters.status ===
                                                    option.value
                                                        ? isDarkMode
                                                            ? 'bg-cyan-400 text-slate-950'
                                                            : 'bg-cyan-600 text-white'
                                                        : isDarkMode
                                                          ? 'bg-[#181818] text-[#a6adbb] hover:bg-[#202020] hover:text-white'
                                                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[840px] text-left text-sm">
                                        <thead
                                            className={`text-xs tracking-wide uppercase ${
                                                isDarkMode
                                                    ? 'bg-[#181818] text-[#7f8898]'
                                                    : 'bg-slate-50 text-slate-500'
                                            }`}
                                        >
                                            <tr>
                                                <th className="px-4 py-3">
                                                    User
                                                </th>
                                                <th className="px-4 py-3">
                                                    Telegram ID
                                                </th>
                                                <th className="px-4 py-3">
                                                    Chat ID
                                                </th>
                                                <th className="px-4 py-3">
                                                    Status
                                                </th>
                                                <th className="px-4 py-3">
                                                    Registered
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody
                                            className={`divide-y ${
                                                isDarkMode
                                                    ? 'divide-[#2a2a2a]'
                                                    : 'divide-slate-100'
                                            }`}
                                        >
                                            {telegramUsers.length ? (
                                                telegramUsers.map((user) => (
                                                    <tr
                                                        key={user.id}
                                                        className={
                                                            isDarkMode
                                                                ? 'hover:bg-[#181818]'
                                                                : 'hover:bg-slate-50'
                                                        }
                                                    >
                                                        <td className="px-4 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-white">
                                                                    <MessageCircle className="h-4 w-4" />
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <p className="truncate font-semibold">
                                                                        {formatFullName(
                                                                            user,
                                                                        )}
                                                                    </p>
                                                                    <p
                                                                        className={`mt-1 truncate text-xs ${
                                                                            isDarkMode
                                                                                ? 'text-[#7f8898]'
                                                                                : 'text-slate-500'
                                                                        }`}
                                                                    >
                                                                        @
                                                                        {user.username ??
                                                                            '-'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-4 font-mono text-xs">
                                                            {user.telegram_id}
                                                        </td>
                                                        <td className="px-4 py-4 font-mono text-xs">
                                                            {user.chat_id}
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <span
                                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getStatusClass(user.registration_status, isDarkMode)}`}
                                                            >
                                                                {
                                                                    user.registration_status
                                                                }
                                                            </span>
                                                        </td>
                                                        <td
                                                            className={`px-4 py-4 text-xs ${
                                                                isDarkMode
                                                                    ? 'text-[#a6adbb]'
                                                                    : 'text-slate-500'
                                                            }`}
                                                        >
                                                            {formatDateTime(
                                                                user.registered_at ??
                                                                user.created_at,
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <div className="flex justify-end gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        approveTelegramUser(
                                                                            user,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        user.registration_status ===
                                                                            'approved' ||
                                                                        processingAction !==
                                                                            null
                                                                    }
                                                                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                        isDarkMode
                                                                            ? 'bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/15'
                                                                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                                    }`}
                                                                >
                                                                    <CheckCircle2 className="h-4 w-4" />
                                                                    {processingAction ===
                                                                    `approve-${user.id}`
                                                                        ? 'Accepting'
                                                                        : 'Accept'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        blockTelegramUser(
                                                                            user,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        user.registration_status ===
                                                                            'blocked' ||
                                                                        processingAction !==
                                                                            null
                                                                    }
                                                                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                        isDarkMode
                                                                            ? 'bg-amber-400/10 text-amber-200 hover:bg-amber-400/15'
                                                                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                                                    }`}
                                                                >
                                                                    <Ban className="h-4 w-4" />
                                                                    {processingAction ===
                                                                    `block-${user.id}`
                                                                        ? 'Blocking'
                                                                        : 'Blokir'}
                                                                </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    deleteTelegramUser(
                                                                        user,
                                                                    )
                                                                }
                                                                disabled={
                                                                    deletingId ===
                                                                    user.id
                                                                }
                                                                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                                                    isDarkMode
                                                                        ? 'bg-rose-400/10 text-rose-200 hover:bg-rose-400/15'
                                                                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                                                }`}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                                {deletingId ===
                                                                user.id
                                                                    ? 'Menghapus'
                                                                    : 'Delete'}
                                                            </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className={`px-4 py-12 text-center ${
                                                            isDarkMode
                                                                ? 'text-[#a6adbb]'
                                                                : 'text-slate-500'
                                                        }`}
                                                    >
                                                        Belum ada pendaftaran
                                                        Telegram yang cocok.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div
                                    className={`flex flex-col gap-3 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between ${
                                        isDarkMode
                                            ? 'border-[#2a2a2a] text-[#a6adbb]'
                                            : 'border-slate-200 text-slate-500'
                                    }`}
                                >
                                    <p>
                                        Menampilkan {pagination.from ?? 0}-
                                        {pagination.to ?? 0} dari{' '}
                                        {pagination.total} data
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {visiblePages.map((page) => (
                                            <Link
                                                key={page}
                                                href={buildPageUrl(
                                                    page,
                                                    filters,
                                                )}
                                                preserveScroll
                                                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-xs font-semibold transition ${
                                                    page ===
                                                    pagination.current_page
                                                        ? isDarkMode
                                                            ? 'bg-cyan-400 text-slate-950'
                                                            : 'bg-cyan-600 text-white'
                                                        : isDarkMode
                                                          ? 'bg-[#181818] text-[#a6adbb] hover:bg-[#202020]'
                                                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {page}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        </main>
                    </>
                );
            }}
        </MainLayouts>
    );
}

function formatFullName(user: TelegramUser): string {
    const fullName = [user.first_name, user.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();

    return fullName || user.username || `Telegram ${user.telegram_id}`;
}

function formatDateTime(value: string | null): string {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function buildPageUrl(
    page: number,
    filters: PageProps['filters'],
): string {
    const params = new URLSearchParams();

    params.set('page', String(page));

    if (filters.search) {
        params.set('search', filters.search);
    }

    if (filters.status) {
        params.set('status', filters.status);
    }

    return `/management/telegram-users?${params.toString()}`;
}

function getStatusClass(status: string, isDarkMode: boolean): string {
    if (status === 'approved') {
        return isDarkMode
            ? 'bg-emerald-400/10 text-emerald-200'
            : 'bg-emerald-50 text-emerald-700';
    }

    if (status === 'blocked') {
        return isDarkMode
            ? 'bg-rose-400/10 text-rose-200'
            : 'bg-rose-50 text-rose-700';
    }

    return isDarkMode
        ? 'bg-amber-400/10 text-amber-200'
        : 'bg-amber-50 text-amber-700';
}

function StatPill({
    icon: Icon,
    label,
    value,
    isDarkMode,
}: {
    icon: typeof Users;
    label: string;
    value: number;
    isDarkMode: boolean;
}) {
    return (
        <div
            className={`rounded-xl border px-3 py-2 ${
                isDarkMode
                    ? 'border-[#2a2a2a] bg-[#181818]'
                    : 'border-slate-200 bg-slate-50'
            }`}
        >
            <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-cyan-500" />
                <span
                    className={`text-[10px] font-bold tracking-wide uppercase ${
                        isDarkMode ? 'text-[#7f8898]' : 'text-slate-400'
                    }`}
                >
                    {label}
                </span>
            </div>
            <p className="mt-1 text-lg font-semibold">{value}</p>
        </div>
    );
}
