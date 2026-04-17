import { InertiaLinkProps } from '@inertiajs/react';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function resolveUrl(path: NonNullable<InertiaLinkProps['href']>) {
    const url = toUrl(path);

    if (!url) {
        return '/';
    }

    // kalau sudah absolute URL
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }

    // kalau sudah diawali /
    if (url.startsWith('/')) {
        return url;
    }

    // default
    return `/${url}`;
}

function normalizeUrl(url: string) {
    const normalizedUrl = new URL(url, 'http://localhost');
    const normalizedPath = normalizedUrl.pathname.replace(/\/+$/, '');

    return normalizedPath === '' ? '/' : normalizedPath;
}

export function isSameUrl(
    currentUrl: string,
    targetUrl: NonNullable<InertiaLinkProps['href']>,
) {
    return normalizeUrl(currentUrl) === normalizeUrl(resolveUrl(targetUrl));
}
