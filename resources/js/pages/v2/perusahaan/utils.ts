import { useEffect, useMemo } from 'react';

import { type PerusahaanFormData } from './types';

export const emptyForm: PerusahaanFormData = {
    nama_perusahaan: '',
    deskripsi_perusahaan: '',
    foto_perusahaan: null,
};

export function useObjectUrl(file: File | null) {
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

export function truncate(value: string | null, maxLength = 120) {
    if (!value) {
        return '-';
    }

    if (value.length <= maxLength) {
        return value;
    }

    return `${value.slice(0, maxLength).trimEnd()}...`;
}

export function formatDateTime(value: string | null) {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('id-ID');
}

export function formatCoverageLabel(value: number, total: number) {
    if (total <= 0) {
        return '0%';
    }

    return `${Math.round((value / total) * 100)}%`;
}
