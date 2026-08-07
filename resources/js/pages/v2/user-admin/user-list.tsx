import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Building2,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    CircleCheckBig,
    Edit3,
    ImagePlus,
    Mail,
    Plus,
    Search,
    Shield,
    Trash2,
    UserCog,
    Users,
    X,
} from 'lucide-react';
import {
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
import MainLayouts from '@/pages/v2/layouts/main-layouts';
import { type FlashMessage, type SharedData } from '@/types';

type UserRole = 'superadmin' | 'admin' | 'admin-pt' | 'operator';

type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    perusahaan_ids: number[];
    perusahaan_names: string[];
    photo_path: string | null;
    photo_url: string | null;
    created_at: string | null;
};

type PerusahaanOption = {
    id: number;
    nama_perusahaan: string;
};

type UserListPageProps = {
    users: ManagedUser[];
    filters: {
        search: string;
    };
    perusahaanOptions: PerusahaanOption[];
    stats: {
        total_users: number;
        total_admins: number;
        with_photos: number;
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

type UserFormData = {
    name: string;
    email: string;
    role: UserRole;
    password: string;
    password_confirmation: string;
    photo: File | null;
};

type EditUserFormData = UserFormData & {
    remove_photo: boolean;
};

type AssignPerusahaanFormData = {
    perusahaan_ids: string[];
};

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
    { value: 'superadmin', label: 'Superadmin' },
    { value: 'admin', label: 'Admin' },
    { value: 'admin-pt', label: 'Admin PT' },
    { value: 'operator', label: 'Operator' },
];

const emptyUserForm: UserFormData = {
    name: '',
    email: '',
    role: 'operator' as UserRole,
    password: '',
    password_confirmation: '',
    photo: null,
};

const emptyAssignPerusahaanForm: AssignPerusahaanFormData = {
    perusahaan_ids: [],
};

export default function UserListPage({
    users,
    filters,
    perusahaanOptions,
    stats,
    pagination,
}: UserListPageProps) {
    const { auth, flash } = usePage<SharedData>().props;
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
    const [assigningUser, setAssigningUser] = useState<ManagedUser | null>(
        null,
    );
    const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null);
    const [dismissedFlashMessage, setDismissedFlashMessage] = useState<
        string | null
    >(null);
    const [searchInput, setSearchInput] = useState(() => filters.search);

    const createForm = useForm<UserFormData>(emptyUserForm);
    const editForm = useForm<EditUserFormData>({
        ...emptyUserForm,
        remove_photo: false,
    });
    const assignForm = useForm<AssignPerusahaanFormData>(
        emptyAssignPerusahaanForm,
    );
    const createPreviewUrl = useObjectUrl(createForm.data.photo);
    const editPreviewUrl = useObjectUrl(editForm.data.photo);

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

    const closeCreateModal = () => {
        createForm.reset();
        createForm.clearErrors();
        setIsCreateOpen(false);
    };

    const closeEditModal = () => {
        editForm.reset();
        editForm.clearErrors();
        setEditingUser(null);
    };

    const closeAssignModal = () => {
        assignForm.reset();
        assignForm.clearErrors();
        setAssigningUser(null);
    };

    const openEditModal = (user: ManagedUser) => {
        editForm.clearErrors();
        editForm.setData({
            name: user.name,
            email: user.email,
            role: user.role,
            password: '',
            password_confirmation: '',
            photo: null,
            remove_photo: false,
        });
        setEditingUser(user);
    };

    const openAssignModal = (user: ManagedUser) => {
        assignForm.clearErrors();
        assignForm.setData({
            perusahaan_ids: user.perusahaan_ids.map((id) => String(id)),
        });
        setAssigningUser(user);
    };

    const handleCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        createForm.post('/management/user', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                closeCreateModal();
            },
        });
    };

    const handleEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingUser) return;

        editForm.transform((data) => ({
            ...data,
            _method: 'put',
        }));

        editForm.post(`/management/user/${editingUser.id}`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                closeEditModal();
            },
            onFinish: () => {
                editForm.transform((data) => data);
            },
        });
    };

    const handleAssignPerusahaan = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!assigningUser) return;

        assignForm.put(`/management/user/${assigningUser.id}/perusahaan`, {
            preserveScroll: true,
            onSuccess: closeAssignModal,
        });
    };

    const handleDelete = () => {
        if (!deletingUser) return;

        router.delete(`/management/user/${deletingUser.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeletingUser(null);
            },
        });
    };

    const submitSearch = (page = 1) => {
        const trimmedSearch = searchInput.trim();

        router.get(
            '/management/user',
            {
                search: trimmedSearch || undefined,
                page,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const roleBadgeClass = (role: UserRole) => {
        switch (role) {
            case 'superadmin':
                return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200';
            case 'admin':
                return 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200';
            case 'admin-pt':
                return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200';
            default:
                return 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
        }
    };

    return (
        <MainLayouts title="User Management" optional="relative z-0">
            {({ themeMode }) => {
                const isDarkMode = themeMode === 'dark';

                return (
                    <>
                        <Head title="User Management" />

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
                                className={`overflow-hidden rounded-3xl border p-6 transition-all ${
                                    isDarkMode
                                        ? 'border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 text-slate-100'
                                        : 'border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 text-white'
                                }`}
                            >
                                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                                    <div className="max-w-2xl">
                                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide">
                                            <UserCog size={14} />
                                            User Administration
                                        </div>
                                        <h1 className="mt-4 text-3xl font-semibold">
                                            Kelola akun user dan hak akses
                                        </h1>
                                        <p className="mt-2 text-sm text-slate-300">
                                            Tambah, edit, dan hapus user dari
                                            satu halaman kerja yang ringkas.
                                            Semua perubahan langsung memakai
                                            endpoint backend yang sudah aktif.
                                        </p>
                                    </div>

                                    <Button
                                        type="button"
                                        onClick={() => setIsCreateOpen(true)}
                                        className="h-11 rounded-xl bg-cyan-400 px-5 text-slate-950 hover:bg-cyan-300"
                                    >
                                        <Plus />
                                        Tambah User
                                    </Button>
                                </div>
                            </section>

                            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <StatCard
                                    title="Total User"
                                    value={String(stats.total_users)}
                                    subtitle="Seluruh akun terdaftar"
                                    icon={<Users size={18} />}
                                />
                                <StatCard
                                    title="Admin & Superadmin"
                                    value={String(stats.total_admins)}
                                    subtitle="Akun dengan akses elevated"
                                    icon={<Shield size={18} />}
                                />
                                <StatCard
                                    title="Dengan Foto"
                                    value={String(stats.with_photos)}
                                    subtitle="User yang sudah upload avatar"
                                    icon={<Mail size={18} />}
                                />
                            </section>

                            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                    <div>
                                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                            Daftar User
                                        </h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Menampilkan {pagination.from ?? 0}-
                                            {pagination.to ?? 0} dari{' '}
                                            {pagination.total} user.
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
                                                placeholder="Cari nama, email, role, atau perusahaan..."
                                                className="pl-9 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                            />
                                            {searchInput ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchInput('');
                                                        router.get(
                                                            '/management/user',
                                                            {},
                                                            {
                                                                preserveState: true,
                                                                preserveScroll: true,
                                                                replace: true,
                                                            },
                                                        );
                                                    }}
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            ) : null}
                                        </div>
                                        <Button
                                            type="submit"
                                            className="rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                                        >
                                            <Search />
                                            Search
                                        </Button>
                                    </form>
                                </div>

                                {users.length === 0 ? (
                                    <div className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                                        Belum ada data user.
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm">
                                            <thead className="bg-slate-50 dark:bg-slate-950">
                                                <tr className="text-left text-slate-500 dark:text-slate-400">
                                                    <th className="px-5 py-3 font-medium">
                                                        User
                                                    </th>
                                                    <th className="px-5 py-3 font-medium">
                                                        Email
                                                    </th>
                                                    <th className="px-5 py-3 font-medium">
                                                        Role
                                                    </th>
                                                    <th className="px-5 py-3 font-medium">
                                                        Perusahaan
                                                    </th>
                                                    <th className="px-5 py-3 font-medium">
                                                        Dibuat
                                                    </th>
                                                    <th className="px-5 py-3 text-right font-medium">
                                                        Aksi
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                                {users.map((user) => (
                                                    <tr
                                                        key={user.id}
                                                        className="bg-white dark:bg-slate-900"
                                                    >
                                                        <td className="px-5 py-4">
                                                            <div className="flex items-center gap-3">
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
                                                                    <AvatarFallback
                                                                        className={
                                                                            isDarkMode
                                                                                ? 'bg-slate-800 text-slate-100'
                                                                                : 'bg-slate-900 text-white'
                                                                        }
                                                                    >
                                                                        {user.name
                                                                            .split(
                                                                                ' ',
                                                                            )
                                                                            .filter(
                                                                                Boolean,
                                                                            )
                                                                            .slice(
                                                                                0,
                                                                                2,
                                                                            )
                                                                            .map(
                                                                                (
                                                                                    part,
                                                                                ) =>
                                                                                    part[0]?.toUpperCase() ??
                                                                                    '',
                                                                            )
                                                                            .join(
                                                                                '',
                                                                            )}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div>
                                                                    <p className="font-medium text-slate-900 dark:text-slate-100">
                                                                        {
                                                                            user.name
                                                                        }
                                                                    </p>
                                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                                        ID: #
                                                                        {
                                                                            user.id
                                                                        }
                                                                        {auth
                                                                            .user
                                                                            .id ===
                                                                        user.id
                                                                            ? ' | Anda'
                                                                            : ''}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                                                            {user.email}
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <span
                                                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${roleBadgeClass(user.role)}`}
                                                            >
                                                                {
                                                                    ROLE_OPTIONS.find(
                                                                        (
                                                                            option,
                                                                        ) =>
                                                                            option.value ===
                                                                            user.role,
                                                                    )?.label
                                                                }
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                                                            {user
                                                                .perusahaan_names
                                                                .length ? (
                                                                <div className="flex flex-wrap gap-2">
                                                                    {user.perusahaan_names.map(
                                                                        (
                                                                            perusahaanName,
                                                                        ) => (
                                                                            <span
                                                                                key={`${user.id}-${perusahaanName}`}
                                                                                className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                                                            >
                                                                                {
                                                                                    perusahaanName
                                                                                }
                                                                            </span>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                                                    Belum
                                                                    terhubung
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                                                            {user.created_at
                                                                ? new Date(
                                                                      user.created_at,
                                                                  ).toLocaleString(
                                                                      'id-ID',
                                                                  )
                                                                : '-'}
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="flex justify-end gap-2">
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openAssignModal(
                                                                            user,
                                                                        )
                                                                    }
                                                                    className="rounded-lg border-cyan-200 bg-cyan-50 text-cyan-700 hover:bg-cyan-100 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200 dark:hover:bg-cyan-500/20"
                                                                >
                                                                    <Building2 className="h-4 w-4" />
                                                                    Assign
                                                                    Perusahaan
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openEditModal(
                                                                            user,
                                                                        )
                                                                    }
                                                                    className="rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
                                                                >
                                                                    <Edit3 />
                                                                    Edit
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="destructive"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        setDeletingUser(
                                                                            user,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        auth
                                                                            .user
                                                                            .id ===
                                                                        user.id
                                                                    }
                                                                    className="rounded-lg bg-rose-600 text-white hover:bg-rose-500 disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                                                                >
                                                                    <Trash2 />
                                                                    Hapus
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {pagination.last_page > 1 ? (
                                    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Halaman {pagination.current_page}{' '}
                                            dari {pagination.last_page}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-2">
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
                                                className="rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
                                            >
                                                <ChevronLeft />
                                                Prev
                                            </Button>
                                            {visiblePages.map((pageNumber) => (
                                                <Button
                                                    key={pageNumber}
                                                    type="button"
                                                    size="sm"
                                                    variant={
                                                        pageNumber ===
                                                        pagination.current_page
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    onClick={() =>
                                                        submitSearch(pageNumber)
                                                    }
                                                    className={
                                                        pageNumber ===
                                                        pagination.current_page
                                                            ? 'rounded-lg bg-sky-500 text-slate-950 hover:bg-sky-400'
                                                            : 'rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800'
                                                    }
                                                >
                                                    {pageNumber}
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
                                                className="rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
                                            >
                                                Next
                                                <ChevronRight />
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                            </section>
                        </div>

                        <Dialog
                            open={isCreateOpen}
                            onOpenChange={setIsCreateOpen}
                        >
                            <DialogContent className="sm:max-w-xl">
                                <DialogHeader>
                                    <DialogTitle>Tambah User</DialogTitle>
                                    <DialogDescription>
                                        Buat akun baru dengan nama, email, role,
                                        dan password awal.
                                    </DialogDescription>
                                </DialogHeader>

                                <form
                                    className="space-y-4"
                                    onSubmit={handleCreate}
                                >
                                    <UserFormFields
                                        data={createForm.data}
                                        errors={createForm.errors}
                                        processing={createForm.processing}
                                        onTextChange={(key, value) =>
                                            createForm.setData(key, value)
                                        }
                                        onPhotoChange={(file) =>
                                            createForm.setData('photo', file)
                                        }
                                        photoPreviewUrl={createPreviewUrl}
                                        requirePassword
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
                                            Simpan User
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(editingUser)}
                            onOpenChange={(open) => {
                                if (!open) closeEditModal();
                            }}
                        >
                            <DialogContent className="sm:max-w-xl">
                                <DialogHeader>
                                    <DialogTitle>Edit User</DialogTitle>
                                    <DialogDescription>
                                        Perbarui data akun user yang dipilih.
                                    </DialogDescription>
                                </DialogHeader>

                                <form
                                    className="space-y-4"
                                    onSubmit={handleEdit}
                                >
                                    <UserFormFields
                                        data={editForm.data}
                                        errors={editForm.errors}
                                        processing={editForm.processing}
                                        onTextChange={(key, value) =>
                                            editForm.setData(key, value)
                                        }
                                        onPhotoChange={(file) => {
                                            editForm.setData('photo', file);
                                            if (file) {
                                                editForm.setData(
                                                    'remove_photo',
                                                    false,
                                                );
                                            }
                                        }}
                                        onRemovePhotoChange={(checked) =>
                                            editForm.setData(
                                                'remove_photo',
                                                checked,
                                            )
                                        }
                                        existingPhotoUrl={
                                            editingUser?.photo_url ?? null
                                        }
                                        photoPreviewUrl={
                                            editPreviewUrl ??
                                            (!editForm.data.remove_photo
                                                ? (editingUser?.photo_url ??
                                                  null)
                                                : null)
                                        }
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
                                            Update User
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(assigningUser)}
                            onOpenChange={(open) => {
                                if (!open) closeAssignModal();
                            }}
                        >
                            <DialogContent className="sm:max-w-xl">
                                <DialogHeader>
                                    <DialogTitle>Assign Perusahaan</DialogTitle>
                                    <DialogDescription>
                                        Atur perusahaan yang terhubung ke{' '}
                                        {assigningUser?.name}.
                                    </DialogDescription>
                                </DialogHeader>

                                <form
                                    className="space-y-4"
                                    onSubmit={handleAssignPerusahaan}
                                >
                                    <AssignPerusahaanFields
                                        data={assignForm.data}
                                        errors={assignForm.errors}
                                        processing={assignForm.processing}
                                        perusahaanOptions={perusahaanOptions}
                                        onPerusahaanToggle={(perusahaanId) =>
                                            assignForm.setData(
                                                'perusahaan_ids',
                                                toggleSelection(
                                                    assignForm.data
                                                        .perusahaan_ids,
                                                    perusahaanId,
                                                ),
                                            )
                                        }
                                    />

                                    <DialogFooter>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={closeAssignModal}
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={assignForm.processing}
                                        >
                                            Simpan Assign
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={Boolean(deletingUser)}
                            onOpenChange={(open) => {
                                if (!open) setDeletingUser(null);
                            }}
                        >
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Hapus User</DialogTitle>
                                    <DialogDescription>
                                        Tindakan ini tidak bisa dibatalkan.
                                    </DialogDescription>
                                </DialogHeader>

                                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                                        <p>
                                            User{' '}
                                            <span className="font-semibold">
                                                {deletingUser?.name}
                                            </span>{' '}
                                            akan dihapus permanen dari sistem.
                                        </p>
                                    </div>
                                </div>

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setDeletingUser(null)}
                                    >
                                        Batal
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={handleDelete}
                                    >
                                        Hapus User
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

function StatCard({
    title,
    value,
    subtitle,
    icon,
}: {
    title: string;
    value: string;
    subtitle: string;
    icon: ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 inline-flex rounded-xl bg-sky-100 p-2 text-sky-700 dark:bg-sky-500/10 dark:text-sky-200">
                {icon}
            </div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {title}
            </p>
            <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">
                {value}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {subtitle}
            </p>
        </div>
    );
}

function UserFormFields({
    data,
    errors,
    processing,
    onTextChange,
    onPhotoChange,
    onRemovePhotoChange,
    existingPhotoUrl,
    photoPreviewUrl,
    requirePassword = false,
}: {
    data: UserFormData | EditUserFormData;
    errors: Record<string, string | undefined>;
    processing: boolean;
    onTextChange: (
        key: 'name' | 'email' | 'role' | 'password' | 'password_confirmation',
        value: string,
    ) => void;
    onPhotoChange: (file: File | null) => void;
    onRemovePhotoChange?: (checked: boolean) => void;
    existingPhotoUrl?: string | null;
    photoPreviewUrl?: string | null;
    requirePassword?: boolean;
}) {
    const showExistingPhotoOption = Boolean(existingPhotoUrl);
    const shouldRemovePhoto =
        'remove_photo' in data ? data.remove_photo : false;

    return (
        <div className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="name">Nama</Label>
                <Input
                    id="name"
                    value={data.name}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('name', event.target.value)
                    }
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    value={data.email}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('email', event.target.value)
                    }
                />
                <InputError message={errors.email} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <select
                    id="role"
                    value={data.role}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('role', event.target.value as UserRole)
                    }
                    className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs outline-none focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900"
                >
                    {ROLE_OPTIONS.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                    ))}
                </select>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Assign perusahaan diatur dari tombol Assign Perusahaan.
                </p>
                <InputError message={errors.role} />
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-start gap-4">
                    <Avatar className="h-20 w-20 rounded-2xl border border-slate-200 dark:border-slate-700">
                        {photoPreviewUrl ? (
                            <AvatarImage
                                src={photoPreviewUrl}
                                alt="Preview foto user"
                                className="object-cover"
                            />
                        ) : null}
                        <AvatarFallback className="rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                            <ImagePlus className="h-6 w-6" />
                        </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1 space-y-2">
                        <div>
                            <Label htmlFor="photo">Foto User</Label>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                JPG, PNG, atau WEBP maksimal 2 MB.
                            </p>
                        </div>

                        <Input
                            id="photo"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            disabled={processing}
                            onChange={(event) =>
                                onPhotoChange(event.target.files?.[0] ?? null)
                            }
                            className="cursor-pointer dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />

                        {data.photo ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={processing}
                                onClick={() => onPhotoChange(null)}
                                className="rounded-lg"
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
                            disabled={processing || Boolean(data.photo)}
                            onCheckedChange={(checked) =>
                                onRemovePhotoChange(checked === true)
                            }
                            className="mt-0.5"
                        />
                        <span>
                            Hapus foto lama saat simpan perubahan.
                            {data.photo ? (
                                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                                    Upload foto baru akan otomatis menggantikan
                                    foto lama.
                                </span>
                            ) : null}
                        </span>
                    </label>
                ) : null}

                {shouldRemovePhoto && !data.photo ? (
                    <p className="text-xs text-amber-600 dark:text-amber-300">
                        Foto lama akan dihapus setelah perubahan disimpan.
                    </p>
                ) : null}

                <InputError message={errors.photo} />
            </div>

            <div className="grid gap-2 md:grid-cols-2 md:gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="password">
                        Password
                        {!requirePassword ? ' Baru' : ''}
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        value={data.password}
                        disabled={processing}
                        onChange={(event) =>
                            onTextChange('password', event.target.value)
                        }
                    />
                    {!requirePassword ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Kosongkan jika tidak ingin ganti password.
                        </p>
                    ) : null}
                    <InputError message={errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">
                        Konfirmasi Password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        disabled={processing}
                        onChange={(event) =>
                            onTextChange(
                                'password_confirmation',
                                event.target.value,
                            )
                        }
                    />
                    <InputError message={errors.password_confirmation} />
                </div>
            </div>
        </div>
    );
}

function AssignPerusahaanFields({
    data,
    errors,
    processing,
    perusahaanOptions,
    onPerusahaanToggle,
}: {
    data: AssignPerusahaanFormData;
    errors: Record<string, string | undefined>;
    processing: boolean;
    perusahaanOptions: PerusahaanOption[];
    onPerusahaanToggle: (perusahaanId: string) => void;
}) {
    const [pendingPerusahaanId, setPendingPerusahaanId] = useState('');
    const selectedPerusahaan = perusahaanOptions.filter((perusahaan) =>
        data.perusahaan_ids.includes(String(perusahaan.id)),
    );
    const availablePerusahaan = perusahaanOptions.filter(
        (perusahaan) => !data.perusahaan_ids.includes(String(perusahaan.id)),
    );
    const activePendingPerusahaanId = availablePerusahaan.some(
        (perusahaan) => String(perusahaan.id) === pendingPerusahaanId,
    )
        ? pendingPerusahaanId
        : '';

    return (
        <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
                <Label>Perusahaan</Label>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                    Bisa tambah lebih dari satu
                </span>
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                        value={activePendingPerusahaanId}
                        disabled={
                            processing || availablePerusahaan.length === 0
                        }
                        onChange={(event) =>
                            setPendingPerusahaanId(event.target.value)
                        }
                        className="h-10 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs outline-none focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900"
                    >
                        <option value="">
                            Pilih perusahaan untuk ditambahkan
                        </option>
                        {availablePerusahaan.map((perusahaan) => (
                            <option
                                key={perusahaan.id}
                                value={String(perusahaan.id)}
                            >
                                {perusahaan.nama_perusahaan}
                            </option>
                        ))}
                    </select>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={
                            processing || activePendingPerusahaanId === ''
                        }
                        onClick={() => {
                            onPerusahaanToggle(activePendingPerusahaanId);
                            setPendingPerusahaanId('');
                        }}
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Perusahaan
                    </Button>
                </div>

                {selectedPerusahaan.length ? (
                    <div className="grid gap-2">
                        {selectedPerusahaan.map((perusahaan) => (
                            <div
                                key={perusahaan.id}
                                className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                    <Building2 className="h-4 w-4" />
                                </div>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium">
                                        {perusahaan.nama_perusahaan}
                                    </span>
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={processing}
                                    onClick={() =>
                                        onPerusahaanToggle(
                                            String(perusahaan.id),
                                        )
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
                        Belum ada perusahaan yang ditambahkan ke user ini.
                    </p>
                )}
            </div>

            <InputError message={errors.perusahaan_ids} />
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
                    <AlertDescription
                        className={`text-sm ${
                            isSuccess
                                ? isDarkMode
                                    ? 'text-emerald-100/90'
                                    : 'text-slate-600'
                                : isDarkMode
                                  ? 'text-rose-100/90'
                                  : 'text-slate-600'
                        }`}
                    >
                        {toast.message}
                    </AlertDescription>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-3 rounded-md p-1 text-slate-400 transition hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/5 dark:hover:text-slate-100"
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

function toggleSelection(values: string[], value: string) {
    return values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
}
