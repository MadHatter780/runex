import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Building2,
    ChevronLeft,
    ChevronRight,
    FileText,
    LoaderCircle,
    MapPinned,
    Plus,
    Search,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import MainLayouts from '@/pages/v2/layouts/main-layouts';
import {
    destroy as destroyPerusahaan,
    store as storePerusahaan,
    update as updatePerusahaan,
} from '@/routes/management/perusahaan';
import { type SharedData } from '@/types';

import { FloatingToast } from './components/floating-toast';
import { PerusahaanCard } from './components/perusahaan-card';
import { PerusahaanFormFields } from './components/perusahaan-form-fields';
import { StatCard } from './components/stat-card';
import {
    type EditPerusahaanFormData,
    type ManagedPerusahaan,
    type PageProps,
    type PerusahaanFormData,
} from './types';
import { emptyForm, formatCoverageLabel, useObjectUrl } from './utils';

const perusahaanDialogClassName =
    'max-h-[90vh] overflow-y-auto rounded-2xl border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9)]';
const perusahaanDialogCancelButtonClassName =
    'dark:border-slate-600 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white';
const perusahaanDialogPrimaryButtonClassName =
    'bg-slate-800 text-white hover:bg-slate-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400';

export default function PerusahaanListPage({
    perusahaan,
    filters,
    stats,
    pagination,
}: PageProps) {
    const { flash } = usePage<SharedData>().props;
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ManagedPerusahaan | null>(
        null,
    );
    const [detailItem, setDetailItem] = useState<ManagedPerusahaan | null>(
        null,
    );
    const [deletingItem, setDeletingItem] = useState<ManagedPerusahaan | null>(
        null,
    );
    const [dismissedFlashMessage, setDismissedFlashMessage] = useState<
        string | null
    >(null);
    const [searchInput, setSearchInput] = useState(() => filters.search);

    const visiblePages = useMemo(() => {
        const start = Math.max(1, pagination.current_page - 2);
        const end = Math.min(pagination.last_page, start + 4);

        return Array.from(
            { length: end - start + 1 },
            (_, index) => start + index,
        );
    }, [pagination.current_page, pagination.last_page]);

    const toast =
        flash?.message && flash.message !== dismissedFlashMessage
            ? flash
            : null;

    useEffect(() => {
        if (!toast?.message) {
            return;
        }

        const timeout = window.setTimeout(
            () => setDismissedFlashMessage(toast.message ?? null),
            4000,
        );

        return () => window.clearTimeout(timeout);
    }, [toast]);

    const openEditModal = (item: ManagedPerusahaan) => {
        setEditingItem(item);
    };

    const handleDelete = () => {
        if (!deletingItem) return;

        router.delete(destroyPerusahaan.url(deletingItem.id), {
            preserveState: false,
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    const submitSearch = (page = 1) => {
        const search = searchInput.trim();

        router.get(
            '/management/perusahaan',
            { search: search || undefined, page },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <MainLayouts title="Master Data Perusahaan" optional="relative z-0">
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title="Master Data Perusahaan" />

                        <div className="space-y-6 p-6">
                            {toast?.message ? (
                                <FloatingToast
                                    toast={toast}
                                    isDarkMode={isDarkMode}
                                    onClose={() =>
                                        setDismissedFlashMessage(
                                            toast.message ?? null,
                                        )
                                    }
                                />
                            ) : null}

                            <section
                                className={`overflow-hidden rounded-3xl border p-6 ${
                                    isDarkMode
                                        ? 'border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 text-slate-100'
                                        : 'border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 text-white'
                                }`}
                            >
                                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                                    <div className="max-w-2xl">
                                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide">
                                            <Building2 size={14} />
                                            Master Data
                                        </div>
                                        <h1 className="mt-4 text-3xl font-semibold">
                                            Kelola data perusahaan
                                        </h1>
                                        <p className="mt-2 text-sm text-slate-300">
                                            Kelola profil, lokasi operasional,
                                            dan pengguna setiap perusahaan.
                                        </p>
                                    </div>

                                    <Button
                                        type="button"
                                        onClick={() => setIsCreateOpen(true)}
                                        className="h-11 rounded-xl bg-cyan-400 px-5 text-slate-950 hover:bg-cyan-300"
                                    >
                                        <Plus />
                                        Tambah Perusahaan
                                    </Button>
                                </div>
                            </section>

                            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                <StatCard
                                    title="Total Perusahaan"
                                    value={String(stats.total_perusahaan)}
                                    subtitle="Seluruh data master"
                                    detail="Menjadi pusat data untuk relasi user, lokasi, dan identitas perusahaan."
                                    meta="Master"
                                    tone="sky"
                                    icon={<Building2 size={18} />}
                                />

                                <StatCard
                                    title="Dengan Deskripsi"
                                    value={String(stats.dengan_deskripsi)}
                                    subtitle="Profil perusahaan terisi"
                                    detail="Profil yang lengkap memudahkan identifikasi perusahaan saat dicari atau dibuka detailnya."
                                    meta={formatCoverageLabel(
                                        stats.dengan_deskripsi,
                                        stats.total_perusahaan,
                                    )}
                                    tone="emerald"
                                    icon={<FileText size={18} />}
                                />

                                <StatCard
                                    title="Total Lokasi"
                                    value={String(stats.total_lokasi)}
                                    subtitle="Titik operasional terhubung"
                                    detail="Menunjukkan cakupan lokasi yang dikelola dan dipantau dari seluruh perusahaan."
                                    meta="Terhubung"
                                    tone="amber"
                                    icon={<MapPinned size={18} />}
                                />
                            </section>

                            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                    <div>
                                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                            Daftar Perusahaan
                                        </h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Menampilkan {pagination.from ?? 0}-
                                            {pagination.to ?? 0} dari{' '}
                                            {pagination.total} perusahaan.
                                        </p>
                                    </div>

                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            submitSearch(1);
                                        }}
                                        className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
                                    >
                                        <div className="relative min-w-[16rem]">
                                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                value={searchInput}
                                                onChange={(event) =>
                                                    setSearchInput(
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Cari nama atau deskripsi..."
                                                className="pl-9 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                            />
                                            {searchInput ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchInput('');
                                                        router.get(
                                                            '/management/perusahaan',
                                                            {},
                                                            {
                                                                preserveState: true,
                                                                preserveScroll: true,
                                                                replace: true,
                                                            },
                                                        );
                                                    }}
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            ) : null}
                                        </div>

                                        <Button type="submit">
                                            <Search />
                                            Search
                                        </Button>
                                    </form>
                                </div>

                                {perusahaan.length === 0 ? (
                                    <div className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                                        Belum ada data perusahaan.
                                    </div>
                                ) : (
                                    <div className="grid gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">
                                        {perusahaan.map((item) => (
                                            <PerusahaanCard
                                                key={item.id}
                                                item={item}
                                                onDetail={() =>
                                                    setDetailItem(item)
                                                }
                                                onEdit={() =>
                                                    openEditModal(item)
                                                }
                                                onDelete={() =>
                                                    setDeletingItem(item)
                                                }
                                            />
                                        ))}
                                    </div>
                                )}

                                {pagination.last_page > 1 ? (
                                    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Halaman {pagination.current_page}{' '}
                                            dari {pagination.last_page}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    pagination.current_page <= 1
                                                }
                                                onClick={() =>
                                                    submitSearch(
                                                        pagination.current_page -
                                                            1,
                                                    )
                                                }
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </Button>
                                            {visiblePages.map((page) => (
                                                <Button
                                                    key={page}
                                                    type="button"
                                                    size="sm"
                                                    variant={
                                                        page ===
                                                        pagination.current_page
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    onClick={() =>
                                                        submitSearch(page)
                                                    }
                                                >
                                                    {page}
                                                </Button>
                                            ))}
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    pagination.current_page >=
                                                    pagination.last_page
                                                }
                                                onClick={() =>
                                                    submitSearch(
                                                        pagination.current_page +
                                                            1,
                                                    )
                                                }
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                            </section>
                        </div>

                        <CreatePerusahaanDialog
                            open={isCreateOpen}
                            onClose={() => setIsCreateOpen(false)}
                        />

                        {editingItem ? (
                            <EditPerusahaanDialog
                                key={editingItem.id}
                                item={editingItem}
                                onClose={() => setEditingItem(null)}
                            />
                        ) : null}

                        <Dialog
                            open={Boolean(detailItem)}
                            onOpenChange={(open) =>
                                !open && setDetailItem(null)
                            }
                        >
                            <DialogContent
                                className={`${perusahaanDialogClassName} sm:max-w-xl`}
                            >
                                <DialogHeader>
                                    <DialogTitle className="text-slate-950 dark:text-white">
                                        Detail User Perusahaan
                                    </DialogTitle>
                                    <DialogDescription className="text-slate-500 dark:text-slate-400">
                                        Daftar user yang terhubung ke{' '}
                                        {detailItem?.nama_perusahaan}.
                                    </DialogDescription>
                                </DialogHeader>

                                {detailItem?.related_users.length ? (
                                    <div className="space-y-3">
                                        {detailItem.related_users.map(
                                            (user) => (
                                                <div
                                                    key={user.id}
                                                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/60"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <Avatar className="h-11 w-11 border border-slate-200 dark:border-slate-700">
                                                            {user.photo_url ? (
                                                                <AvatarImage
                                                                    src={
                                                                        user.photo_url
                                                                    }
                                                                    alt={
                                                                        user.name
                                                                    }
                                                                    className="object-cover"
                                                                />
                                                            ) : null}
                                                            <AvatarFallback className="bg-slate-200 text-slate-700 dark:bg-sky-500/15 dark:text-sky-200">
                                                                {user.name
                                                                    .split(' ')
                                                                    .filter(
                                                                        Boolean,
                                                                    )
                                                                    .slice(0, 2)
                                                                    .map(
                                                                        (
                                                                            part,
                                                                        ) =>
                                                                            part[0]?.toUpperCase() ??
                                                                            '',
                                                                    )
                                                                    .join('')}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="min-w-0">
                                                            <p className="font-medium text-slate-900 dark:text-slate-100">
                                                                {user.name}
                                                            </p>
                                                            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                                                                {user.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="inline-flex rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                                                        {user.role ?? '-'}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-400">
                                        Belum ada user yang terhubung ke
                                        perusahaan ini.
                                    </div>
                                )}

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDetailItem(null)}
                                        className={
                                            perusahaanDialogCancelButtonClassName
                                        }
                                    >
                                        Tutup
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(deletingItem)}
                            onOpenChange={(open) =>
                                !open && setDeletingItem(null)
                            }
                        >
                            <DialogContent
                                className={`${perusahaanDialogClassName} sm:max-w-md`}
                            >
                                <DialogHeader>
                                    <DialogTitle className="text-slate-950 dark:text-white">
                                        Hapus Perusahaan
                                    </DialogTitle>
                                    <DialogDescription className="text-slate-500 dark:text-slate-400">
                                        Tindakan ini tidak bisa dibatalkan.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                                        <div className="space-y-2">
                                            <p>
                                                Perusahaan{' '}
                                                <span className="font-semibold">
                                                    {
                                                        deletingItem?.nama_perusahaan
                                                    }
                                                </span>{' '}
                                                akan dihapus permanen.
                                            </p>
                                            <p className="text-xs opacity-90">
                                                Lokasi terkait ikut terhapus,
                                                relasi user akan kosong.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDeletingItem(null)}
                                        className={
                                            perusahaanDialogCancelButtonClassName
                                        }
                                    >
                                        Batal
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={handleDelete}
                                        className="dark:bg-rose-600 dark:text-white dark:hover:bg-rose-500"
                                    >
                                        Hapus Perusahaan
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </>
                );
            }}
        </MainLayouts>
    );
}

function CreatePerusahaanDialog({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const form = useForm<PerusahaanTextFormData>({
        nama_perusahaan: emptyForm.nama_perusahaan,
        deskripsi_perusahaan: emptyForm.deskripsi_perusahaan,
    });
    const [photo, setPhoto] = useState<File | null>(null);
    const previewUrl = useObjectUrl(photo);
    const formFieldsData = useMemo<PerusahaanFormData>(
        () => ({
            ...form.data,
            foto_perusahaan: photo,
        }),
        [form.data, photo],
    );

    const closeDialog = () => {
        form.reset();
        form.clearErrors();
        setPhoto(null);
        onClose();
    };

    const handleCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            foto_perusahaan: photo,
        }));

        form.post(storePerusahaan.url(), {
            preserveState: true,
            preserveScroll: true,
            forceFormData: true,
            onSuccess: closeDialog,
            onFinish: () => form.transform((data) => data),
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => !nextOpen && closeDialog()}
        >
            <DialogContent
                className={`${perusahaanDialogClassName} sm:max-w-xl`}
            >
                <DialogHeader>
                    <DialogTitle className="text-slate-950 dark:text-white">
                        Tambah Perusahaan
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 dark:text-slate-400">
                        Buat data perusahaan baru.
                    </DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleCreate}>
                    <PerusahaanFormFields
                        data={formFieldsData}
                        errors={form.errors}
                        processing={form.processing}
                        onTextChange={(key, value) => form.setData(key, value)}
                        onPhotoChange={setPhoto}
                        photoPreviewUrl={previewUrl}
                    />
                    <UploadProgress
                        processing={form.processing}
                        percentage={form.progress?.percentage ?? null}
                    />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDialog}
                            disabled={form.processing}
                            className={perusahaanDialogCancelButtonClassName}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className={perusahaanDialogPrimaryButtonClassName}
                        >
                            {form.processing ? (
                                <>
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                    Mengupload...
                                </>
                            ) : (
                                'Simpan Perusahaan'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function EditPerusahaanDialog({
    item,
    onClose,
}: {
    item: ManagedPerusahaan;
    onClose: () => void;
}) {
    const form = useForm<EditPerusahaanTextFormData>({
        nama_perusahaan: item.nama_perusahaan,
        deskripsi_perusahaan: item.deskripsi_perusahaan ?? '',
        remove_foto_perusahaan: false,
    });
    const [photo, setPhoto] = useState<File | null>(null);
    const previewUrl = useObjectUrl(photo);
    const photoPreviewUrl =
        previewUrl ??
        (!form.data.remove_foto_perusahaan ? item.foto_url : null);
    const formFieldsData = useMemo<EditPerusahaanFormData>(
        () => ({
            ...form.data,
            foto_perusahaan: photo,
        }),
        [form.data, photo],
    );

    const closeDialog = () => {
        form.reset();
        form.clearErrors();
        setPhoto(null);
        onClose();
    };

    const handleEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            foto_perusahaan: photo,
            _method: 'put',
        }));

        form.post(updatePerusahaan.url(item.id), {
            preserveState: true,
            preserveScroll: true,
            forceFormData: true,
            onSuccess: closeDialog,
            onFinish: () => form.transform((data) => data),
        });
    };

    return (
        <Dialog open onOpenChange={(nextOpen) => !nextOpen && closeDialog()}>
            <DialogContent
                className={`${perusahaanDialogClassName} sm:max-w-xl`}
            >
                <DialogHeader>
                    <DialogTitle className="text-slate-950 dark:text-white">
                        Edit Perusahaan
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 dark:text-slate-400">
                        Perbarui data perusahaan yang dipilih.
                    </DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleEdit}>
                    <PerusahaanFormFields
                        data={formFieldsData}
                        errors={form.errors}
                        processing={form.processing}
                        onTextChange={(key, value) => form.setData(key, value)}
                        onPhotoChange={(file) => {
                            setPhoto(file);

                            if (file) {
                                form.setData('remove_foto_perusahaan', false);
                            }
                        }}
                        onRemovePhotoChange={(checked) =>
                            form.setData('remove_foto_perusahaan', checked)
                        }
                        existingPhotoUrl={item.foto_url}
                        photoPreviewUrl={photoPreviewUrl}
                    />
                    <UploadProgress
                        processing={form.processing}
                        percentage={form.progress?.percentage ?? null}
                    />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDialog}
                            disabled={form.processing}
                            className={perusahaanDialogCancelButtonClassName}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className={perusahaanDialogPrimaryButtonClassName}
                        >
                            {form.processing ? (
                                <>
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                    Mengupload...
                                </>
                            ) : (
                                'Update Perusahaan'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

type PerusahaanTextFormData = Omit<PerusahaanFormData, 'foto_perusahaan'>;

type EditPerusahaanTextFormData = Omit<
    EditPerusahaanFormData,
    'foto_perusahaan'
>;

function UploadProgress({
    processing,
    percentage,
}: {
    processing: boolean;
    percentage: number | null;
}) {
    if (!processing) {
        return null;
    }

    return (
        <div className="rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
            <div className="flex items-center justify-between gap-3">
                <span>Upload ke database sedang diproses...</span>
                {percentage !== null ? (
                    <span className="font-medium">{percentage}%</span>
                ) : null}
            </div>
            {percentage !== null ? (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sky-100 dark:bg-sky-950">
                    <div
                        className="h-full rounded-full bg-sky-500 transition-all"
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            ) : null}
        </div>
    );
}
