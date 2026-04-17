import { Link, usePage } from '@inertiajs/react';
import { Fragment, useMemo } from 'react';

import { generateBreadcrumbs } from './breadcrrumb';

export type BreadcrumbItem = {
    title: string;
    href: string;
    icon?: React.ReactNode; // ✅ TAMBAH INI
};

export default function TrueBreadcrumbs() {
    const { url } = usePage();

    const breadcrumbs = useMemo(() => generateBreadcrumbs(url), [url]);
    if (!breadcrumbs.length) return null;

    const pageTitle =
        breadcrumbs[breadcrumbs.length - 1]?.title?.toUpperCase() ?? 'HOME';

    return (
        <div className="flex flex-col gap-1">
            <h1 className="text-lg font-semibold tracking-wide text-slate-900">
                {pageTitle}
            </h1>

            <nav aria-label="Breadcrumb" className="flex items-center">
                {breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;

                    return (
                        <Fragment key={item.href}>
                            {isLast ? (
                                <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                                    {item.icon && (
                                        <span className="text-sm">
                                            {item.icon}
                                        </span>
                                    )}
                                    {item.title}
                                </span>
                            ) : (
                                <Link
                                    href={item.href}
                                    className="flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-700"
                                >
                                    {item.icon && (
                                        <span className="text-sm">
                                            {item.icon}
                                        </span>
                                    )}
                                    {item.title}
                                </Link>
                            )}

                            {!isLast && (
                                <span className="mx-2 text-xs text-slate-300 select-none">
                                    ›
                                </span>
                            )}
                        </Fragment>
                    );
                })}
            </nav>
        </div>
    );
}
