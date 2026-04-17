import { Form, Head, Link } from '@inertiajs/react';
import { LoaderCircle, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

import InputError from '@/components/input-error';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';

const OTP_LENGTH = 6;

type LoginOtpPageProps = {
    email: string;
    remainingSeconds: number;
    resendAvailableIn: number;
    status?: string;
};

function sanitizeOtp(value: string) {
    return value.replace(/\D/g, '').slice(0, OTP_LENGTH);
}

export default function LoginOtp({
    email,
    remainingSeconds,
    resendAvailableIn,
    status,
}: LoginOtpPageProps) {
    const [otp, setOtp] = useState('');
    const [secondsLeft, setSecondsLeft] = useState(remainingSeconds);
    const [resendLeft, setResendLeft] = useState(resendAvailableIn);

    useEffect(() => {
        setSecondsLeft(remainingSeconds);
    }, [remainingSeconds]);

    useEffect(() => {
        setResendLeft(resendAvailableIn);
    }, [resendAvailableIn]);

    useEffect(() => {
        if (secondsLeft <= 0) return;

        const timerId = window.setTimeout(() => {
            setSecondsLeft((current) => Math.max(0, current - 1));
        }, 1000);

        return () => window.clearTimeout(timerId);
    }, [secondsLeft]);

    useEffect(() => {
        if (resendLeft <= 0) return;

        const timerId = window.setTimeout(() => {
            setResendLeft((current) => Math.max(0, current - 1));
        }, 1000);

        return () => window.clearTimeout(timerId);
    }, [resendLeft]);

    const statusText =
        status === 'otp-resent'
            ? 'Kode OTP baru sudah dikirim.'
            : 'Kode OTP sudah dikirim ke email Anda.';

    return (
        <AuthSimpleLayout
            title="Verifikasi OTP"
            description={`Masukkan 6 digit kode yang dikirim ke ${email}.`}
        >
            <Head title="Verifikasi OTP" />

            {status ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {statusText}
                </div>
            ) : null}

            <Form
                action="/login/verify-otp"
                method="post"
                className="space-y-6"
            >
                {({ errors, processing, clearErrors }) => (
                    <>
                        <div className="space-y-3">
                            <InputOTP
                                name="otp"
                                maxLength={OTP_LENGTH}
                                value={otp}
                                onChange={(value) => {
                                    clearErrors('otp');
                                    setOtp(sanitizeOtp(value));
                                }}
                                autoComplete="one-time-code"
                                disabled={processing}
                                containerClassName="w-full justify-center"
                            >
                                <InputOTPGroup className="justify-center">
                                    {Array.from(
                                        { length: OTP_LENGTH },
                                        (_, index) => (
                                            <InputOTPSlot
                                                key={index}
                                                index={index}
                                                className="h-12 w-11 border-slate-300 bg-white text-base text-slate-900 first:rounded-l-xl last:rounded-r-xl"
                                            />
                                        ),
                                    )}
                                </InputOTPGroup>
                            </InputOTP>

                            <InputError
                                message={errors.otp}
                                className="text-center"
                            />

                            <p className="text-center text-sm text-slate-500">
                                {secondsLeft > 0
                                    ? `Kode berlaku ${secondsLeft} detik lagi.`
                                    : 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang.'}
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={
                                processing ||
                                otp.length !== OTP_LENGTH ||
                                secondsLeft <= 0
                            }
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                        >
                            {processing ? (
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                            ) : null}
                            Verifikasi dan Login
                        </button>
                    </>
                )}
            </Form>

            <Form
                action="/login/verify-otp/resend"
                method="post"
                className="mt-4"
            >
                {({ processing, errors }) => (
                    <>
                        <button
                            type="submit"
                            disabled={processing || resendLeft > 0}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:border-red-100 disabled:bg-red-200 disabled:text-red-50"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${
                                    processing ? 'animate-spin' : ''
                                }`}
                            />
                            {resendLeft > 0
                                ? `Kirim ulang dalam ${resendLeft}s`
                                : 'Kirim ulang OTP'}
                        </button>
                        <InputError
                            message={errors.otp}
                            className="mt-3 text-center"
                        />
                    </>
                )}
            </Form>

            <div className="mt-4 text-center text-sm text-slate-500">
                Salah email atau ingin mulai ulang?{' '}
                <Link href="/login" className="font-medium text-sky-600">
                    Kembali ke login
                </Link>
            </div>
        </AuthSimpleLayout>
    );
}
