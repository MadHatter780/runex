interface DashboardCardProps {
    title?: string;
    extra?: React.ReactNode;
    actions?: React.ReactNode[];
    children: React.ReactNode;
}

export default function DashboardCard({
    title,
    extra,
    actions,
    children,
}: DashboardCardProps) {
    return (
        <div className="group mt-2 flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-xl dark:border-gray-700 dark:bg-gray-900">
            {/* HEADER */}
            {title?.trim() && (
                <div className="relative mb-4 flex items-center justify-between pb-3">
                    {/* Accent bar */}
                    <span className="absolute bottom-0 left-0 h-1 w-14 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-300 group-hover:w-24" />

                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                        {title}
                    </h2>

                    {extra && (
                        <div className="text-sm text-gray-500 transition-colors group-hover:text-blue-600 dark:text-gray-400">
                            {extra}
                        </div>
                    )}
                </div>
            )}

            {/* BODY */}
            <div className="flex-1 px-1 py-2 text-gray-700 dark:text-gray-300">
                {children}
            </div>

            {/* ACTIONS */}
            {actions && actions.length > 0 && (
                <div className="mt-4 flex justify-end gap-2">
                    {actions.map((item, i) => (
                        <button
                            key={i}
                            className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition-all hover:bg-blue-50 hover:text-blue-600 dark:text-gray-300 dark:hover:bg-blue-900/30"
                        >
                            {item}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
