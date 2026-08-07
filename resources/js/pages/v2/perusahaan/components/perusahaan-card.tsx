import { Link } from '@inertiajs/react';
import { Building2, Clock3, Edit3, MapPin, Trash2, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { map as lokasiMap } from '@/routes/management/lokasi';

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
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_30px_-20px_rgba(15,23,42,0.3)] transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_20px_38px_-20px_rgba(15,23,42,0.38)] dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_16px_35px_-20px_rgba(0,0,0,0.85)] dark:hover:border-slate-600">
            <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
                {item.foto_url ? (
                    <img
                        src={item.foto_url}
                        alt={item.nama_perusahaan}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400 dark:text-slate-500">
                        <Building2 className="h-10 w-10" />
                        <p className="text-xs font-semibold tracking-[0.18em] uppercase">
                            Belum ada foto
                        </p>
                    </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent opacity-70" />
                <div className="absolute right-4 bottom-4 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onDetail}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/65 px-2.5 text-xs font-medium text-white shadow-sm backdrop-blur-md transition hover:bg-slate-950/85"
                    >
                        <Users className="h-3.5 w-3.5" />
                        {item.users_count} user
                    </button>
                    <Link
                        href={lokasiMap.url({
                            query: { perusahaan_id: item.id },
                        })}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/65 px-2.5 text-xs font-medium text-white shadow-sm backdrop-blur-md transition hover:bg-slate-950/85"
                    >
                        <MapPin className="h-3.5 w-3.5" />
                        {item.lokasi_count} lokasi
                    </Link>
                </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
                <div>
                    <h3 className="text-xl leading-tight font-bold tracking-tight text-slate-900 dark:text-white">
                        {item.nama_perusahaan}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-slate-300">
                        {truncate(item.deskripsi_perusahaan, 145)}
                    </p>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                    <Clock3 className="h-3.5 w-3.5" />
                    <span>Dibuat {formatDateTime(item.created_at)}</span>
                </div>

                <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Button
                        asChild
                        type="button"
                        className="min-w-0 flex-1 justify-center rounded-lg bg-slate-900 px-3 font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                    >
                        <Link
                            href={lokasiMap.url({
                                query: { perusahaan_id: item.id },
                            })}
                        >
                            <MapPin className="h-4 w-4" />
                            Lihat lokasi
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={onEdit}
                        aria-label={`Edit ${item.nama_perusahaan}`}
                        className="shrink-0 rounded-lg border-slate-200 text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-sky-500/50 dark:hover:bg-sky-500/10 dark:hover:text-sky-200"
                    >
                        <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={onDelete}
                        aria-label={`Hapus ${item.nama_perusahaan}`}
                        className="shrink-0 rounded-lg border-slate-200 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </article>
    );
}
