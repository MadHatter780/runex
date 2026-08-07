import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface FlashMessage {
    type?: 'success' | 'error';
    message?: string | null;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    auth: Auth;
    flash?: FlashMessage | null;
    sidebarLokasi?: SidebarLokasiItem[];
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface SidebarLokasiItem {
    id: number;
    nama_lokasi: string;
    slug: string;
    has_monitoring: boolean;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role?: 'superadmin' | 'admin' | 'admin-pt' | 'operator';
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}
