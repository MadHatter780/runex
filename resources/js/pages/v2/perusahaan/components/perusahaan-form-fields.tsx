import { Building2 } from 'lucide-react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { type EditPerusahaanFormData, type PerusahaanFormData } from '../types';

type PerusahaanFormFieldsProps = {
    data: PerusahaanFormData | EditPerusahaanFormData;
    errors: Record<string, string | undefined>;
    processing: boolean;
    onTextChange: (
        key: 'nama_perusahaan' | 'deskripsi_perusahaan',
        value: string,
    ) => void;
    onPhotoChange: (file: File | null) => void;
    onRemovePhotoChange?: (checked: boolean) => void;
    existingPhotoUrl?: string | null;
    photoPreviewUrl?: string | null;
};

export function PerusahaanFormFields({
    data,
    errors,
    processing,
    onTextChange,
    onPhotoChange,
    onRemovePhotoChange,
    existingPhotoUrl,
    photoPreviewUrl,
}: PerusahaanFormFieldsProps) {
    const showExistingPhotoOption = Boolean(existingPhotoUrl);
    const shouldRemovePhoto =
        'remove_foto_perusahaan' in data ? data.remove_foto_perusahaan : false;

    return (
        <div className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="nama_perusahaan">Nama Perusahaan</Label>
                <Input
                    id="nama_perusahaan"
                    value={data.nama_perusahaan}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('nama_perusahaan', event.target.value)
                    }
                    className="dark:border-slate-600 dark:bg-slate-950/70 dark:text-slate-100 dark:focus-visible:border-sky-400 dark:focus-visible:ring-sky-400/20"
                />
                <InputError message={errors.nama_perusahaan} />
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-950/40">
                <div className="flex items-start gap-4">
                    <div className="relative flex h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-sky-200">
                        {photoPreviewUrl ? (
                            <img
                                src={photoPreviewUrl}
                                alt="Preview foto perusahaan"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center">
                                <Building2 className="h-6 w-6" />
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                        <div>
                            <Label htmlFor="foto_perusahaan">
                                Foto Perusahaan
                            </Label>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                JPG, PNG, atau WEBP maksimal 2 MB.
                            </p>
                        </div>

                        <Input
                            id="foto_perusahaan"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            disabled={processing}
                            onChange={(event) =>
                                onPhotoChange(event.target.files?.[0] ?? null)
                            }
                            className="cursor-pointer dark:border-slate-600 dark:bg-slate-950/70 dark:text-slate-300 dark:file:bg-sky-500/15 dark:file:text-sky-200 dark:hover:file:bg-sky-500/25 dark:focus-visible:border-sky-400 dark:focus-visible:ring-sky-400/20"
                        />

                        {data.foto_perusahaan ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={processing}
                                onClick={() => onPhotoChange(null)}
                                className="dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Hapus File Pilihan
                            </Button>
                        ) : null}
                    </div>
                </div>

                {showExistingPhotoOption && onRemovePhotoChange ? (
                    <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
                        <Checkbox
                            checked={shouldRemovePhoto}
                            disabled={
                                processing || Boolean(data.foto_perusahaan)
                            }
                            onCheckedChange={(checked) =>
                                onRemovePhotoChange(checked === true)
                            }
                            className="mt-0.5 dark:border-slate-500 dark:data-[state=checked]:border-sky-500 dark:data-[state=checked]:bg-sky-500 dark:data-[state=checked]:text-slate-950"
                        />
                        <span>Hapus foto lama saat simpan perubahan.</span>
                    </label>
                ) : null}

                <InputError message={errors.foto_perusahaan} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="deskripsi_perusahaan">Deskripsi</Label>
                <textarea
                    id="deskripsi_perusahaan"
                    rows={5}
                    value={data.deskripsi_perusahaan}
                    disabled={processing}
                    onChange={(event) =>
                        onTextChange('deskripsi_perusahaan', event.target.value)
                    }
                    className="min-h-28 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-[3px] focus:ring-sky-100 dark:border-slate-600 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
                    placeholder="Tulis deskripsi singkat perusahaan..."
                />
                <InputError message={errors.deskripsi_perusahaan} />
            </div>
        </div>
    );
}
