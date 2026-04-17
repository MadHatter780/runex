import { Link } from '@inertiajs/react';
import {
    Building2,
    Edit3,
    MapPin,
    Trash2,
    Users,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import { type ManagedPerusahaan } from '../types';
import { formatDateTime, truncate } from '../utils';

type PerusahaanCardProps = {
    item: ManagedPerusahaan;
    onDetail: () => void;
    onEdit: () => void;
    onDelete: () => void;
};

export function PerusahaanCard({
    item,
    onDetail,
    onEdit,
    onDelete,
}: PerusahaanCardProps) {
    return (
        <article className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-4 shadow-[0_16px_30px_-18px_rgba(15,23,42,0.38)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-18px_rgba(15,23,42,0.45)] dark:border-slate-800 dark:bg-slate-900">
            <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-200/45 blur-2xl dark:bg-amber-300/10" />

            <div className="relative flex h-full flex-col">
                <div className="relative overflow-hidden rounded-[1.6rem] bg-[linear-gradient(145deg,#d9d7e3_0%,#c7c5d3_100%)] p-1 dark:bg-[linear-gradient(145deg,#1e293b_0%,#0f172a_100%)]">
                    <div className="absolute top-4 right-4 flex gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-200" />
                    </div>

                    <div className="flex h-60 items-center justify-center rounded-[1.25rem] border border-white/45 bg-white/45 shadow-inner backdrop-blur-sm dark:border-white/5 dark:bg-slate-950/30">
                        {item.foto_url ? (
                            <img
                                src={item.foto_url}
                                alt={item.nama_perusahaan}
                                className="h-full w-full rounded-[1.25rem] object-cover"
                            />
                        ) : (
                            <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-300">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-300/70 bg-white/80 shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
                                    <Building2 className="h-8 w-8" />
                                </div>
                                <p className="text-xs font-medium tracking-[0.22em] uppercase">
                                    Company Card
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex flex-1 flex-col px-2 pt-5">
                    <div className="space-y-2">
                        <p className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            {item.nama_perusahaan}
                        </p>
                        <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                            {truncate(item.deskripsi_perusahaan, 145)}
                        </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={onDetail}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500/40 dark:hover:bg-sky-500/10 dark:hover:text-sky-200"
                        >
                            <Users className="h-3.5 w-3.5" />
                            {item.users_count} user
                        </button>
                        <Link
                            href={`/management/lokasi/map?perusahaan_id=${item.id}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-cyan-500/40 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-200"
                        >
                            <MapPin className="h-3.5 w-3.5" />
                            {item.lokasi_count} lokasi
                        </Link>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>Created At :</span>
                        <span>{formatDateTime(item.created_at)}</span>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                        <Button
                            asChild
                            type="button"
                            variant="outline"
                            className="rounded-2xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                            <Link
                                href={`/management/lokasi/map?perusahaan_id=${item.id}`}
                            >
                                <MapPin className="h-4 w-4" />
                                Lihat Map Lokasi
                            </Link>
                        </Button>
                        <Button
                            type="button"
                            onClick={onEdit}
                            className="rounded-2xl bg-slate-700 px-5 text-white shadow-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                        >
                            <Edit3 className="h-4 w-4" />
                            Edit
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={onDelete}
                            className="rounded-xl"
                        >
                            <Trash2 className="h-4 w-4" />
                            Hapus
                        </Button>
                    </div>
                </div>
            </div>
        </article>
    );
}
