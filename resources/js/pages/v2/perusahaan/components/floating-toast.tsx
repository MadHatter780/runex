import { CircleAlert, CircleCheckBig, X } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { type FlashMessage } from '@/types';

type FloatingToastProps = {
    toast: FlashMessage;
    isDarkMode: boolean;
    onClose: () => void;
};

export function FloatingToast({
    toast,
    isDarkMode,
    onClose,
}: FloatingToastProps) {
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
