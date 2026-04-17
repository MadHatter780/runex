type TrapeziumBand = {
    min: number;
    width: string;
    label: string;
    activeClasses: string;
    inactiveClasses: string;
};

type TrapeziumCardProps = {
    healthPercent: number;
    bands?: TrapeziumBand[];
};

const defaultBands: TrapeziumBand[] = [
    {
        min: 90,
        width: '100%',
        label: '>= 90% Sehat',
        activeClasses: 'border-emerald-600 bg-emerald-500 text-white',
        inactiveClasses: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    {
        min: 80,
        width: '90%',
        label: '80% - 89% Waspada',
        activeClasses: 'border-amber-600 bg-amber-500 text-white',
        inactiveClasses: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    {
        min: 70,
        width: '80%',
        label: '70% - 79% Kurang',
        activeClasses: 'border-orange-600 bg-orange-500 text-white',
        inactiveClasses: 'border-orange-200 bg-orange-50 text-orange-700',
    },
    {
        min: 0,
        width: '70%',
        label: '< 70% Buruk',
        activeClasses: 'border-red-600 bg-red-500 text-white',
        inactiveClasses: 'border-red-200 bg-red-50 text-red-700',
    },
];

export default function TrapeziumCard({
    healthPercent,
    bands = defaultBands,
}: TrapeziumCardProps) {
    const activeBandIndex = bands.findIndex((band, index) => {
        return (
            healthPercent >= band.min &&
            (index === 0 || healthPercent < bands[index - 1].min)
        );
    });

    return (
        <div className="group relative mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-6 text-white shadow-[0_20px_60px_-30px_rgba(15,23,42,0.9)] ring-1 ring-white/10 transition-all duration-500 hover:shadow-[0_25px_70px_-25px_rgba(15,23,42,1)]">
            {/* Animated background effects */}
            <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 animate-pulse rounded-full bg-emerald-400/20 blur-2xl transition-all duration-1000" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 animate-pulse rounded-full bg-sky-400/20 blur-3xl transition-all duration-1000 [animation-delay:500ms]" />

            {/* Header section */}
            <div className="relative">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-sm font-bold text-white">
                            Health Trapezium
                        </div>
                        <div className="text-xs text-white/70">
                            Posisi health berdasarkan persentase
                        </div>
                    </div>
                    <div className="rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                        <span className="text-lg font-bold text-white">
                            {healthPercent}%
                        </span>
                    </div>
                </div>
            </div>

            {/* Trapezium visualization */}
            <div className="relative mt-6 flex flex-col items-center gap-3 text-center">
                <div className="flex w-full flex-col items-center gap-2">
                    <div className="relative flex w-full flex-col items-center gap-y-2.5 px-10">
                        {bands.map((band, index) => {
                            const isActive = index === activeBandIndex;
                            return (
                                <div
                                    key={band.label}
                                    className="relative w-full"
                                    style={{
                                        maxWidth: band.width,
                                    }}
                                >
                                    {/* Active indicator arrow */}
                                    {isActive && (
                                        <div className="absolute top-1/2 -left-8 -translate-y-1/2 animate-pulse">
                                            <div className="h-0 w-0 border-y-[6px] border-r-0 border-l-[8px] border-solid border-y-transparent border-l-white" />
                                        </div>
                                    )}

                                    <div
                                        className={[
                                            'relative flex justify-center border-2 py-2.5 text-xs font-semibold tracking-wide transition-all duration-500',
                                            '[clip-path:polygon(0%_0%,100%_0%,95%_100%,5%_100%)]',
                                            isActive
                                                ? band.activeClasses
                                                : band.inactiveClasses,
                                            isActive
                                                ? 'scale-105 shadow-[0_15px_40px_-15px_rgba(0,0,0,0.95)] ring-2 ring-white/20'
                                                : 'opacity-70 hover:opacity-90',
                                        ].join(' ')}
                                    >
                                        {/* Shine effect on active band */}
                                        {isActive && (
                                            <div className="absolute inset-0 overflow-hidden [clip-path:polygon(0%_0%,100%_0%,95%_100%,5%_100%)]">
                                                <div className="absolute -inset-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                                            </div>
                                        )}

                                        <span className="relative z-10">
                                            {band.label}
                                        </span>
                                    </div>

                                    {/* Active indicator arrow (right side) */}
                                    {isActive && (
                                        <div className="absolute top-1/2 -right-8 -translate-y-1/2 animate-pulse">
                                            <div className="h-0 w-0 border-y-[6px] border-r-[8px] border-l-0 border-solid border-y-transparent border-r-white" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Status info */}
                    <div className="mt-4 space-y-1 rounded-xl bg-white/5 px-4 py-3 backdrop-blur-sm">
                        <div className="text-xs text-white/80">
                            Posisi sekarang:{' '}
                            <span className="font-bold text-white">
                                {healthPercent}%
                            </span>
                        </div>
                        <div className="text-[11px] text-white/60">
                            Ambang sehat: 90%
                        </div>
                        {activeBandIndex !== -1 && (
                            <div className="text-[11px] font-semibold text-emerald-400">
                                Status:{' '}
                                {bands[activeBandIndex].label.split(' ').pop()}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes shimmer {
                    0% {
                        transform: translateX(-100%);
                    }
                    100% {
                        transform: translateX(100%);
                    }
                }
            `}</style>
        </div>
    );
}
