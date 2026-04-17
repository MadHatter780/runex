import { useState } from 'react';

import { sidebarMenus } from './list_sidebar/list';
import SidebarItem from './sidebar-item';
import { SIDEBAR_THEMES } from './true-sidebar';
type Props = {
    onClose?: () => void;
    loading?: (state: boolean) => void;
};

export default function SidebarDrawerMenu({ onClose, loading }: Props) {
    const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
    const defaultTheme = SIDEBAR_THEMES[0];

    const toggleMenu = (key: string) => {
        setOpenMenu((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    return (
        <div className="h-full w-full bg-[#0b2a3d] px-3 py-4">
            {/* Header mini */}
            <div className="mb-4 rounded-2xl bg-white/10 px-4 py-3 text-white">
                <div className="text-xs text-white/70">Site:</div>
                <div className="text-sm font-semibold">RevLifter</div>
            </div>

            <div className="space-y-6">
                {sidebarMenus.map((group) => (
                    <div key={group.key}>
                        <div className="mb-3 text-xs font-semibold tracking-wide text-white/70">
                            {group.header}
                        </div>

                        <div className="space-y-2">
                            {group.sub.map((item) => (
                                <SidebarItem
                                    key={item.key}
                                    icon={item.icon}
                                    label={item.label}
                                    theme={defaultTheme}
                                    href={item.href}
                                    subItems={item.subItems}
                                    collapsed={false}
                                    header={group.header}
                                    openMenu={openMenu}
                                    toggleMenu={toggleMenu}
                                    isTransitioning={false}
                                    loading={(state) => {
                                        loading?.(state);
                                        if (state) onClose?.(); // ✅ auto close drawer
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
