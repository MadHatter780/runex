type SpikeCardProps = {
    title?: string;
    subtitle?: string;
    anomalyCount: number;
    downCount: number;
    totalCount: number;
    isHealthy: boolean;
};

export default function Spike({
    title = 'Total Anomali Voltage',
    subtitle = 'Jumlah kejadian anomali pada periode ini',
    anomalyCount,
    downCount,
    totalCount,
    isHealthy,
}: SpikeCardProps) {
    return (
        <div className="relative mt-2 overflow-hidden rounded-2xl border border-red-200 bg-[#] p-5 shadow-[0_20px_45px_-30px_rgba(255,0,0,0.5)] ring-1 ring-red-200/60">
            <div className="absolute -top-10 -right-10 h-36 w-36 rounded-full bg-red-300/60 blur-2xl" />
            <div className="absolute -bottom-10 -left-8 h-32 w-32 rounded-full bg-red-300/50 blur-2xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.08),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.08),transparent_45%)]" />

            <div className="relative">
                <div className="text-sm font-semibold text-black">{title}</div>
                <div className="text-xs text-black/80">{subtitle}</div>
            </div>

            <div className="relative mt-5 flex flex-col items-center gap-3 text-center">
                <div className="rounded-2xl px-6 py-1 shadow-[0_12px_30px_-18px_rgba(255,255,255,0.6)]">
                    <div className="text-7xl font-semibold tracking-tight text-red-700 tabular-nums">
                        {anomalyCount}
                    </div>
                    <div className="mt-1 text-[11px] font-semibold tracking-[0.2em] text-red-600 uppercase">
                        Total Anomali
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400">
                        dari {totalCount} data
                    </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                    <div className="text-xs text-white/80">
                        Down:{' '}
                        <span className="font-semibold text-white">
                            {downCount}
                        </span>{' '}
                        dari{' '}
                        <span className="font-semibold text-white">
                            {totalCount}
                        </span>
                    </div>
                    <div className="text-[11px] text-white/70">
                        Ambang sehat 90%
                    </div>
                </div>
            </div>
        </div>
    );
}
