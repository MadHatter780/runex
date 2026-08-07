import {
    Activity,
    Book,
    Building2,
    History,
    LayoutDashboard,
    LogOut,
    Map,
    MapPinned,
    Send,
    Users,
} from 'lucide-react';

import type {
    MenuSection,
    NotificationItem,
    NotificationToneClass,
} from './pme-types';

type AppRole = 'superadmin' | 'admin' | 'admin-pt' | 'operator' | undefined;
type SidebarLokasiItem = {
    id: number;
    nama_lokasi: string;
    slug: string;
    has_monitoring: boolean;
};

const defaultMenuSections: MenuSection[] = [
    {
        title: 'GENERAL',
        items: [
            {
                label: 'Dashboard',
                icon: LayoutDashboard,
                description: 'Ringkasan performa sistem dan status utama.',
                href: '/home',
            },
        ],
    },
    {
        title: 'MASTER DATA',
        items: [
            {
                label: 'Perusahaan',
                icon: Building2,
                description: 'Kelola data perusahaan yang terdaftar.',
                href: '/management/perusahaan',
            },
            {
                label: 'Tipe Monitoring',
                icon: Activity,
                description: 'Kelola master tipe monitoring untuk lokasi.',
                href: '/management/tipe-monitoring',
            },
            {
                label: 'Posisi Monitoring',
                icon: Map,
                description: 'Kelola posisi monitoring dan create lokasi.',
                href: '/management/posisi-monitoring',
            },
            {
                label: 'Pengguna',
                icon: Users,
                description: 'Kelola operator, supervisor, dan akses user.',
                href: '/management/user',
            },
            {
                label: 'Telegram Pending',
                icon: Send,
                description: 'Kelola pending list pendaftaran bot Telegram.',
                href: '/management/telegram-users',
            },
            {
                label: 'Template List',
                icon: Book,
                description: 'Kelola daftar template dashboard monitoring.',
                href: '/template/list',
            },
        ],
    },
    {
        title: 'ADMIN',
        items: [
            {
                label: 'Logout',
                icon: LogOut,
                description: 'Keluar dari akun saat ini.',
                action: 'logout',
            },
        ],
    },
];

const superadminMenuSections: MenuSection[] = [
    {
        title: 'GENERAL',
        items: [
            {
                label: 'Dashboard',
                icon: LayoutDashboard,
                description: 'Ringkasan master data dan status sistem.',
                href: '/home',
            },
        ],
    },
    {
        title: 'MASTER DATA',
        items: [
            {
                label: 'User',
                icon: Users,
                description: 'Kelola akun user dan hak akses aplikasi.',
                href: '/management/user',
            },
            {
                label: 'Telegram Pending',
                icon: Send,
                description: 'Kelola pending list pendaftaran bot Telegram.',
                href: '/management/telegram-users',
            },
            {
                label: 'Perusahaan',
                icon: Building2,
                description: 'Kelola data perusahaan yang terdaftar.',
                href: '/management/perusahaan',
            },
            {
                label: 'Lokasi',
                icon: MapPinned,
                description: 'Kelola lokasi, area, dan penempatan aset.',
                href: '/management/lokasi',
            },
            {
                label: 'Tipe Monitoring',
                icon: Activity,
                description: 'Kelola master tipe monitoring untuk lokasi.',
                href: '/management/tipe-monitoring',
            },
            {
                label: 'Template List',
                icon: Book,
                description: 'Kelola daftar template dashboard monitoring.',
                href: '/template/list',
            },
        ],
    },
];

const getUserMenuSections = (
    sidebarLokasi: SidebarLokasiItem[],
): MenuSection[] => {
    const monitoringItems = sidebarLokasi.flatMap((lokasi) => [
        ...(lokasi.has_monitoring
            ? [
                  {
                      label: `Dashboard - ${lokasi.nama_lokasi}`,
                      icon: Activity,
                      description: `Dashboard monitoring ${lokasi.nama_lokasi}.`,
                      href: `/monitoring/${lokasi.slug}`,
                  },
              ]
            : []),
        {
            label: `History - ${lokasi.nama_lokasi}`,
            icon: History,
            description: `Riwayat data ${lokasi.nama_lokasi}.`,
            href: `/history/${lokasi.slug}`,
        },
    ]);

    return [
        {
            title: 'GENERAL',
            items: [
                {
                    label: 'Dashboard',
                    icon: LayoutDashboard,
                    description: 'Ringkasan performa sistem dan status utama.',
                    href: '/home',
                },
            ],
        },
        ...(monitoringItems.length
            ? [
                  {
                      title: 'MONITORING',
                      items: monitoringItems,
                  },
              ]
            : []),
        {
            title: 'AKUN',
            items: [
                {
                    label: 'Logout',
                    icon: LogOut,
                    description: 'Keluar dari akun saat ini.',
                    action: 'logout',
                },
            ],
        },
    ];
};

const isItemActive = (href: string | undefined, currentPath: string) => {
    if (!href) {
        return false;
    }

    if (href === '/home') {
        return currentPath === '/home';
    }

    return currentPath === href || currentPath.startsWith(`${href}/`);
};

export const getMenuSections = (
    role: AppRole,
    currentPath: string,
    sidebarLokasi: SidebarLokasiItem[] = [],
): MenuSection[] => {
    const sections =
        role === 'superadmin'
            ? superadminMenuSections
            : role === 'admin-pt' || role === 'operator'
              ? getUserMenuSections(sidebarLokasi)
              : defaultMenuSections;

    return sections.map((section) => ({
        ...section,
        items: section.items.map((item) => ({
            ...item,
            active: isItemActive(item.href, currentPath),
        })),
    }));
};

export const notifications: NotificationItem[] = [
    {
        id: 1,
        title: 'Alarm Tegangan',
        message: 'Panel LT-2 melebihi batas tegangan normal.',
        time: '2 menit lalu',
        tone: 'danger',
        unread: true,
    },
    {
        id: 2,
        title: 'Perangkat Offline',
        message: 'Gateway PME-Lantai3 tidak mengirim data.',
        time: '10 menit lalu',
        tone: 'warning',
        unread: true,
    },
    {
        id: 3,
        title: 'Laporan Harian Siap',
        message: 'Rekap konsumsi energi tanggal hari ini sudah tersedia.',
        time: '1 jam lalu',
        tone: 'info',
    },
    {
        id: 4,
        title: 'Sinkronisasi Sukses',
        message: 'Data meter utama berhasil disinkronkan ke server.',
        time: '3 jam lalu',
        tone: 'success',
    },
];

export const getNotificationToneClass = (
    tone: NotificationItem['tone'],
): NotificationToneClass => {
    switch (tone) {
        case 'danger':
            return {
                card: 'border-rose-200 bg-rose-50/80',
                dot: 'bg-rose-500',
                title: 'text-rose-900',
                time: 'text-rose-500',
            };
        case 'warning':
            return {
                card: 'border-amber-200 bg-amber-50/80',
                dot: 'bg-amber-500',
                title: 'text-amber-900',
                time: 'text-amber-500',
            };
        case 'info':
            return {
                card: 'border-sky-200 bg-sky-50/80',
                dot: 'bg-sky-500',
                title: 'text-sky-900',
                time: 'text-sky-500',
            };
        case 'success':
            return {
                card: 'border-emerald-200 bg-emerald-50/80',
                dot: 'bg-emerald-500',
                title: 'text-emerald-900',
                time: 'text-emerald-500',
            };
        default:
            return {
                card: 'border-slate-200 bg-slate-50',
                dot: 'bg-slate-400',
                title: 'text-slate-800',
                time: 'text-slate-400',
            };
    }
};
