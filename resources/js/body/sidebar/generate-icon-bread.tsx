import React from 'react';

import { sidebarMenus } from '../sidebar/list_sidebar/list';

export type BreadcrumbItem = {
    title: string;
    href: string;
    icon?: React.ReactNode;
};

const findIconByHref = (href: string) => {
    for (const group of sidebarMenus) {
        for (const item of group.sub) {
            if (item.href === href) return item.icon;

            if (item.subItems?.length) {
                for (const sub of item.subItems) {
                    if (sub.href === href) return item.icon; // icon ikut parent
                }
            }
        }
    }
    return undefined;
};

export const generateBreadcrumbs = (url: string): BreadcrumbItem[] => {
    const path = url.split('?')[0];
    const parts = path.split('/').filter(Boolean);

    if (parts.length === 0) {
        return [
            {
                title: 'Home',
                href: '/home',
                icon: findIconByHref('/home'),
            },
        ];
    }

    let currentPath = '';
    return parts.map((part) => {
        currentPath += `/${part}`;

        const title = part
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

        return {
            title,
            href: currentPath,
            icon: findIconByHref(currentPath),
        };
    });
};
