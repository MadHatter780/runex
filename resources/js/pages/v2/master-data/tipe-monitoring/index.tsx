import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Activity, AlertTriangle, ChevronLeft, ChevronRight, CircleAlert, CircleCheckBig, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';

import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MainLayouts from '@/pages/v2/layouts/main-layouts';
import { type FlashMessage, type SharedData } from '@/types';

type MonitoringItem = { id: number; kode: string; nama: string; logo_url: string | null; lokasi_count: number; created_at: string | null };
type PageProps = { tipeMonitoring: MonitoringItem[]; filters: { search: string }; stats: { total_tipe: number; digunakan: number; belum_dipakai: number }; pagination: { current_page: number; last_page: number; total: number; from: number | null; to: number | null } };
type FormData = { kode: string; nama: string; logo: File | null };
type EditFormData = FormData & { remove_logo: boolean };

const emptyForm: FormData = { kode: '', nama: '', logo: null };

export default function TipeMonitoringPage({ tipeMonitoring, filters, stats, pagination }: PageProps) {
    const { flash } = usePage<SharedData>().props;
    const [searchInput, setSearchInput] = useState(() => filters.search);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MonitoringItem | null>(null);
    const [deletingItem, setDeletingItem] = useState<MonitoringItem | null>(null);
    const [dismissedFlashMessage, setDismissedFlashMessage] = useState<string | null>(null);
    const createForm = useForm<FormData>(emptyForm);
    const editForm = useForm<EditFormData>({ ...emptyForm, remove_logo: false });
    const createPreviewUrl = useObjectUrl(createForm.data.logo);
    const editPreviewUrl = useObjectUrl(editForm.data.logo);
    const toast = flash?.message && flash.message !== dismissedFlashMessage ? flash : null;

    const visiblePages = useMemo(() => {
        const start = Math.max(1, pagination.current_page - 2);
        const end = Math.min(pagination.last_page, start + 4);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    }, [pagination.current_page, pagination.last_page]);

    useEffect(() => {
        if (!toast?.message) return;
        const timeout = window.setTimeout(() => setDismissedFlashMessage(toast.message ?? null), 4000);
        return () => window.clearTimeout(timeout);
    }, [toast]);

    const closeCreateModal = () => { createForm.reset(); createForm.clearErrors(); setIsCreateOpen(false); };
    const closeEditModal = () => { editForm.reset(); editForm.clearErrors(); setEditingItem(null); };
    const openEditModal = (item: MonitoringItem) => {
        editForm.setData({ kode: item.kode, nama: item.nama, logo: null, remove_logo: false });
        editForm.clearErrors();
        setEditingItem(item);
    };

    const submitSearch = (page = 1) => router.get('/management/tipe-monitoring', { search: searchInput.trim() || undefined, page }, { preserveState: true, preserveScroll: true, replace: true });
    const handleCreate = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); createForm.post('/management/tipe-monitoring', { preserveScroll: true, forceFormData: true, onSuccess: closeCreateModal }); };
    const handleEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingItem) return;
        editForm.transform((data) => ({ ...data, _method: 'put' }));
        editForm.post(`/management/tipe-monitoring/${editingItem.id}`, { preserveScroll: true, forceFormData: true, onSuccess: closeEditModal, onFinish: () => editForm.transform((data) => data) });
    };
    const handleDelete = () => {
        if (!deletingItem) return;
        router.delete(`/management/tipe-monitoring/${deletingItem.id}`, { preserveScroll: true, onSuccess: () => setDeletingItem(null) });
    };

    return (
        <MainLayouts title="Master Data Tipe Monitoring" optional="relative z-0">
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title="Master Data Tipe Monitoring" />
                        <div className="space-y-6 p-6">
                            {toast?.message ? <FloatingToast toast={toast} isDarkMode={isDarkMode} onClose={() => setDismissedFlashMessage(toast.message ?? null)} /> : null}

                            <section className={`rounded-3xl border p-6 ${isDarkMode ? 'border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 text-slate-100' : 'border-slate-200 bg-gradient-to-br from-sky-950 via-blue-900 to-cyan-900 text-white'}`}>
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                                    <div>
                                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide"><Activity size={14} />Master Data</div>
                                        <h1 className="mt-4 text-3xl font-semibold">Tipe Monitoring</h1>
                                        <p className="mt-2 text-sm text-slate-200">Tema biru dengan upload logo untuk setiap tipe monitoring.</p>
                                    </div>
                                    <Button type="button" onClick={() => setIsCreateOpen(true)} className="h-11 rounded-xl bg-sky-400 px-5 text-slate-950 hover:bg-sky-300"><Plus className="h-4 w-4" />Tambah Tipe</Button>
                                </div>
                            </section>

                            <section className="grid gap-4 md:grid-cols-3">
                                <StatCard title="Total Tipe" value={stats.total_tipe} subtitle="Seluruh master monitoring" />
                                <StatCard title="Sedang Dipakai" value={stats.digunakan} subtitle="Terhubung ke data lokasi" />
                                <StatCard title="Belum Dipakai" value={stats.belum_dipakai} subtitle="Masih tersedia untuk mapping" />
                            </section>

                            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                    <div>
                                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Daftar Tipe Monitoring</h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Menampilkan {pagination.from ?? 0}-{pagination.to ?? 0} dari {pagination.total} data.</p>
                                    </div>
                                    <form onSubmit={(e) => { e.preventDefault(); submitSearch(1); }} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                                        <div className="relative min-w-[16rem]">
                                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Cari kode atau nama..." className="pl-9 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
                                            {searchInput ? <button type="button" onClick={() => { setSearchInput(''); router.get('/management/tipe-monitoring', {}, { preserveState: true, preserveScroll: true, replace: true }); }} className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"><X className="h-4 w-4" /></button> : null}
                                        </div>
                                        <Button type="submit"><Search className="h-4 w-4" />Search</Button>
                                    </form>
                                </div>

                                <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                                    {tipeMonitoring.map((item) => (
                                        <article key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-sm transition hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-start gap-3">
                                                    <Avatar className="h-12 w-12 rounded-2xl border border-slate-200 dark:border-slate-700">
                                                        {item.logo_url ? <AvatarImage src={item.logo_url} alt={item.nama} className="object-cover" /> : null}
                                                        <AvatarFallback className="rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-200"><Activity className="h-5 w-5" /></AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-semibold text-slate-900 dark:text-slate-100">{item.nama}</p>
                                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.kode}</p>
                                                    </div>
                                                </div>
                                                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{item.lokasi_count} lokasi</span>
                                            </div>
                                            <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">Dibuat {formatDateTime(item.created_at)}</div>
                                            <div className="mt-4 flex gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="flex-1 border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                                                    onClick={() => openEditModal(item)}
                                                >
                                                    <Edit3 className="h-4 w-4" />
                                                    Edit
                                                </Button>
                                                <Button type="button" variant="destructive" className="flex-1" onClick={() => setDeletingItem(item)}><Trash2 className="h-4 w-4" />Hapus</Button>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                {pagination.last_page > 1 ? (
                                    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Halaman {pagination.current_page} dari {pagination.last_page}</p>
                                        <div className="flex items-center gap-2">
                                            <Button type="button" variant="outline" size="sm" disabled={pagination.current_page <= 1} onClick={() => submitSearch(pagination.current_page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                                            {visiblePages.map((page) => <Button key={page} type="button" size="sm" variant={page === pagination.current_page ? 'default' : 'outline'} onClick={() => submitSearch(page)}>{page}</Button>)}
                                            <Button type="button" variant="outline" size="sm" disabled={pagination.current_page >= pagination.last_page} onClick={() => submitSearch(pagination.current_page + 1)}><ChevronRight className="h-4 w-4" /></Button>
                                        </div>
                                    </div>
                                ) : null}
                            </section>
                        </div>

                        <Dialog open={isCreateOpen} onOpenChange={(open) => !open && closeCreateModal()}>
                            <DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>Tambah Tipe Monitoring</DialogTitle><DialogDescription>Masukkan kode, nama, dan logo.</DialogDescription></DialogHeader><form onSubmit={handleCreate} className="space-y-5"><MonitoringFormFields data={createForm.data} errors={createForm.errors} processing={createForm.processing} onTextChange={(key, value) => createForm.setData(key, value)} onLogoChange={(file) => createForm.setData('logo', file)} photoPreviewUrl={createPreviewUrl} /><DialogFooter><Button type="button" variant="outline" className="border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800" onClick={closeCreateModal}>Batal</Button><Button type="submit" disabled={createForm.processing}>Simpan</Button></DialogFooter></form></DialogContent>
                        </Dialog>

                        <Dialog open={Boolean(editingItem)} onOpenChange={(open) => !open && closeEditModal()}>
                            <DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>Edit Tipe Monitoring</DialogTitle><DialogDescription>Perbarui kode, nama, dan logo.</DialogDescription></DialogHeader><form onSubmit={handleEdit} className="space-y-5"><MonitoringFormFields data={editForm.data} errors={editForm.errors} processing={editForm.processing} onTextChange={(key, value) => editForm.setData(key, value)} onLogoChange={(file) => editForm.setData('logo', file)} onRemoveLogoChange={(checked) => editForm.setData('remove_logo', checked)} existingLogoUrl={editingItem?.logo_url ?? null} photoPreviewUrl={editPreviewUrl} /><DialogFooter><Button type="button" variant="outline" className="border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800" onClick={closeEditModal}>Batal</Button><Button type="submit" disabled={editForm.processing}>Simpan Perubahan</Button></DialogFooter></form></DialogContent>
                        </Dialog>

                        <Dialog open={Boolean(deletingItem)} onOpenChange={(open) => !open && setDeletingItem(null)}>
                            <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Hapus Tipe Monitoring</DialogTitle><DialogDescription>Tindakan ini tidak bisa dibatalkan.</DialogDescription></DialogHeader><div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><div className="space-y-2"><p>Tipe monitoring <span className="font-semibold">{deletingItem?.nama}</span> akan dihapus permanen.</p><p className="text-xs opacity-90">Data yang masih dipakai lokasi akan ditolak saat hapus.</p></div></div></div><DialogFooter><Button type="button" variant="outline" className="border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800" onClick={() => setDeletingItem(null)}>Batal</Button><Button type="button" variant="destructive" onClick={handleDelete}>Hapus</Button></DialogFooter></DialogContent>
                        </Dialog>
                    </>
                );
            }}
        </MainLayouts>
    );
}

function StatCard({ title, value, subtitle }: { title: string; value: number; subtitle: string }) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="mb-4 inline-flex rounded-xl bg-sky-100 p-2 text-sky-700 dark:bg-sky-500/10 dark:text-sky-200"><Activity className="h-5 w-5" /></div><p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{title}</p><p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{value}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p></div>;
}

function MonitoringFormFields({ data, errors, processing, onTextChange, onLogoChange, onRemoveLogoChange, existingLogoUrl, photoPreviewUrl }: { data: FormData | EditFormData; errors: Record<string, string | undefined>; processing: boolean; onTextChange: (key: 'kode' | 'nama', value: string) => void; onLogoChange: (file: File | null) => void; onRemoveLogoChange?: (checked: boolean) => void; existingLogoUrl?: string | null; photoPreviewUrl?: string | null }) {
    const shouldRemoveLogo = 'remove_logo' in data ? data.remove_logo : false;
    return <div className="grid gap-4"><div className="grid gap-2"><Label htmlFor="kode">Kode</Label><Input id="kode" value={data.kode} disabled={processing} onChange={(e) => onTextChange('kode', e.target.value)} placeholder="listrik_3_phase" /><InputError message={errors.kode} /></div><div className="grid gap-2"><Label htmlFor="nama">Nama</Label><Input id="nama" value={data.nama} disabled={processing} onChange={(e) => onTextChange('nama', e.target.value)} placeholder="Listrik 3 Phase" /><InputError message={errors.nama} /></div><div className="grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex items-start gap-4"><Avatar className="h-20 w-20 rounded-2xl border border-slate-200 dark:border-slate-700">{photoPreviewUrl ? <AvatarImage src={photoPreviewUrl} alt="Preview logo" className="object-cover" /> : existingLogoUrl ? <AvatarImage src={existingLogoUrl} alt="Logo" className="object-cover" /> : null}<AvatarFallback className="rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-200"><Activity className="h-6 w-6" /></AvatarFallback></Avatar><div className="min-w-0 flex-1 space-y-2"><div><Label htmlFor="logo">Logo</Label><p className="text-xs text-slate-500 dark:text-slate-400">JPG, PNG, atau WEBP maksimal 2 MB.</p></div><Input id="logo" type="file" accept=".jpg,.jpeg,.png,.webp" disabled={processing} onChange={(e) => onLogoChange(e.target.files?.[0] ?? null)} className="cursor-pointer dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />{data.logo ? <Button type="button" variant="outline" size="sm" disabled={processing} onClick={() => onLogoChange(null)}>Hapus File Pilihan</Button> : null}</div></div>{onRemoveLogoChange ? <label className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300"><input type="checkbox" checked={shouldRemoveLogo} disabled={processing || Boolean(data.logo)} onChange={(e) => onRemoveLogoChange(e.target.checked)} className="mt-1" /><span>Hapus logo lama saat simpan perubahan.</span></label> : null}<InputError message={errors.logo} /></div></div>;
}

function FloatingToast({ toast, isDarkMode, onClose }: { toast: FlashMessage; isDarkMode: boolean; onClose: () => void }) {
    const isSuccess = toast.type !== 'error';
    return <div className="pointer-events-none fixed top-20 right-6 z-50 flex w-full max-w-sm justify-end"><Alert variant={isSuccess ? 'default' : 'destructive'} className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur ${isSuccess ? isDarkMode ? 'border-sky-500/30 bg-sky-500/10 text-sky-100' : 'border-sky-200 bg-white text-slate-900' : isDarkMode ? 'border-rose-500/30 bg-rose-500/10 text-rose-100' : 'border-rose-200 bg-white text-slate-900'}`}>{isSuccess ? <CircleCheckBig className="mt-0.5 h-5 w-5 text-sky-500 dark:text-sky-300" /> : <CircleAlert className="mt-0.5 h-5 w-5 text-rose-500 dark:text-rose-300" />}<div className="min-w-0 flex-1 pr-6"><AlertTitle className="text-sm">{isSuccess ? 'Berhasil' : 'Gagal'}</AlertTitle><AlertDescription className="text-sm">{toast.message}</AlertDescription></div><button type="button" onClick={onClose} className="absolute top-3 right-3 rounded-md p-1 text-slate-400 hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/5 dark:hover:text-slate-100" aria-label="Tutup notifikasi"><X className="h-4 w-4" /></button></Alert></div>;
}

function useObjectUrl(file: File | null) {
    const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
    useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
    return url;
}

function formatDateTime(value: string | null) {
    if (!value) return '-';
    return new Date(value).toLocaleString('id-ID');
}
