import { Form, Head, Link } from '@inertiajs/react';
import {
    Activity,
    Factory,
    LoaderCircle,
    LockKeyhole,
    Mail,
    Moon,
    ShieldCheck,
    Sun,
} from 'lucide-react';
import { useRef, useState } from 'react';

import AlertError from '@/components/alert-error';
import InputError from '@/components/input-error';
import { useAppearance } from '@/hooks/use-appearance';
import { register } from '@/routes';
import { store as loginStore } from '@/routes/login';
import { request as passwordRequest } from '@/routes/password';

type LoginProps = {
    canResetPassword?: boolean;
    canRegister?: boolean;
    status?: string;
};

function statusMessage(status?: string) {
    if (status === 'otp-expired') {
        return 'OTP login sudah kedaluwarsa. Silakan login lagi untuk meminta kode baru.';
    }

    if (status === 'otp-too-many-attempts') {
        return 'Terlalu banyak percobaan OTP yang salah. Silakan login lagi.';
    }

    return status;
}

export default function Login({
    canResetPassword = false,
    canRegister = false,
    status,
}: LoginProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
    const loginSubmitLockRef = useRef(false);

    return (
        <main className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-white">
            <Head title="Masuk" />

            <div className="grid min-h-screen lg:grid-cols-[1.04fr_0.96fr]">
                <section className="relative hidden min-h-screen overflow-hidden bg-[#081d4b] px-12 py-10 text-white lg:flex lg:flex-col xl:px-16 xl:py-12">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(37,99,235,0.7),transparent_34%),radial-gradient(circle_at_90%_88%,rgba(220,38,38,0.6),transparent_38%),linear-gradient(145deg,#07183d_0%,#0a2d70_52%,#3f1023_100%)]" />
                    <div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:48px_48px] opacity-30" />
                    <div className="absolute top-[18%] -right-28 h-96 w-96 rotate-45 rounded-[4rem] border border-blue-300/20 bg-blue-400/10" />
                    <div className="absolute -right-16 bottom-[9%] h-72 w-72 rotate-12 rounded-[3rem] border border-red-300/20 bg-red-500/10" />
                    <div className="absolute right-[15%] bottom-[24%] h-56 w-56 rounded-full border border-white/10" />

                    <div className="relative z-10 flex items-center gap-4">
                        <div className="flex size-12 items-center justify-center rounded-2xl border border-white/25 bg-white/10 shadow-lg backdrop-blur-sm">
                            <Factory className="size-6" />
                        </div>
                        <div>
                            <div className="text-2xl font-black tracking-[0.16em]">
                                RUNEX
                            </div>
                            <div className="text-[10px] font-semibold tracking-[0.28em] text-blue-200 uppercase">
                                Manufacturing System
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 my-auto max-w-2xl py-16">
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-blue-400/10 px-4 py-2 text-xs font-bold tracking-[0.14em] text-blue-100 uppercase backdrop-blur-sm">
                            <Activity className="size-4 text-red-400" />
                            Integrated Production Control
                        </div>
                        <h1 className="max-w-xl text-5xl leading-[1.06] font-black tracking-tight xl:text-6xl">
                            Kendalikan Produksi.
                            <span className="mt-2 block text-blue-300">
                                Percepat Kinerja.
                            </span>
                            <span className="mt-2 block text-red-400">
                                Capai Target.
                            </span>
                        </h1>
                        <p className="mt-7 max-w-xl text-base leading-8 text-blue-100/80 xl:text-lg">
                            Pantau proses manufaktur, kualitas, dan performa
                            mesin dalam satu sistem yang akurat dan
                            terintegrasi.
                        </p>

                        <div className="mt-10 grid max-w-xl grid-cols-3 gap-5 border-y border-white/15 py-6">
                            <div>
                                <div className="text-2xl font-black text-white">
                                    24/7
                                </div>
                                <div className="mt-1 text-[10px] font-bold tracking-[0.12em] text-blue-200 uppercase">
                                    Monitoring
                                </div>
                            </div>
                            <div className="border-l border-white/15 pl-5">
                                <div className="text-2xl font-black text-white">
                                    Real-time
                                </div>
                                <div className="mt-1 text-[10px] font-bold tracking-[0.12em] text-blue-200 uppercase">
                                    Data Mesin
                                </div>
                            </div>
                            <div className="border-l border-white/15 pl-5">
                                <div className="text-2xl font-black text-white">
                                    Aman
                                </div>
                                <div className="mt-1 text-[10px] font-bold tracking-[0.12em] text-blue-200 uppercase">
                                    Akses Sistem
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center gap-3 text-xs text-blue-100/60">
                        <ShieldCheck className="size-4 text-red-400" />
                        Sistem operasional terpadu untuk keputusan yang lebih
                        cepat.
                    </div>
                </section>

                <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f9fc] px-4 py-10 sm:px-8 dark:bg-slate-950">
                    <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(#94a3b8_0.65px,transparent_0.65px)] [background-size:22px_22px] opacity-70 dark:opacity-15" />
                    <div className="absolute -top-32 -right-24 size-80 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-700/15" />
                    <div className="absolute -bottom-32 -left-20 size-72 rounded-full bg-red-200/35 blur-3xl dark:bg-red-700/15" />

                    <div className="absolute top-5 right-5 z-20 inline-flex rounded-full border border-slate-200 bg-white/90 p-1 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
                        <button
                            type="button"
                            aria-label="Gunakan tema terang"
                            onClick={() => updateAppearance('light')}
                            className={`rounded-full p-2 transition ${
                                !isDark
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-blue-500'
                            }`}
                        >
                            <Sun className="size-4" />
                        </button>
                        <button
                            type="button"
                            aria-label="Gunakan tema gelap"
                            onClick={() => updateAppearance('dark')}
                            className={`rounded-full p-2 transition ${
                                isDark
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-blue-500'
                            }`}
                        >
                            <Moon className="size-4" />
                        </button>
                    </div>

                    <div className="relative z-10 w-full max-w-[500px]">
                        <div className="mb-7 flex items-center justify-center gap-3 lg:hidden">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-red-600 text-white shadow-lg">
                                <Factory className="size-5" />
                            </div>
                            <div>
                                <div className="text-xl font-black tracking-[0.14em] text-blue-950 dark:text-white">
                                    RUNEX
                                </div>
                                <div className="text-[9px] font-bold tracking-[0.18em] text-red-600 uppercase">
                                    Manufacturing System
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-white bg-white/95 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.14)] backdrop-blur sm:p-9 dark:border-slate-800 dark:bg-slate-900/95">
                            <div className="text-center">
                                <div className="mx-auto mb-5 flex items-center justify-center gap-3 text-[11px] font-bold tracking-[0.2em] text-blue-700 uppercase dark:text-blue-300">
                                    <span className="h-px w-9 bg-red-500" />
                                    Portal Operasional
                                    <span className="h-px w-9 bg-blue-500" />
                                </div>
                                <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                    Selamat Datang
                                </h2>
                                <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                    Masuk untuk melanjutkan ke sistem manufaktur
                                    RUNEX.
                                </p>
                            </div>

                            {statusMessage(status) ? (
                                <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
                                    {statusMessage(status)}
                                </div>
                            ) : null}

                            <Form
                                {...loginStore.form()}
                                disableWhileProcessing
                                className="mt-7"
                                onSubmitCapture={(event) => {
                                    if (loginSubmitLockRef.current) {
                                        event.preventDefault();
                                        return;
                                    }

                                    loginSubmitLockRef.current = true;
                                    setIsSubmittingLogin(true);
                                }}
                                onFinish={() => {
                                    loginSubmitLockRef.current = false;
                                    setIsSubmittingLogin(false);
                                }}
                                onError={() => {
                                    loginSubmitLockRef.current = false;
                                    setIsSubmittingLogin(false);
                                }}
                            >
                                {({ errors, processing }) => (
                                    <div className="flex flex-col gap-4">
                                        {Object.keys(errors).length > 0 ? (
                                            <AlertError
                                                className="border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
                                                errors={Object.values(errors)}
                                                title="Login gagal"
                                            />
                                        ) : null}

                                        <div>
                                            <label
                                                htmlFor="email"
                                                className="mb-2 block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                                            >
                                                Alamat Email
                                            </label>
                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-blue-600" />
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    required
                                                    autoFocus
                                                    autoComplete="username"
                                                    placeholder="nama@perusahaan.com"
                                                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-11 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-blue-500"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.email}
                                                className="mt-1.5 text-xs text-red-600"
                                            />
                                        </div>

                                        <div>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <label
                                                    htmlFor="password"
                                                    className="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                                                >
                                                    Kata Sandi
                                                </label>
                                                {canResetPassword ? (
                                                    <Link
                                                        href={passwordRequest()}
                                                        className="text-xs font-bold text-red-600 transition hover:text-red-700"
                                                    >
                                                        Lupa kata sandi?
                                                    </Link>
                                                ) : null}
                                            </div>
                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-blue-600" />
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type="password"
                                                    required
                                                    autoComplete="current-password"
                                                    placeholder="Masukkan kata sandi"
                                                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-11 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-blue-500"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.password}
                                                className="mt-1.5 text-xs text-red-600"
                                            />
                                        </div>

                                        <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                                            <input
                                                name="remember"
                                                type="checkbox"
                                                value="1"
                                                className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            />
                                            Ingat saya di perangkat ini
                                        </label>

                                        <button
                                            type="submit"
                                            disabled={
                                                processing || isSubmittingLogin
                                            }
                                            className="group relative inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-red-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                                        >
                                            {processing || isSubmittingLogin ? (
                                                <LoaderCircle className="size-4 animate-spin" />
                                            ) : (
                                                <ShieldCheck className="size-4" />
                                            )}
                                            Masuk ke Sistem
                                        </button>

                                        {canRegister ? (
                                            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                                                Belum memiliki akun?{' '}
                                                <Link
                                                    href={register()}
                                                    className="font-bold text-blue-600 hover:text-blue-700"
                                                >
                                                    Daftar sekarang
                                                </Link>
                                            </p>
                                        ) : null}
                                    </div>
                                )}
                            </Form>
                        </div>

                        <div className="mt-6 flex items-center justify-center gap-2">
                            <span className="h-1 w-8 rounded-full bg-blue-600" />
                            <span className="h-1 w-3 rounded-full bg-red-500" />
                            <span className="h-1 w-2 rounded-full bg-slate-300 dark:bg-slate-700" />
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
