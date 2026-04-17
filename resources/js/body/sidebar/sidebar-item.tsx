import { CaretDownOutlined } from '@ant-design/icons';
import { Link, usePage } from '@inertiajs/react';
import { Tooltip } from 'antd';
import React from 'react';

import type { SidebarTheme } from './true-sidebar';

interface SidebarItemProps {
    icon: React.ReactNode;
    label: string;
    collapsed: boolean;
    theme: SidebarTheme;
    href?: string;
    header?: string | null;
    subItems?: {
        label: string;
        href?: string;
        onClick?: () => void;
    }[];
    loading?: (state: boolean) => void;
    openMenu: Record<string, boolean>;
    toggleMenu: (key: string) => void;
    isTransitioning?: boolean;
}

const SidebarItem = ({
    icon,
    label,
    collapsed,
    theme,
    href,
    subItems = [],
    openMenu,
    loading,
    toggleMenu,
    isTransitioning = false,
}: SidebarItemProps) => {
    const hasSub = subItems.length > 0;
    const { url } = usePage();
    const isOpen = !!openMenu[label];

    const isActive = (targetHref?: string) => {
        if (!targetHref) return false;

        const current = url.split('?')[0];
        const target = targetHref.startsWith('http')
            ? new URL(targetHref).pathname
            : targetHref;

        return current === target || current.startsWith(target + '/');
    };

    const statusMainActive = hasSub
        ? subItems.some((item) => isActive(item.href))
        : isActive(href);

    const tooltipContent =
        collapsed && !isTransitioning ? (
            <div className="min-w-[220px]">
                <div className="pb-2 text-sm font-semibold text-white">
                    {label}
                </div>
                <div className="mb-2 h-px w-full bg-white/10" />
                {hasSub ? (
                    <div className="space-y-1">
                        {subItems.map((item, idx) => {
                            const activeChild = isActive(item.href);

                            return (
                                <Link
                                    key={item.href ?? idx}
                                    href={item.href ?? '#'}
                                    onClick={() => {
                                        loading?.(true);
                                        item.onClick?.();
                                    }}
                                    className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-xs no-underline transition-colors ${
                                        activeChild
                                            ? 'bg-white/20 text-white'
                                            : 'text-white/80 hover:bg-white/12 hover:text-white'
                                    }`}
                                    style={{
                                        textDecoration: 'none',
                                        color: activeChild
                                            ? '#ffffff'
                                            : 'rgba(255,255,255,0.82)',
                                    }}
                                >
                                    <span
                                        className={`h-4 w-[3px] rounded-full transition-opacity ${
                                            activeChild
                                                ? 'opacity-100'
                                                : 'opacity-0 group-hover:opacity-100'
                                        }`}
                                        style={{
                                            backgroundColor: theme.accent,
                                        }}
                                    />
                                    <span className="truncate">
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-xs text-white/60">No submenu</div>
                )}
            </div>
        ) : null;

    const mainItem = (
        <div
            onClick={() => {
                if (hasSub) toggleMenu(label);
            }}
            className={`group relative flex cursor-pointer rounded-xl text-sm transition-colors duration-150 ${
                collapsed
                    ? 'mx-auto h-12 w-12 items-center justify-center'
                    : 'items-center gap-3 px-3.5 py-3'
            }`}
            style={{
                backgroundColor: statusMainActive
                    ? 'rgba(255,255,255,0.16)'
                    : 'transparent',
                border: `1px solid ${
                    statusMainActive ? theme.border : 'rgba(255,255,255,0)'
                }`,
            }}
        >
            {!hasSub && !collapsed && (
                <span
                    className={`pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] rounded-full transition-opacity ${
                        statusMainActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ backgroundColor: theme.accent }}
                />
            )}

            <span
                className={`flex items-center justify-center rounded-xl transition-colors duration-150 ${
                    collapsed ? 'h-10 w-10' : 'h-10 w-10'
                } ${
                    statusMainActive
                        ? 'bg-white/14 text-white'
                        : 'bg-white/6 text-[#a9c2d1] group-hover:bg-white/12 group-hover:text-white'
                }`}
            >
                <span className="text-base">{icon}</span>
            </span>

            {!collapsed && (
                <>
                    <div className="flex flex-1 items-center overflow-hidden">
                        {hasSub ? (
                            <span
                                className="block truncate text-[15px] font-semibold group-hover:text-white"
                                style={{
                                    color: statusMainActive
                                        ? '#ffffff'
                                        : '#c5d6e0',
                                }}
                            >
                                {label}
                            </span>
                        ) : (
                            <Link
                                href={href ?? '#'}
                                onClick={() => loading?.(true)}
                                className="block truncate text-[15px] font-semibold no-underline group-hover:text-white"
                                style={{
                                    color: statusMainActive
                                        ? '#ffffff'
                                        : '#c5d6e0',
                                    textDecoration: 'none',
                                }}
                            >
                                {label}
                            </Link>
                        )}
                    </div>

                    {hasSub && (
                        <CaretDownOutlined
                            className={`text-xs transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                            }`}
                            style={{
                                color: isOpen
                                    ? '#ffffff'
                                    : 'rgba(255,255,255,0.72)',
                            }}
                        />
                    )}
                </>
            )}
        </div>
    );

    return (
        <div className="w-full">
            {collapsed && !isTransitioning ? (
                <Tooltip
                    title={tooltipContent}
                    placement="right"
                    mouseEnterDelay={0.05}
                    zIndex={9999}
                    getPopupContainer={() => document.body}
                    overlayInnerStyle={{
                        background: theme.background,
                        borderRadius: 14,
                        padding: 14,
                        boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
                        border: `1px solid ${theme.border}`,
                    }}
                >
                    {mainItem}
                </Tooltip>
            ) : (
                mainItem
            )}

            {!collapsed && hasSub && (
                <div
                    className={`ml-10 overflow-hidden ${
                        isTransitioning
                            ? ''
                            : 'transition-all duration-300 ease-in-out'
                    } ${
                        isOpen
                            ? 'mt-2 max-h-96 opacity-100'
                            : 'max-h-0 opacity-0'
                    }`}
                >
                    <div className="relative space-y-1.5 pl-5">
                        <span
                            className="pointer-events-none absolute top-2 bottom-2 left-[6px] w-px"
                            style={{
                                backgroundColor: 'rgba(255,255,255,0.22)',
                            }}
                        />

                        {subItems.map((item, idx) => {
                            const active = isActive(item.href);

                            return (
                                <Link
                                    key={item.href ?? idx}
                                    href={item.href ?? '#'}
                                    onClick={() => {
                                        loading?.(true);
                                        item.onClick?.();
                                    }}
                                    className={`group relative flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm no-underline transition-colors duration-150 ${
                                        active
                                            ? 'bg-white/12 font-semibold text-white'
                                            : 'text-[#c5d6e0] hover:bg-white/8 hover:text-white'
                                    }`}
                                    style={{ textDecoration: 'none' }}
                                >
                                    <span
                                        className={`absolute top-1/2 -left-[14px] h-2.5 w-2.5 -translate-y-1/2 rounded-full border transition-[opacity,transform,background-color,border-color] duration-150 ${
                                            active
                                                ? 'scale-110 opacity-100'
                                                : 'opacity-70 group-hover:opacity-100'
                                        }`}
                                        style={{
                                            borderColor: theme.accent,
                                            backgroundColor: active
                                                ? theme.accent
                                                : 'transparent',
                                            boxShadow: active
                                                ? `0 0 0 2px ${theme.glass}`
                                                : 'none',
                                        }}
                                    />
                                    <span
                                        className={`pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] rounded-full transition-opacity ${
                                            active
                                                ? 'opacity-100'
                                                : 'opacity-0 group-hover:opacity-80'
                                        }`}
                                        style={{
                                            backgroundColor: theme.accent,
                                        }}
                                    />
                                    <span className="truncate">
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SidebarItem;
