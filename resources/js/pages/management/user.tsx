import {
    CrownOutlined,
    EditOutlined,
    PlusOutlined,
    SafetyCertificateOutlined,
    TeamOutlined,
    UserOutlined,
} from '@ant-design/icons';
import { Head, useForm } from '@inertiajs/react';
import { Avatar, Select } from 'antd';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';

import DashboardLayout from '@/body/body';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type UserRole = 'superadmin' | 'admin' | 'admin-pt' | 'operator';

type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    photo_path: string | null;
    photo_url: string | null;
    created_at: string | null;
};

type UserManagementPageProps = {
    users: ManagedUser[];
};

const ROLE_OPTIONS: Array<{
    value: UserRole;
    label: string;
    icon: typeof UserOutlined;
    iconClassName: string;
}> = [
    {
        value: 'superadmin',
        label: 'Superadmin',
        icon: CrownOutlined,
        iconClassName: 'text-amber-500',
    },
    {
        value: 'admin',
        label: 'Admin',
        icon: SafetyCertificateOutlined,
        iconClassName: 'text-sky-500',
    },
    {
        value: 'admin-pt',
        label: 'Admin PT',
        icon: UserOutlined,
        iconClassName: 'text-emerald-500',
    },
    {
        value: 'operator',
        label: 'Operator',
        icon: UserOutlined,
        iconClassName: 'text-slate-500',
    },
];

const normalizeRole = (role: string | null | undefined): UserRole => {
    if (
        role === 'superadmin' ||
        role === 'admin' ||
        role === 'admin-pt' ||
        role === 'operator'
    ) {
        return role;
    }

    return 'operator';
};

export default function ManagementUserPage({ users }: UserManagementPageProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingUserId, setEditingUserId] = useState<number | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [zoomedPhoto, setZoomedPhoto] = useState<{
        src: string;
        alt: string;
    } | null>(null);
    const [createPhotoPreview, setCreatePhotoPreview] = useState<string | null>(
        null,
    );
    const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(
        null,
    );

    const createPhotoInputRef = useRef<HTMLInputElement | null>(null);
    const editPhotoInputRef = useRef<HTMLInputElement | null>(null);
    const createPhotoObjectUrlRef = useRef<string | null>(null);
    const editPhotoObjectUrlRef = useRef<string | null>(null);

    const createForm = useForm({
        name: '',
        email: '',
        role: 'operator' as UserRole,
        password: '',
        password_confirmation: '',
        photo: null as File | null,
    });

    const editForm = useForm({
        name: '',
        email: '',
        role: 'operator' as UserRole,
        password: '',
        password_confirmation: '',
        photo: null as File | null,
        remove_photo: false,
    });

    const editingUser = useMemo(
        () => users.find((user) => user.id === editingUserId) ?? null,
        [users, editingUserId],
    );

    const setCreatePreviewFromFile = (file: File | null) => {
        if (createPhotoObjectUrlRef.current) {
            URL.revokeObjectURL(createPhotoObjectUrlRef.current);
            createPhotoObjectUrlRef.current = null;
        }

        if (!file) {
            setCreatePhotoPreview(null);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        createPhotoObjectUrlRef.current = objectUrl;
        setCreatePhotoPreview(objectUrl);
    };

    const setEditPreviewFromFile = (file: File | null) => {
        if (editPhotoObjectUrlRef.current) {
            URL.revokeObjectURL(editPhotoObjectUrlRef.current);
            editPhotoObjectUrlRef.current = null;
        }

        if (!file) {
            setEditPhotoPreview(null);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        editPhotoObjectUrlRef.current = objectUrl;
        setEditPhotoPreview(objectUrl);
    };

    const openCreateModal = () => {
        setNotice(null);
        createForm.clearErrors();
        createForm.reset();
        setCreatePreviewFromFile(null);
        if (createPhotoInputRef.current) {
            createPhotoInputRef.current.value = '';
        }
        setIsCreateModalOpen(true);
    };

    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        createForm.clearErrors();
    };

    const startEdit = (user: ManagedUser) => {
        setNotice(null);
        setEditingUserId(user.id);
        setEditPreviewFromFile(null);
        editForm.clearErrors();
        editForm.setData((data) => ({
            ...data,
            name: user.name,
            email: user.email,
            role: normalizeRole(user.role),
            password: '',
            password_confirmation: '',
            photo: null,
            remove_photo: false,
        }));

        if (editPhotoInputRef.current) {
            editPhotoInputRef.current.value = '';
        }
    };

    const cancelEdit = () => {
        setEditingUserId(null);
        setEditPreviewFromFile(null);
        editForm.reset();
        editForm.clearErrors();
        if (editPhotoInputRef.current) {
            editPhotoInputRef.current.value = '';
        }
    };

    const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setNotice(null);

        createForm.post('/management/user', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setNotice('User baru berhasil ditambahkan.');
                closeCreateModal();
            },
        });
    };

    const handleEditSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingUserId) return;

        setNotice(null);
        editForm.put(`/management/user/${editingUserId}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setNotice('Data user berhasil diperbarui.');
                cancelEdit();
            },
        });
    };

    const openPhotoZoom = (src: string, alt: string) => {
        setZoomedPhoto({ src, alt });
    };

    const closePhotoZoom = () => {
        setZoomedPhoto(null);
    };

    const currentEditPreview = editForm.data.remove_photo
        ? null
        : (editPhotoPreview ?? editingUser?.photo_url ?? null);

    useEffect(() => {
        return () => {
            if (createPhotoObjectUrlRef.current) {
                URL.revokeObjectURL(createPhotoObjectUrlRef.current);
            }
            if (editPhotoObjectUrlRef.current) {
                URL.revokeObjectURL(editPhotoObjectUrlRef.current);
            }
        };
    }, []);

    return (
        <DashboardLayout title="Management User">
            <Head title="Management User" />

            <div className="space-y-5">
                <div className="rounded-2xl border border-black/10 bg-white/80 p-5 shadow-sm backdrop-blur-md">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                        <TeamOutlined />
                        Management User
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Kelola akun user, role, dan akses sistem.
                    </p>
                </div>

                {notice && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {notice}
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-black/10 bg-white/80 p-4 shadow-sm">
                        <p className="text-xs text-slate-500">Total User</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-900">
                            {users.length}
                        </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-white/80 p-4 shadow-sm">
                        <p className="text-xs text-slate-500">User Aktif</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-900">
                            {users.length}
                        </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-white/80 p-4 shadow-sm">
                        <p className="text-xs text-slate-500">Dengan Foto</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-900">
                            {
                                users.filter((user) => Boolean(user.photo_path))
                                    .length
                            }
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-black/10 bg-white/80 p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-900">
                            Daftar User
                        </h3>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-2 rounded-md bg-[#0b2a3d] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#0f3750]"
                        >
                            <PlusOutlined />
                            Tambah User
                        </button>
                    </div>

                    {users.length === 0 ? (
                        <div className="mt-4 rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">
                            <div className="mb-2 text-lg text-slate-400">
                                <UserOutlined />
                            </div>
                            Belum ada data user.
                        </div>
                    ) : (
                        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                            <table className="min-w-full text-sm">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                            Foto
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                            Nama
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                            Email
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                            Role
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">
                                            Dibuat
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-slate-600">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    P{' '}
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td className="px-4 py-3">
                                                {user.photo_url ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openPhotoZoom(
                                                                user.photo_url as string,
                                                                `Foto ${user.name}`,
                                                            )
                                                        }
                                                        className="cursor-zoom-in"
                                                        title="Lihat foto"
                                                    >
                                                        <Avatar
                                                            size={40}
                                                            src={user.photo_url}
                                                            icon={
                                                                <UserOutlined />
                                                            }
                                                            className="bg-slate-200 text-slate-500"
                                                        />
                                                    </button>
                                                ) : (
                                                    <Avatar
                                                        size={40}
                                                        icon={<UserOutlined />}
                                                        className="bg-slate-200 text-slate-500"
                                                    />
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-slate-800">
                                                {user.name}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {user.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                {(() => {
                                                    const role =
                                                        ROLE_OPTIONS.find(
                                                            (option) =>
                                                                option.value ===
                                                                normalizeRole(
                                                                    user.role,
                                                                ),
                                                        ) ?? ROLE_OPTIONS[2];
                                                    const RoleIcon = role.icon;

                                                    return (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                                                            <RoleIcon
                                                                className={
                                                                    role.iconClassName
                                                                }
                                                            />
                                                            {role.label}
                                                        </span>
                                                    );
                                                })()}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {user.created_at
                                                    ? new Date(
                                                          user.created_at,
                                                      ).toLocaleString('id-ID')
                                                    : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEdit(user)
                                                    }
                                                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                                >
                                                    <EditOutlined />
                                                    Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                open={isCreateModalOpen}
                onOpenChange={(open) => {
                    if (!open) closeCreateModal();
                }}
            >
                <DialogContent className="max-w-[calc(100%-1rem)] gap-0 overflow-hidden border-0 p-0 shadow-2xl sm:max-w-[520px] [&>button]:top-3 [&>button]:right-3 [&>button]:text-white [&>button]:opacity-90 hover:[&>button]:opacity-100">
                    <DialogTitle className="sr-only">Tambah User</DialogTitle>
                    <DialogDescription className="sr-only">
                        Form tambah user baru.
                    </DialogDescription>

                    <form
                        onSubmit={handleCreateSubmit}
                        className="overflow-hidden"
                        encType="multipart/form-data"
                    >
                        <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#0b2a3d] via-[#12476a] to-[#0f3750] px-6 py-5 text-white">
                            <div className="pointer-events-none absolute -right-8 -bottom-10 h-28 w-28 rounded-full border border-white/20 bg-white/10" />
                            <div className="pointer-events-none absolute -top-10 right-20 h-24 w-24 rounded-full border border-white/15 bg-white/5" />
                            <div className="relative flex items-start gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-base">
                                    <PlusOutlined />
                                </div>
                                <div>
                                    <h4 className="text-base font-semibold">
                                        Tambah User Baru
                                    </h4>
                                    <p className="mt-0.5 text-xs text-white/85">
                                        Isi data akun, lalu simpan untuk
                                        menambah user ke sistem.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-5 bg-slate-50/70 px-6 py-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="create-name">Nama</Label>
                                    <Input
                                        id="create-name"
                                        value={createForm.data.name}
                                        onChange={(event) =>
                                            createForm.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Nama user"
                                        className="border-slate-300 bg-white"
                                    />
                                    <InputError
                                        message={createForm.errors.name}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="create-email">Email</Label>
                                    <Input
                                        id="create-email"
                                        type="email"
                                        value={createForm.data.email}
                                        onChange={(event) =>
                                            createForm.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="email@example.com"
                                        className="border-slate-300 bg-white"
                                    />
                                    <InputError
                                        message={createForm.errors.email}
                                    />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label>Role</Label>
                                    <Select
                                        size="large"
                                        className="w-full [&_.ant-select-selection-item]:!leading-10 [&_.ant-select-selector]:!h-10 [&_.ant-select-selector]:!rounded-md [&_.ant-select-selector]:!border-slate-300"
                                        value={createForm.data.role}
                                        options={ROLE_OPTIONS.map((role) => {
                                            const RoleIcon = role.icon;
                                            return {
                                                value: role.value,
                                                label: (
                                                    <span className="inline-flex items-center gap-2">
                                                        <RoleIcon
                                                            className={
                                                                role.iconClassName
                                                            }
                                                        />
                                                        {role.label}
                                                    </span>
                                                ),
                                            };
                                        })}
                                        onChange={(value) =>
                                            createForm.setData(
                                                'role',
                                                value as UserRole,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={createForm.errors.role}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="create-password">
                                        Password
                                    </Label>
                                    <Input
                                        id="create-password"
                                        type="password"
                                        value={createForm.data.password}
                                        onChange={(event) =>
                                            createForm.setData(
                                                'password',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Minimal 8 karakter"
                                        className="border-slate-300 bg-white"
                                    />
                                    <InputError
                                        message={createForm.errors.password}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="create-password-confirmation">
                                        Konfirmasi Password
                                    </Label>
                                    <Input
                                        id="create-password-confirmation"
                                        type="password"
                                        value={
                                            createForm.data
                                                .password_confirmation
                                        }
                                        onChange={(event) =>
                                            createForm.setData(
                                                'password_confirmation',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Ulangi password"
                                        className="border-slate-300 bg-white"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="create-photo">
                                    Foto User (opsional)
                                </Label>
                                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3">
                                    <div className="mb-3 flex items-center gap-3">
                                        {createPhotoPreview ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openPhotoZoom(
                                                        createPhotoPreview,
                                                        'Preview foto user baru',
                                                    )
                                                }
                                                className="cursor-zoom-in"
                                                title="Perbesar foto"
                                            >
                                                <Avatar
                                                    size={58}
                                                    src={createPhotoPreview}
                                                    icon={<UserOutlined />}
                                                    className="bg-slate-200 text-slate-500"
                                                />
                                            </button>
                                        ) : (
                                            <Avatar
                                                size={58}
                                                icon={<UserOutlined />}
                                                className="bg-slate-200 text-slate-500"
                                            />
                                        )}
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">
                                                Preview foto profil
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                JPG, PNG, WEBP hingga 2MB
                                            </p>
                                        </div>
                                    </div>
                                    <input
                                        id="create-photo"
                                        ref={createPhotoInputRef}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(event) => {
                                            const file =
                                                event.target.files?.[0] ?? null;
                                            createForm.setData('photo', file);
                                            setCreatePreviewFromFile(file);
                                        }}
                                        className="flex h-10 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:mr-3 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <InputError
                                        message={createForm.errors.photo}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="min-w-28"
                                    onClick={closeCreateModal}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="min-w-32 bg-[#0b2a3d] text-white hover:bg-[#0f3750]"
                                >
                                    {createForm.processing
                                        ? 'Menyimpan...'
                                        : 'Simpan User'}
                                </Button>
                            </div>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={Boolean(editingUser)}
                onOpenChange={(open) => {
                    if (!open) cancelEdit();
                }}
            >
                <DialogContent className="max-w-[calc(100%-1rem)] sm:max-w-[560px]">
                    <DialogTitle>Edit User</DialogTitle>
                    <DialogDescription>
                        Ubah data user yang dipilih.
                    </DialogDescription>

                    {editingUser && (
                        <form
                            onSubmit={handleEditSubmit}
                            className="space-y-4"
                            encType="multipart/form-data"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Nama</Label>
                                <Input
                                    id="edit-name"
                                    value={editForm.data.name}
                                    onChange={(event) =>
                                        editForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={editForm.errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-email">Email</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={editForm.data.email}
                                    onChange={(event) =>
                                        editForm.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={editForm.errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Select
                                    size="large"
                                    className="w-full [&_.ant-select-selection-item]:!leading-10 [&_.ant-select-selector]:!h-10 [&_.ant-select-selector]:!rounded-md [&_.ant-select-selector]:!border-slate-300"
                                    value={editForm.data.role}
                                    options={ROLE_OPTIONS.map((role) => {
                                        const RoleIcon = role.icon;
                                        return {
                                            value: role.value,
                                            label: (
                                                <span className="inline-flex items-center gap-2">
                                                    <RoleIcon
                                                        className={
                                                            role.iconClassName
                                                        }
                                                    />
                                                    {role.label}
                                                </span>
                                            ),
                                        };
                                    })}
                                    onChange={(value) =>
                                        editForm.setData(
                                            'role',
                                            value as UserRole,
                                        )
                                    }
                                />
                                <InputError message={editForm.errors.role} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-password">
                                    Password Baru (opsional)
                                </Label>
                                <Input
                                    id="edit-password"
                                    type="password"
                                    value={editForm.data.password}
                                    onChange={(event) =>
                                        editForm.setData(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Kosongkan jika tidak diubah"
                                />
                                <InputError
                                    message={editForm.errors.password}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-password-confirmation">
                                    Konfirmasi Password Baru
                                </Label>
                                <Input
                                    id="edit-password-confirmation"
                                    type="password"
                                    value={editForm.data.password_confirmation}
                                    onChange={(event) =>
                                        editForm.setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-photo">
                                    Ganti Foto (opsional)
                                </Label>
                                <div className="mb-1 flex items-center gap-3">
                                    {currentEditPreview ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openPhotoZoom(
                                                    currentEditPreview,
                                                    `Foto ${editingUser?.name ?? 'user'}`,
                                                )
                                            }
                                            className="cursor-zoom-in"
                                            title="Perbesar foto"
                                        >
                                            <Avatar
                                                size={56}
                                                src={currentEditPreview}
                                                icon={<UserOutlined />}
                                                className="bg-slate-200 text-slate-500"
                                            />
                                        </button>
                                    ) : (
                                        <Avatar
                                            size={56}
                                            icon={<UserOutlined />}
                                            className="bg-slate-200 text-slate-500"
                                        />
                                    )}
                                    <span className="text-xs text-slate-600">
                                        Preview foto lingkaran
                                    </span>
                                </div>
                                <input
                                    id="edit-photo"
                                    ref={editPhotoInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(event) => {
                                        const file =
                                            event.target.files?.[0] ?? null;
                                        editForm.setData('photo', file);
                                        setEditPreviewFromFile(file);
                                        if (file) {
                                            editForm.setData(
                                                'remove_photo',
                                                false,
                                            );
                                        }
                                    }}
                                    className="flex h-10 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:mr-3 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                                />
                                <InputError message={editForm.errors.photo} />
                            </div>

                            <label className="flex items-center gap-2 text-sm text-slate-600">
                                <input
                                    type="checkbox"
                                    checked={editForm.data.remove_photo}
                                    onChange={(event) => {
                                        editForm.setData(
                                            'remove_photo',
                                            event.target.checked,
                                        );
                                        if (event.target.checked) {
                                            setEditPreviewFromFile(null);
                                        }
                                    }}
                                />
                                Hapus foto saat ini
                            </label>

                            <div className="flex gap-2 pt-1">
                                <Button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="flex-1 bg-[#0b2a3d] text-white hover:bg-[#0f3750]"
                                >
                                    {editForm.processing
                                        ? 'Menyimpan...'
                                        : 'Update User'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1"
                                    onClick={cancelEdit}
                                >
                                    Batal
                                </Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {zoomedPhoto && (
                <div
                    className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={closePhotoZoom}
                >
                    <div
                        className="relative w-full max-w-3xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={closePhotoZoom}
                            className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-xl leading-none text-white transition hover:bg-black/65"
                            aria-label="Tutup preview foto"
                        >
                            x
                        </button>
                        <img
                            src={zoomedPhoto.src}
                            alt={zoomedPhoto.alt}
                            className="max-h-[85vh] w-full rounded-2xl border border-white/20 bg-black/45 object-contain shadow-2xl"
                        />
                        <p className="mt-2 text-center text-xs text-white/85">
                            {zoomedPhoto.alt}
                        </p>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
