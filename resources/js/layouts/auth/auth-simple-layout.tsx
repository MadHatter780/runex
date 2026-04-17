import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-slate-50 p-6 md:p-10">
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
                <div className="absolute top-0 left-0 h-64 w-64 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96),transparent_58%)]" />
                <div className="absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-red-500/18 blur-3xl" />
                <div className="absolute right-0 bottom-0 h-64 w-64 bg-[radial-gradient(circle_at_bottom_right,rgba(248,113,113,0.18),transparent_60%)]" />
            </div>

            <div className="relative w-full max-w-sm">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            // href={}
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="mb-1 flex h-12 items-center justify-center">
                                <img
                                    src="/runex.svg"
                                    alt="Runex"
                                    className="h-12 w-auto object-contain"
                                />
                            </div>
                            <span className="sr-only">{title}</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="text-xl font-medium text-slate-900">
                                {title}
                            </h1>
                            <p className="text-center text-sm text-slate-600">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
