import type { SidebarTheme } from './true-sidebar';

type SidebarHeaderProps = {
    collapsed: boolean;
    theme: SidebarTheme;
    collapseManual?: () => void;
};

const SidebarHeader = ({
    collapsed,
    theme,
    collapseManual,
}: SidebarHeaderProps) => {
    return (
        <div className="px-3 pt-3 pb-2">
            <div
                className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}
            >
                <button
                    type="button"
                    onClick={collapseManual}
                    className="relative flex h-9 w-9 items-center justify-center rounded-lg border"
                    style={{
                        backgroundColor: theme.glass,
                        borderColor: theme.border,
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
                    }}
                >
                    <span className="absolute top-[10px] h-[2px] w-4 rounded-full bg-white/90" />
                    <span className="absolute top-[16px] h-[2px] w-3 rounded-full bg-white/75" />
                    <span className="absolute top-[22px] h-[2px] w-4 rounded-full bg-white/65" />
                </button>

                {!collapsed && (
                    <div className="min-w-0 leading-tight">
                        <p className="truncate text-[11px] text-white/65">
                            Navigation
                        </p>
                        <p className="truncate text-sm font-semibold text-white/95">
                            RevLifter Menu
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SidebarHeader;
