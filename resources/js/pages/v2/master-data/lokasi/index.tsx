import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Building2,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    CircleCheckBig,
    Droplets,
    Edit3,
    FolderKanban,
    Gauge,
    History,
    MapPin,
    MapPinned,
    Network,
    Plus,
    Search,
    Trash2,
    Users,
    Waypoints,
    Wind,
    X,
    Zap,
} from 'lucide-react';
import {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';

import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import MainLayouts from '@/pages/v2/layouts/main-layouts';
import { type FlashMessage, type SharedData } from '@/types';

type ManagedLokasi = {
    id: number;
    slug: string | null;
    perusahaan_id: number;
    nama_lokasi: string;
    foto_lokasi: string | null;
    foto_url: string | null;
    deskripsi: string | null;
    alamat: string | null;
    is_portable: boolean;
    koordinat_x: number | null;
    koordinat_y: number | null;
    topic: string | null;
    api_link: string | null;
    protocol: string | null;
    tipe_monitoring_id: number | null;
    perusahaan_name: string | null;
    perusahaan_foto_url: string | null;
    monitoring_type: string | null;
    monitoring_label: string | null;
    user_ids: number[];
    assigned_users: {
        id: number;
        name: string;
        email: string;
        role: string | null;
        photo_url: string | null;
    }[];
    assigned_users_count: number;
    created_at: string | null;
};

type PerusahaanOption = {
    id: number;
    nama_perusahaan: string;
};

type UserOption = {
    id: number;
    name: string;
    email: string;
    role: string | null;
    photo_url: string | null;
    perusahaan_ids: number[];
    perusahaan_names: string[];
};

type ResourceMeta = {
    section_title: string;
    page_title: string;
    description: string;
    index_url: string;
    dashboard_url: string;
    map_url: string;
    map_page_title: string;
    map_heading: string;
};

type LokasiManagementPageProps = {
    lokasi: ManagedLokasi[];
    resourceMeta: ResourceMeta;
    filters: { search: string };
    perusahaanOptions: PerusahaanOption[];
    userOptions: UserOption[];
    monitoringOptions: MonitoringOption[];
    stats: {
        total_lokasi: number;
        total_perusahaan_terhubung: number;
        dengan_topic: number;
        portabel: number;
    };
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
};

type MonitoringOption = {
    value: string;
    label: string;
    code: string;
};

type FormData = {
    perusahaan_id: string;
    nama_lokasi: string;
    deskripsi: string;
    alamat: string;
    is_portable: boolean;
    koordinat_x: string;
    koordinat_y: string;
    topic: string;
    api_link: string;
    protocol: string;
    tipe_monitoring_id: string;
    user_ids: string[];
    foto_lokasi: File | null;
};

type EditFormData = FormData & {
    remove_foto_lokasi: boolean;
};

const createEmptyForm = (defaultPerusahaanId?: number): FormData => ({
    perusahaan_id: defaultPerusahaanId ? String(defaultPerusahaanId) : '',
    nama_lokasi: '',
    deskripsi: '',
    alamat: '',
    is_portable: false,
    koordinat_x: '',
    koordinat_y: '',
    topic: '',
    api_link: '',
    protocol: 'mqtt',
    tipe_monitoring_id: '',
    user_ids: [],
    foto_lokasi: null,
});

export default function LokasiManagementPage({
    lokasi,
    resourceMeta,
    filters,
    perusahaanOptions,
    userOptions,
    monitoringOptions,
    stats,
    pagination,
}: LokasiManagementPageProps) {
    const { flash } = usePage<SharedData>().props;
    const defaultPerusahaanId = perusahaanOptions[0]?.id;
    const [searchInput, setSearchInput] = useState(() => filters.search);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ManagedLokasi | null>(null);
    const [detailUsersItem, setDetailUsersItem] =
        useState<ManagedLokasi | null>(null);
    const [deletingItem, setDeletingItem] = useState<ManagedLokasi | null>(
        null,
    );
    const [dismissedFlashMessage, setDismissedFlashMessage] = useState<
        string | null
    >(null);

    const createForm = useForm<FormData>(createEmptyForm(defaultPerusahaanId));
    const editForm = useForm<EditFormData>({
        ...createEmptyForm(defaultPerusahaanId),
        remove_foto_lokasi: false,
    });
    const [createPhoto, setCreatePhoto] = useState<File | null>(null);
    const [editPhoto, setEditPhoto] = useState<File | null>(null);

    const createPreviewUrl = useObjectUrl(createPhoto);
    const editPreviewUrl = useObjectUrl(editPhoto);

    const visiblePages = useMemo(() => {
        const start = Math.max(1, pagination.current_page - 2);
        const end = Math.min(pagination.last_page, start + 4);

        return Array.from(
            { length: end - start + 1 },
            (_, index) => start + index,
        );
    }, [pagination.current_page, pagination.last_page]);

    const groupedLokasi = useMemo(() => {
        const groups = lokasi.reduce<
            Map<
                string,
                {
                    perusahaanName: string;
                    perusahaanFotoUrl: string | null;
                    items: ManagedLokasi[];
                }
            >
        >((accumulator, item) => {
            const perusahaanName = item.perusahaan_name ?? 'Tanpa perusahaan';
            const key = `${item.perusahaan_id ?? 0}-${perusahaanName}`;
            const existingGroup = accumulator.get(key);

            if (existingGroup) {
                existingGroup.items.push(item);
                return accumulator;
            }

            accumulator.set(key, {
                perusahaanName,
                perusahaanFotoUrl: item.perusahaan_foto_url,
                items: [item],
            });

            return accumulator;
        }, new Map());

        return Array.from(groups.values());
    }, [lokasi]);

    const toast =
        flash?.message && flash.message !== dismissedFlashMessage
            ? flash
            : null;

    useEffect(() => {
        if (!toast?.message) return;

        const timeout = window.setTimeout(
            () => setDismissedFlashMessage(toast.message ?? null),
            4000,
        );

        return () => window.clearTimeout(timeout);
    }, [toast]);

    const closeCreateModal = () => {
        createForm.reset();
        createForm.setData(createEmptyForm(defaultPerusahaanId));
        createForm.clearErrors();
        setCreatePhoto(null);
        setIsCreateOpen(false);
    };

    const closeEditModal = () => {
        editForm.reset();
        editForm.clearErrors();
        setEditPhoto(null);
        setEditingItem(null);
    };

    const openEditModal = useCallback(
        (item: ManagedLokasi) => {
            editForm.clearErrors();
            editForm.setData({
                perusahaan_id: String(item.perusahaan_id),
                nama_lokasi: item.nama_lokasi,
                deskripsi: item.deskripsi ?? '',
                alamat: item.alamat ?? '',
                is_portable: item.is_portable,
                koordinat_x:
                    item.koordinat_x === null ? '' : String(item.koordinat_x),
                koordinat_y:
                    item.koordinat_y === null ? '' : String(item.koordinat_y),
                topic: item.topic ?? '',
                api_link: item.api_link ?? '',
                protocol: item.protocol ?? 'mqtt',
                tipe_monitoring_id: item.tipe_monitoring_id
                    ? String(item.tipe_monitoring_id)
                    : '',
                user_ids: item.user_ids.map((userId) => String(userId)),
                foto_lokasi: null,
                remove_foto_lokasi: false,
            });
            setEditPhoto(null);
            setEditingItem(item);
        },
        [editForm],
    );

    const submitSearch = (event?: FormEvent<HTMLFormElement>, page = 1) => {
        event?.preventDefault();

        const search = searchInput.trim();

        router.get(
            resourceMeta.index_url,
            { search: search || undefined, page },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        createForm.transform((data) => ({
            ...data,
            foto_lokasi: createPhoto,
        }));

        createForm.post(resourceMeta.index_url, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: closeCreateModal,
            onFinish: () => createForm.transform((data) => data),
        });
    };

    const handleEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingItem) return;

        editForm.transform((data) => ({
            ...data,
            foto_lokasi: editPhoto,
            _method: 'put',
        }));

        editForm.post(`${resourceMeta.index_url}/${editingItem.id}`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: closeEditModal,
            onFinish: () => editForm.transform((data) => data),
        });
    };

    const handleDelete = () => {
        if (!deletingItem) return;

        router.delete(`${resourceMeta.index_url}/${deletingItem.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    const handleShowUsers = useCallback((item: ManagedLokasi) => {
        setDetailUsersItem(item);
    }, []);

    const handleQueueDelete = useCallback((item: ManagedLokasi) => {
        setDeletingItem(item);
    }, []);

    return (
        <MainLayouts title={resourceMeta.page_title} optional="relative z-0">
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title={resourceMeta.page_title} />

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
                                className={`rounded-3xl border p-6 ${
                                    isDarkMode
                                        ? 'border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 text-slate-100'
                                        : 'border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 text-white'
                                }`}
                            >
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="rounded-2xl bg-cyan-500/10 p-3 text-cyan-300">
                                            <MapPinned className="h-6 w-6" />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-semibold tracking-[0.24em] text-slate-300 uppercase">
                                                Master Data
                                            </p>
                                            <h1 className="text-3xl font-semibold">
                                                {resourceMeta.section_title}
                                            </h1>
                                            <p className="max-w-2xl text-sm text-slate-300">
                                                {resourceMeta.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            asChild
                                            type="button"
                                            className="bg-white text-slate-900 hover:bg-slate-200"
                                        >
                                            <Link href={resourceMeta.map_url}>
                                                <MapPinned className="h-4 w-4" />
                                                Buka Halaman Map
                                            </Link>
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={() =>
                                                setIsCreateOpen(true)
                                            }
                                            disabled={
                                                perusahaanOptions.length === 0
                                            }
                                            className="bg-cyan-400 text-slate-950 hover:bg-cyan-300"
                                        >
                                            <Plus className="h-4 w-4" />
                                            Tambah Lokasi
                                        </Button>
                                    </div>
                                </div>
                            </section>

                            <section className="grid gap-4 md:grid-cols-4">
                                <InfoCard
                                    icon={<FolderKanban className="h-5 w-5" />}
                                    title="Total Lokasi"
                                    description={`${stats.total_lokasi} lokasi terdaftar`}
                                />
                                <InfoCard
                                    icon={<Network className="h-5 w-5" />}
                                    title="Perusahaan Terhubung"
                                    description={`${stats.total_perusahaan_terhubung} perusahaan memiliki lokasi`}
                                />
                                <InfoCard
                                    icon={<Waypoints className="h-5 w-5" />}
                                    title="Dengan Topic"
                                    description={`${stats.dengan_topic} lokasi sudah punya topic MQTT`}
                                />
                                <InfoCard
                                    icon={<MapPin className="h-5 w-5" />}
                                    title="Portabel"
                                    description={`${stats.portabel} lokasi langsung ke dashboard`}
                                />
                            </section>

                            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                    <div>
                                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                            Daftar Lokasi
                                        </h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Menampilkan {pagination.from ?? 0}-
                                            {pagination.to ?? 0} dari{' '}
                                            {pagination.total} lokasi.
                                        </p>
                                    </div>

                                    <form
                                        onSubmit={(event) =>
                                            submitSearch(event, 1)
                                        }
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
                                                placeholder="Cari lokasi, perusahaan, API link, portabel, topic MQTT, protocol, atau monitoring..."
                                                className="pl-9 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                            />
                                            {searchInput ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchInput('');
                                                        router.get(
                                                            resourceMeta.index_url,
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
                                            <Search className="h-4 w-4" />
                                            Search
                                        </Button>
                                    </form>
                                </div>

                                {perusahaanOptions.length === 0 ? (
                                    <div className="px-6 py-8 text-sm text-amber-700 dark:text-amber-300">
                                        Tambahkan perusahaan terlebih dahulu
                                        sebelum membuat lokasi.
                                    </div>
                                ) : null}

                                {lokasi.length === 0 ? (
                                    <div className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                                        Belum ada data lokasi.
                                    </div>
                                ) : (
                                    <div className="space-y-5 p-5">
                                        {groupedLokasi.map((group) => (
                                            <section
                                                key={group.perusahaanName}
                                                className="rounded-2xl border border-slate-300 bg-slate-100/90 p-4 dark:border-slate-700 dark:bg-slate-950/80"
                                            >
                                                <div
                                                    className={`relative mb-4 overflow-hidden rounded-2xl border py-10 ${
                                                        group.perusahaanFotoUrl
                                                            ? 'border-slate-200/80'
                                                            : 'border-cyan-200/70 dark:border-cyan-500/20'
                                                    }`}
                                                    style={getCompanyHeaderStyle(
                                                        group.perusahaanName,
                                                        group.perusahaanFotoUrl,
                                                    )}
                                                >
                                                    {group.perusahaanFotoUrl ? (
                                                        <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[1px]" />
                                                    ) : (
                                                        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.02))]" />
                                                    )}

                                                    <div className="relative flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-14 w-14 rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700">
                                                                {group.perusahaanFotoUrl ? (
                                                                    <AvatarImage
                                                                        src={
                                                                            group.perusahaanFotoUrl
                                                                        }
                                                                        alt={
                                                                            group.perusahaanName
                                                                        }
                                                                        className="object-cover"
                                                                    />
                                                                ) : null}
                                                                <AvatarFallback className="rounded-2xl bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-200">
                                                                    {getInitials(
                                                                        group.perusahaanName,
                                                                    ) || (
                                                                        <Building2 className="h-5 w-5" />
                                                                    )}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <h3 className="text-base font-semibold text-white">
                                                                    {
                                                                        group.perusahaanName
                                                                    }
                                                                </h3>
                                                                <p className="text-sm text-slate-200">
                                                                    {
                                                                        group
                                                                            .items
                                                                            .length
                                                                    }{' '}
                                                                    lokasi
                                                                    terhubung
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span className="inline-flex w-fit items-center rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-medium text-white">
                                                            1 row perusahaan
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex gap-4 overflow-x-auto pb-2">
                                                    {group.items.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="w-full max-w-[380px] min-w-[320px] flex-none"
                                                        >
                                                            <MemoizedLokasiCard
                                                                item={item}
                                                                mapUrl={
                                                                    resourceMeta.map_url
                                                                }
                                                                dashboardUrl={
                                                                    resourceMeta.dashboard_url
                                                                }
                                                                onShowUsers={
                                                                    handleShowUsers
                                                                }
                                                                onEdit={
                                                                    openEditModal
                                                                }
                                                                onDelete={
                                                                    handleQueueDelete
                                                                }
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </section>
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
                                                        undefined,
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
                                                        submitSearch(
                                                            undefined,
                                                            page,
                                                        )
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
                                                        undefined,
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

                        <Dialog
                            open={isCreateOpen}
                            onOpenChange={(open) =>
                                !open
                                    ? closeCreateModal()
                                    : setIsCreateOpen(open)
                            }
                        >
                            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Tambah Lokasi</DialogTitle>
                                    <DialogDescription>
                                        Buat lokasi baru dan hubungkan ke satu
                                        perusahaan.
                                    </DialogDescription>
                                </DialogHeader>

                                <form
                                    onSubmit={handleCreate}
                                    className="space-y-6"
                                >
                                    <LokasiFormFields
                                        data={{
                                            ...createForm.data,
                                            foto_lokasi: createPhoto,
                                        }}
                                        errors={createForm.errors}
                                        processing={createForm.processing}
                                        perusahaanOptions={perusahaanOptions}
                                        userOptions={userOptions}
                                        monitoringOptions={monitoringOptions}
                                        onTextChange={(key, value) =>
                                            createForm.setData(key, value)
                                        }
                                        onPortableChange={(checked) =>
                                            createForm.setData((data) => ({
                                                ...data,
                                                is_portable: checked,
                                                koordinat_x: checked
                                                    ? ''
                                                    : data.koordinat_x,
                                                koordinat_y: checked
                                                    ? ''
                                                    : data.koordinat_y,
                                            }))
                                        }
                                        onPerusahaanChange={(value) =>
                                            createForm.setData(
                                                'perusahaan_id',
                                                value,
                                            )
                                        }
                                        onUserToggle={(userId) =>
                                            createForm.setData(
                                                'user_ids',
                                                toggleSelection(
                                                    createForm.data.user_ids,
                                                    userId,
                                                ),
                                            )
                                        }
                                        onPhotoChange={setCreatePhoto}
                                        photoPreviewUrl={createPreviewUrl}
                                    />

                                    <DialogFooter>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={closeCreateModal}
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={createForm.processing}
                                        >
                                            Simpan Lokasi
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(detailUsersItem)}
                            onOpenChange={(open) =>
                                !open && setDetailUsersItem(null)
                            }
                        >
                            <DialogContent className="sm:max-w-xl">
                                <DialogHeader>
                                    <DialogTitle>
                                        Detail Person In Charge
                                    </DialogTitle>
                                    <DialogDescription>
                                        Daftar user yang ditugaskan ke lokasi{' '}
                                        {detailUsersItem?.nama_lokasi}.
                                    </DialogDescription>
                                </DialogHeader>

                                {detailUsersItem?.assigned_users.length ? (
                                    <div className="space-y-3">
                                        {detailUsersItem.assigned_users.map(
                                            (user) => (
                                                <div
                                                    key={user.id}
                                                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
                                                >
                                                    <Avatar className="h-12 w-12 border border-slate-200 dark:border-slate-700">
                                                        {user.photo_url ? (
                                                            <AvatarImage
                                                                src={
                                                                    user.photo_url
                                                                }
                                                                alt={user.name}
                                                                className="object-cover"
                                                            />
                                                        ) : null}
                                                        <AvatarFallback className="bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                                            {getInitials(
                                                                user.name,
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                                                            {user.name}
                                                        </p>
                                                        <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                                                            {user.email}
                                                        </p>
                                                    </div>
                                                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                                        {user.role ??
                                                            'operator'}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                        Belum ada user yang ditugaskan ke lokasi
                                        ini.
                                    </div>
                                )}

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDetailUsersItem(null)}
                                    >
                                        Tutup
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(editingItem)}
                            onOpenChange={(open) => !open && closeEditModal()}
                        >
                            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Edit Lokasi</DialogTitle>
                                    <DialogDescription>
                                        Perbarui data lokasi dan perusahaan
                                        terkait.
                                    </DialogDescription>
                                </DialogHeader>

                                <form
                                    onSubmit={handleEdit}
                                    className="space-y-6"
                                >
                                    <LokasiFormFields
                                        data={{
                                            ...editForm.data,
                                            foto_lokasi: editPhoto,
                                        }}
                                        errors={editForm.errors}
                                        processing={editForm.processing}
                                        perusahaanOptions={perusahaanOptions}
                                        userOptions={userOptions}
                                        monitoringOptions={monitoringOptions}
                                        onTextChange={(key, value) =>
                                            editForm.setData(key, value)
                                        }
                                        onPortableChange={(checked) =>
                                            editForm.setData((data) => ({
                                                ...data,
                                                is_portable: checked,
                                                koordinat_x: checked
                                                    ? ''
                                                    : data.koordinat_x,
                                                koordinat_y: checked
                                                    ? ''
                                                    : data.koordinat_y,
                                            }))
                                        }
                                        onPerusahaanChange={(value) =>
                                            editForm.setData(
                                                'perusahaan_id',
                                                value,
                                            )
                                        }
                                        onUserToggle={(userId) =>
                                            editForm.setData(
                                                'user_ids',
                                                toggleSelection(
                                                    editForm.data.user_ids,
                                                    userId,
                                                ),
                                            )
                                        }
                                        onPhotoChange={(file) => {
                                            setEditPhoto(file);

                                            if (file) {
                                                editForm.setData(
                                                    'remove_foto_lokasi',
                                                    false,
                                                );
                                            }
                                        }}
                                        onRemovePhotoChange={(checked) =>
                                            editForm.setData(
                                                'remove_foto_lokasi',
                                                checked,
                                            )
                                        }
                                        existingPhotoUrl={
                                            editingItem?.foto_url ?? null
                                        }
                                        photoPreviewUrl={editPreviewUrl}
                                    />

                                    <DialogFooter>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={closeEditModal}
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={editForm.processing}
                                        >
                                            Simpan Perubahan
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(deletingItem)}
                            onOpenChange={(open) =>
                                !open && setDeletingItem(null)
                            }
                        >
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Hapus Lokasi</DialogTitle>
                                    <DialogDescription>
                                        Tindakan ini tidak bisa dibatalkan.
                                    </DialogDescription>
                                </DialogHeader>

                                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                                        <div className="space-y-2">
                                            <p>
                                                Lokasi{' '}
                                                <span className="font-semibold">
                                                    {deletingItem?.nama_lokasi}
                                                </span>{' '}
                                                akan dihapus permanen.
                                            </p>
                                            <p className="text-xs opacity-90">
                                                Data koordinat, foto, topic
                                                MQTT, dan protocol lokasi akan
                                                hilang.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDeletingItem(null)}
                                    >
                                        Batal
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={handleDelete}
                                    >
                                        Hapus Lokasi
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

function InfoCard({
    icon,
    title,
    description,
}: {
    icon: ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 inline-flex rounded-xl bg-cyan-100 p-2 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-200">
                {icon}
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {title}
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    );
}

function LokasiCard({
    item,
    mapUrl,
    dashboardUrl,
    onShowUsers,
    onEdit,
    onDelete,
}: {
    item: ManagedLokasi;
    mapUrl: string;
    dashboardUrl: string;
    onShowUsers: (item: ManagedLokasi) => void;
    onEdit: (item: ManagedLokasi) => void;
    onDelete: (item: ManagedLokasi) => void;
}) {
    const monitoringMeta = getMonitoringMeta(item.monitoring_type);
    const MonitoringIcon = monitoringMeta.icon;
    const connectedUserCountLabel =
        item.assigned_users_count === 1
            ? '1 orang'
            : `${item.assigned_users_count} orang`;
    const dashboardHref = buildMonitoringHref(
        dashboardUrl,
        item.slug,
        item.topic,
    );
    const historyHref = buildHistoryHref(item.slug);

    return (
        <article className="rounded-2xl border border-t-[3px] border-slate-300 border-t-cyan-500 bg-white p-5 shadow-[0_10px_25px_-15px_rgba(15,23,42,0.55)] ring-1 ring-slate-900/5 transition duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-[0_18px_35px_-18px_rgba(15,23,42,0.5)] dark:border-slate-700 dark:border-t-cyan-400 dark:bg-slate-900 dark:ring-white/10 dark:hover:border-slate-600 dark:hover:border-t-cyan-300">
            <div className="flex items-start gap-4">
                <Avatar className="h-14 w-14 rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700">
                    {item.foto_url ? (
                        <AvatarImage
                            src={item.foto_url}
                            alt={item.nama_lokasi}
                            className="object-cover"
                        />
                    ) : null}
                    <AvatarFallback className="rounded-2xl bg-white text-cyan-700 dark:bg-slate-900 dark:text-cyan-200">
                        <MapPinned className="h-6 w-6" />
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.nama_lokasi}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        ID #{item.id}
                    </p>
                </div>
            </div>

            <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                        <Network className="h-3.5 w-3.5" />
                        {item.perusahaan_name ?? 'Tanpa perusahaan'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                        <MapPin className="h-3.5 w-3.5" />
                        {item.is_portable
                            ? 'Portabel'
                            : `Long ${item.koordinat_x}, Lat ${item.koordinat_y}`}
                    </span>
                </div>

                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {item.deskripsi || 'Belum ada deskripsi lokasi.'}
                </p>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/70">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                        Alamat
                    </p>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                        {item.alamat || 'Belum ada alamat lokasi.'}
                    </p>
                </div>

                <div className="rounded-2xl border border-dashed border-cyan-300 bg-cyan-50/60 px-4 py-3 dark:border-cyan-500/40 dark:bg-cyan-950/20">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                        Topic MQTT
                    </p>
                    <p className="mt-1 text-sm break-all text-slate-700 dark:text-slate-200">
                        {item.topic || '-'}
                    </p>
                    <p className="mt-3 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                        API Link
                    </p>
                    {item.api_link ? (
                        <a
                            href={item.api_link}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 block text-sm break-all text-cyan-700 hover:underline dark:text-cyan-200"
                        >
                            {item.api_link}
                        </a>
                    ) : (
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            -
                        </p>
                    )}
                    <div className="mt-3 inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-700 uppercase dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200">
                        {item.protocol || 'mqtt'}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/70">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                            Person In Charge
                        </p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            {item.assigned_users_count > 0
                                ? connectedUserCountLabel
                                : 'Belum ada PIC'}
                        </span>
                    </div>

                    {item.assigned_users_count > 0 ? (
                        <div className="mt-3 space-y-3">
                            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-slate-950">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex -space-x-3">
                                        {item.assigned_users
                                            .slice(0, 3)
                                            .map((user) => (
                                                <Avatar
                                                    key={user.id}
                                                    className="h-11 w-11 border-2 border-white dark:border-slate-950"
                                                >
                                                    {user.photo_url ? (
                                                        <AvatarImage
                                                            src={user.photo_url}
                                                            alt={user.name}
                                                            className="object-cover"
                                                        />
                                                    ) : null}
                                                    <AvatarFallback className="bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                                        {getInitials(user.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                            ))}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                                            {item.assigned_users
                                                .slice(0, 2)
                                                .map((user) => user.name)
                                                .join(', ')}
                                            {item.assigned_users_count > 2
                                                ? ` +${item.assigned_users_count - 2} lainnya`
                                                : ''}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Klik untuk lihat detail PIC
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onShowUsers(item)}
                                    className="shrink-0 rounded-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                                >
                                    <Users className="h-4 w-4" />
                                    Detail
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                            Belum ada user yang ditugaskan ke lokasi ini.
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {dashboardHref ? (
                        <Button
                            asChild
                            type="button"
                            variant="outline"
                            className="flex-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                            <Link href={dashboardHref}>
                                <Gauge className="h-4 w-4" />
                                Lihat Dashboard
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="outline"
                            disabled
                            className="flex-1 opacity-70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                            <Gauge className="h-4 w-4" />
                            Dashboard belum terisi
                        </Button>
                    )}
                    {item.is_portable ? (
                        <Button
                            type="button"
                            variant="outline"
                            disabled
                            className="flex-1 opacity-70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                            <MapPinned className="h-4 w-4" />
                            Map tidak tersedia
                        </Button>
                    ) : (
                        <Button
                            asChild
                            type="button"
                            variant="outline"
                            className="flex-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                            <Link href={`${mapUrl}?active_id=${item.id}`}>
                                <MapPinned className="h-4 w-4" />
                                Lihat di Map
                            </Link>
                        </Button>
                    )}
                    <Button
                        asChild={Boolean(historyHref)}
                        type="button"
                        variant="outline"
                        disabled={!historyHref}
                        className="flex-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    >
                        {historyHref ? (
                            <Link href={historyHref}>
                                <History className="h-4 w-4" />
                                Lihat History
                            </Link>
                        ) : (
                            <>
                                <History className="h-4 w-4" />
                                History belum terisi
                            </>
                        )}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onEdit(item)}
                        className="flex-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    >
                        <Edit3 className="h-4 w-4" />
                        Edit
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => onDelete(item)}
                        className="flex-1"
                    >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                    </Button>
                </div>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="mb-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-950/70">
                    <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${monitoringMeta.className}`}
                    >
                        <MonitoringIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-400 uppercase dark:text-slate-500">
                            Monitoring
                        </p>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {item.monitoring_label ?? monitoringMeta.label}
                        </p>
                    </div>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                    Dibuat {formatDateTime(item.created_at)}
                </div>
            </div>
        </article>
    );
}

const MemoizedLokasiCard = memo(LokasiCard);

function LokasiFormFields({
    data,
    errors,
    processing,
    perusahaanOptions,
    userOptions,
    monitoringOptions,
    onTextChange,
    onPortableChange,
    onPerusahaanChange,
    onUserToggle,
    onPhotoChange,
    onRemovePhotoChange,
    existingPhotoUrl,
    photoPreviewUrl,
}: {
    data: FormData | EditFormData;
    errors: Record<string, string | undefined>;
    processing: boolean;
    perusahaanOptions: PerusahaanOption[];
    userOptions: UserOption[];
    monitoringOptions: MonitoringOption[];
    onTextChange: (
        key:
            | 'nama_lokasi'
            | 'deskripsi'
            | 'alamat'
            | 'koordinat_x'
            | 'koordinat_y'
            | 'topic'
            | 'api_link'
            | 'protocol'
            | 'tipe_monitoring_id',
        value: string,
    ) => void;
    onPortableChange: (checked: boolean) => void;
    onPerusahaanChange: (value: string) => void;
    onUserToggle: (userId: string) => void;
    onPhotoChange: (file: File | null) => void;
    onRemovePhotoChange?: (checked: boolean) => void;
    existingPhotoUrl?: string | null;
    photoPreviewUrl?: string | null;
}) {
    const showExistingPhotoOption = Boolean(existingPhotoUrl);
    const shouldRemovePhoto =
        'remove_foto_lokasi' in data ? data.remove_foto_lokasi : false;
    const [pendingUserId, setPendingUserId] = useState('');
    const selectedUsers = useMemo(
        () =>
            userOptions.filter((user) =>
                data.user_ids.includes(String(user.id)),
            ),
        [data.user_ids, userOptions],
    );
    const selectedPerusahaanId = Number(data.perusahaan_id);
    const hasSelectedPerusahaan =
        Number.isFinite(selectedPerusahaanId) && selectedPerusahaanId > 0;
    const availableUsers = useMemo(
        () =>
            userOptions.filter(
                (user) =>
                    (!hasSelectedPerusahaan ||
                        user.perusahaan_ids.includes(selectedPerusahaanId)) &&
                    !data.user_ids.includes(String(user.id)),
            ),
        [
            data.user_ids,
            hasSelectedPerusahaan,
            selectedPerusahaanId,
            userOptions,
        ],
    );
    const activePendingUserId = availableUsers.some(
        (user) => String(user.id) === pendingUserId,
    )
        ? pendingUserId
        : '';
    const isPortable = data.is_portable;
    const longitudeValue = Number(data.koordinat_x);
    const latitudeValue = Number(data.koordinat_y);
    const showLongitudeWarning =
        !isPortable &&
        data.koordinat_x.trim() !== '' &&
        (Number.isNaN(longitudeValue) ||
            longitudeValue < -180 ||
            longitudeValue > 180);
    const showLatitudeWarning =
        !isPortable &&
        data.koordinat_y.trim() !== '' &&
        (Number.isNaN(latitudeValue) ||
            latitudeValue < -90 ||
            latitudeValue > 90);

    return (
        <div className="grid gap-5">
            <div className="grid gap-2">
                <Label htmlFor="perusahaan_id">Perusahaan</Label>
                <Select
                    value={data.perusahaan_id}
                    onValueChange={onPerusahaanChange}
                    disabled={processing}
                >
                    <SelectTrigger id="perusahaan_id">
                        <SelectValue placeholder="Pilih perusahaan" />
                    </SelectTrigger>
                    <SelectContent>
                        {perusahaanOptions.map((option) => (
                            <SelectItem
                                key={option.id}
                                value={String(option.id)}
                            >
                                {option.nama_perusahaan}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.perusahaan_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="nama_lokasi">Nama Lokasi</Label>
                <Input
                    id="nama_lokasi"
                    value={data.nama_lokasi}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('nama_lokasi', event.target.value)
                    }
                />
                <InputError message={errors.nama_lokasi} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="tipe_monitoring_id">Monitoring</Label>
                <Select
                    value={data.tipe_monitoring_id || undefined}
                    onValueChange={(value) =>
                        onTextChange('tipe_monitoring_id', value)
                    }
                    disabled={processing}
                >
                    <SelectTrigger id="tipe_monitoring_id">
                        <SelectValue placeholder="Pilih tipe monitoring" />
                    </SelectTrigger>
                    <SelectContent>
                        {monitoringOptions.map((option) => {
                            const optionMeta = getMonitoringMeta(option.code);
                            const OptionIcon = optionMeta.icon;

                            return (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    <span className="inline-flex items-center gap-2">
                                        <OptionIcon className="h-4 w-4" />
                                        {option.label}
                                    </span>
                                </SelectItem>
                            );
                        })}
                    </SelectContent>
                </Select>
                <InputError message={errors.tipe_monitoring_id} />
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                <Checkbox
                    checked={isPortable}
                    disabled={processing}
                    onCheckedChange={(checked) =>
                        onPortableChange(checked === true)
                    }
                    className="mt-0.5"
                />
                <span className="space-y-1">
                    <span className="block font-medium text-slate-800 dark:text-slate-100">
                        Lokasi portabel
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                        Jika aktif, lokasi tidak masuk map dan tombol lihat akan
                        langsung menuju dashboard monitoring.
                    </span>
                </span>
            </label>
            <InputError message={errors.is_portable} />

            <div className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                    <Label>User Terkait Lokasi</Label>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        Pilih PIC untuk lokasi ini
                    </span>
                </div>
                <div className="grid gap-3 rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <select
                            value={activePendingUserId}
                            disabled={processing || availableUsers.length === 0}
                            onChange={(event) =>
                                setPendingUserId(event.target.value)
                            }
                            className="h-10 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs outline-none focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="">
                                Pilih user untuk ditambahkan
                            </option>
                            {availableUsers.map((user) => (
                                <option key={user.id} value={String(user.id)}>
                                    {user.name} - {user.email}
                                </option>
                            ))}
                        </select>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing || activePendingUserId === ''}
                            onClick={() => {
                                onUserToggle(activePendingUserId);
                                setPendingUserId('');
                            }}
                        >
                            <Plus className="h-4 w-4" />
                            Tambah User
                        </Button>
                    </div>

                    {selectedUsers.length ? (
                        <div className="grid gap-2">
                            {selectedUsers.map((user) => (
                                <div
                                    key={user.id}
                                    className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200"
                                >
                                    <Avatar className="h-10 w-10 border border-slate-200 dark:border-slate-700">
                                        {user.photo_url ? (
                                            <AvatarImage
                                                src={user.photo_url}
                                                alt={user.name}
                                                className="object-cover"
                                            />
                                        ) : null}
                                        <AvatarFallback className="bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-medium">
                                            {user.name}
                                        </span>
                                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                                            {user.email}
                                        </span>
                                        <span className="block truncate text-[11px] text-slate-400 dark:text-slate-500">
                                            {user.perusahaan_names.length
                                                ? user.perusahaan_names.join(
                                                      ', ',
                                                  )
                                                : 'Belum terhubung ke perusahaan'}
                                        </span>
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        disabled={processing}
                                        onClick={() =>
                                            onUserToggle(String(user.id))
                                        }
                                        className="h-9 rounded-xl px-3 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-300"
                                    >
                                        <X className="h-4 w-4" />
                                        Hapus
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Belum ada user yang ditugaskan ke lokasi ini.
                        </p>
                    )}
                </div>
                <InputError message={errors.user_ids} />
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-start gap-4">
                    <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {photoPreviewUrl ? (
                            <img
                                src={photoPreviewUrl}
                                alt="Preview foto lokasi"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center">
                                <MapPinned className="h-6 w-6" />
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                        <div>
                            <Label htmlFor="foto_lokasi">Foto Lokasi</Label>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                JPG, PNG, atau WEBP maksimal 2 MB.
                            </p>
                        </div>

                        <Input
                            id="foto_lokasi"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            disabled={processing}
                            onChange={(event) =>
                                onPhotoChange(event.target.files?.[0] ?? null)
                            }
                            className="cursor-pointer dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />

                        {data.foto_lokasi ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={processing}
                                onClick={() => onPhotoChange(null)}
                            >
                                Hapus File Pilihan
                            </Button>
                        ) : null}
                    </div>
                </div>

                {showExistingPhotoOption && onRemovePhotoChange ? (
                    <label className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        <Checkbox
                            checked={shouldRemovePhoto}
                            disabled={processing || Boolean(data.foto_lokasi)}
                            onCheckedChange={(checked) =>
                                onRemovePhotoChange(checked === true)
                            }
                            className="mt-0.5"
                        />
                        <span>Hapus foto lama saat simpan perubahan.</span>
                    </label>
                ) : null}

                <InputError message={errors.foto_lokasi} />
            </div>

            <div className="grid gap-2 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="koordinat_x">Longitude</Label>
                    <Input
                        id="koordinat_x"
                        value={data.koordinat_x}
                        disabled={processing || isPortable}
                        onChange={(event) =>
                            onTextChange('koordinat_x', event.target.value)
                        }
                        placeholder={
                            isPortable ? 'Tidak diperlukan' : '107.60981'
                        }
                    />
                    {showLongitudeWarning ? (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                            Longitude harus antara -180 sampai 180.
                        </p>
                    ) : null}
                    <InputError message={errors.koordinat_x} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="koordinat_y">Latitude</Label>
                    <Input
                        id="koordinat_y"
                        value={data.koordinat_y}
                        disabled={processing || isPortable}
                        onChange={(event) =>
                            onTextChange('koordinat_y', event.target.value)
                        }
                        placeholder={
                            isPortable ? 'Tidak diperlukan' : '-6.91474'
                        }
                    />
                    {showLatitudeWarning ? (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                            Latitude harus antara -90 sampai 90.
                        </p>
                    ) : null}
                    <InputError message={errors.koordinat_y} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="topic">Topic MQTT</Label>
                <Input
                    id="topic"
                    value={data.topic}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('topic', event.target.value)
                    }
                    placeholder="esp32/data/control_room_ned"
                />
                <InputError message={errors.topic} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="api_link">API Link</Label>
                <Input
                    id="api_link"
                    value={data.api_link}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('api_link', event.target.value)
                    }
                    placeholder="https://api.example.com/lokasi/main-panel"
                />
                <InputError message={errors.api_link} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="protocol">Protocol</Label>
                <Select
                    value={data.protocol || 'mqtt'}
                    onValueChange={(value) => onTextChange('protocol', value)}
                    disabled={processing}
                >
                    <SelectTrigger id="protocol">
                        <SelectValue placeholder="Pilih protocol" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="mqtt">MQTT</SelectItem>
                    </SelectContent>
                </Select>
                <InputError message={errors.protocol} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="alamat">Alamat / Tempat</Label>
                <textarea
                    id="alamat"
                    rows={3}
                    value={data.alamat}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('alamat', event.target.value)
                    }
                    className="min-h-24 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition outline-none focus:border-sky-400 focus:ring-[3px] focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-sky-500/20"
                    placeholder="Tulis alamat atau penjelasan tempat lokasi..."
                />
                <InputError message={errors.alamat} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="deskripsi">Deskripsi</Label>
                <textarea
                    id="deskripsi"
                    rows={5}
                    value={data.deskripsi}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('deskripsi', event.target.value)
                    }
                    className="min-h-28 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition outline-none focus:border-sky-400 focus:ring-[3px] focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-sky-500/20"
                    placeholder="Tulis deskripsi lokasi..."
                />
                <InputError message={errors.deskripsi} />
            </div>
        </div>
    );
}

function FloatingToast({
    toast,
    isDarkMode,
    onClose,
}: {
    toast: FlashMessage;
    isDarkMode: boolean;
    onClose: () => void;
}) {
    const isSuccess = toast.type !== 'error';

    return (
        <div className="pointer-events-none fixed top-20 right-6 z-50 flex w-full max-w-sm justify-end">
            <Alert
                variant={isSuccess ? 'default' : 'destructive'}
                className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur ${
                    isSuccess
                        ? isDarkMode
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                            : 'border-emerald-200 bg-white text-slate-900'
                        : isDarkMode
                          ? 'border-rose-500/30 bg-rose-500/10 text-rose-100'
                          : 'border-rose-200 bg-white text-slate-900'
                }`}
            >
                {isSuccess ? (
                    <CircleCheckBig className="mt-0.5 h-5 w-5 text-emerald-500 dark:text-emerald-300" />
                ) : (
                    <CircleAlert className="mt-0.5 h-5 w-5 text-rose-500 dark:text-rose-300" />
                )}
                <div className="min-w-0 flex-1 pr-6">
                    <AlertTitle className="text-sm">
                        {isSuccess ? 'Berhasil' : 'Gagal'}
                    </AlertTitle>
                    <AlertDescription className="text-sm">
                        {toast.message}
                    </AlertDescription>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-3 rounded-md p-1 text-slate-400 hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/5 dark:hover:text-slate-100"
                    aria-label="Tutup notifikasi"
                >
                    <X className="h-4 w-4" />
                </button>
            </Alert>
        </div>
    );
}

function useObjectUrl(file: File | null) {
    const url = useMemo(() => {
        if (!file) {
            return null;
        }

        return URL.createObjectURL(file);
    }, [file]);

    useEffect(() => {
        return () => {
            if (url) {
                URL.revokeObjectURL(url);
            }
        };
    }, [url]);

    return url;
}

function formatDateTime(value: string | null) {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('id-ID');
}

function getInitials(value: string | null) {
    if (!value) {
        return '';
    }

    return value
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((chunk) => chunk[0]?.toUpperCase() ?? '')
        .join('');
}

function toggleSelection(values: string[], value: string) {
    return values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
}

function getCompanyHeaderStyle(name: string, imageUrl: string | null) {
    if (imageUrl) {
        return {
            backgroundImage: `url(${imageUrl})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
        };
    }

    const seed = Array.from(name).reduce(
        (total, char) => total + char.charCodeAt(0),
        0,
    );
    const hueA = seed % 360;

    return {
        backgroundColor: `hsl(${hueA} 42% 38%)`,
        backgroundImage: 'none',
        backgroundPosition: 'center',
        backgroundSize: 'cover',
    };
}

function getMonitoringMeta(type: string | null) {
    switch (type) {
        case 'listrik_3_phase':
            return {
                label: 'Listrik 3 Phase',
                icon: Zap,
                className:
                    'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-200',
            };
        case 'listrik_1_phase':
            return {
                label: 'Listrik 1 Phase',
                icon: Gauge,
                className:
                    'bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-200',
            };
        case 'water':
            return {
                label: 'Water',
                icon: Droplets,
                className:
                    'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-200',
            };
        case 'air':
            return {
                label: 'Air',
                icon: Wind,
                className:
                    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200',
            };
        default:
            return {
                label: 'Belum dipilih',
                icon: Network,
                className:
                    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
            };
    }
}

function buildMonitoringHref(
    dashboardUrl: string,
    lokasiSlug: string | null,
    topic: string | null,
) {
    if (!lokasiSlug || lokasiSlug.trim() === '') {
        return null;
    }

    if (!topic || topic.trim() === '' || topic.trim() === '-') {
        return null;
    }

    return `${dashboardUrl}/${encodeURIComponent(lokasiSlug)}`;
}

function buildHistoryHref(lokasiSlug: string | null) {
    if (!lokasiSlug || lokasiSlug.trim() === '') {
        return null;
    }

    return `/history/${encodeURIComponent(lokasiSlug)}`;
}
