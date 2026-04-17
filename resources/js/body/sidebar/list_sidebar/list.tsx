import {
    DashboardFilled,
    HomeFilled,
    TeamOutlined,
    ThunderboltFilled,
} from '@ant-design/icons';
import React from 'react';

export type SidebarSubItem = {
    label: string;
    href?: string;
    onClick?: () => void;
};

export type SidebarItemType = {
    key: string;
    icon: React.ReactNode;
    label: string;
    href?: string;
    subItems?: SidebarSubItem[];
};

export type SidebarMenuGroup = {
    key: string;
    header: string;
    sub: SidebarItemType[];
};

export const sidebarMenus: SidebarMenuGroup[] = [
    {
        key: 'general',
        header: 'General',
        sub: [
            {
                key: 'home',
                icon: <HomeFilled />,
                label: 'Home',
                href: '/home',
            },
        ],
    },

    {
        key: 'menu',
        header: 'Menu',
        sub: [
            // ✅ Breakdown jadi parent + child
            {
                key: 'breakdown',
                icon: <DashboardFilled />,
                label: 'Breakdown',
                subItems: [
                    {
                        label: 'kWh Meter',
                        href: '/breakdown/kwh',
                    },
                    {
                        label: 'Tegangan (Volt)',
                        href: '/breakdown/voltage',
                    },
                    {
                        label: 'Arus (Ampere)',
                        href: '/breakdown/current',
                    },
                ],
            },

            // ✅ Realtime jadi parent + child
            {
                key: 'realtime',
                icon: <ThunderboltFilled />,
                label: 'Realtime',
                subItems: [
                    {
                        label: 'Voltage',
                        href: '/realtime/voltage',
                    },
                    {
                        label: 'Current',
                        href: '/realtime/current',
                    },
                    {
                        label: 'Power',
                        href: '/realtime/power',
                    },
                ],
            },
            {
                key: 'management-user',
                icon: <TeamOutlined />,
                label: 'Management User',
                href: '/management/user',
            },
        ],
    },
];
