type CardErrorProps = {
    title: string;
    description: string;
    module: string;
    code: string;
    date: string;
    variant: 'red' | 'orange';
};
const colorMap = {
    red: {
        border: 'border-red-200',
        bg: 'from-red-50 to-red-100',
        badge: 'bg-red-500',
        title: 'text-red-700',
    },
    orange: {
        border: 'border-orange-200',
        bg: 'from-orange-50 to-orange-100',
        badge: 'bg-orange-500',
        title: 'text-orange-700',
    },
};

export default function CardError({
    title,
    description,
    module,
    code,
    date,
    variant,
}: CardErrorProps) {
    const color = colorMap[variant];

    return (
        <div
            className={`col-span-1 rounded-xl border ${color.border} bg-gradient-to-br ${color.bg} p-4 shadow-sm`}
        >
            <div className="mb-3 flex items-center justify-between">
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${color.badge}`}
                >
                    ERROR
                </span>
                <span className="text-xs text-slate-500">{date}</span>
            </div>

            <h3 className={`mb-1 text-sm font-bold ${color.title}`}>{title}</h3>

            <p className="text-xs leading-relaxed text-slate-600">
                {description}
            </p>

            <div className="mt-4 flex items-center justify-end text-xs text-slate-500">
                <span className="font-mono">{code}</span>
            </div>
        </div>
    );
}
