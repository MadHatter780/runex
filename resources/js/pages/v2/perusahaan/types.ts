export type ManagedPerusahaan = {
    id: number;
    nama_perusahaan: string;
    foto_perusahaan: string | null;
    foto_url: string | null;
    deskripsi_perusahaan: string | null;
    users_count: number;
    lokasi_count: number;
    related_users: {
        id: number;
        name: string;
        email: string;
        role: string | null;
        photo_url: string | null;
    }[];
    created_at: string | null;
};

export type PageProps = {
    perusahaan: ManagedPerusahaan[];
    filters: { search: string };
    stats: {
        total_perusahaan: number;
        dengan_deskripsi: number;
        total_lokasi: number;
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

export type PerusahaanFormData = {
    nama_perusahaan: string;
    deskripsi_perusahaan: string;
    foto_perusahaan: File | null;
};

export type EditPerusahaanFormData = PerusahaanFormData & {
    remove_foto_perusahaan: boolean;
};
