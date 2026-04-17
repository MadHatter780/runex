import type { LucideIcon } from 'lucide-react';

export type MenuItem = {
    label: string;
    icon: LucideIcon;
    description: string;
    href?: string;
    action?: 'logout';
    active?: boolean;
    badge?: string;
};

export type MenuSection = {
    title: string;
    items: MenuItem[];
};

export type NotificationTone = 'danger' | 'warning' | 'info' | 'success';

export type NotificationItem = {
    id: number;
    title: string;
    message: string;
    time: string;
    tone: NotificationTone;
    unread?: boolean;
};

export type NotificationToneClass = {
    card: string;
    dot: string;
    title: string;
    time: string;
};
