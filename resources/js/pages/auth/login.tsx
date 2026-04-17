import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, Moon, RefreshCw, Sun } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { useAppearance } from '@/hooks/use-appearance';
import { captcha as loginCaptcha, store as loginStore } from '@/routes/login';

const INTRO_LOADING_STEP_MS = 24;
const INTRO_FADE_OUT_DURATION_MS = 620;
const INTRO_LOADING_FADE_OUT_DURATION_MS = 260;
const INTRO_HELLO_FADE_OUT_DELAY_MS = 180;
const INTRO_TOTAL_FADE_OUT_DURATION_MS =
    INTRO_LOADING_FADE_OUT_DURATION_MS +
    INTRO_HELLO_FADE_OUT_DELAY_MS +
    INTRO_FADE_OUT_DURATION_MS;
const INTRO_LOADING_START_DELAY_MS = 2200;
const LOGIN_CAPTCHA_LENGTH = 8;

type LoginProps = {
    canResetPassword?: boolean;
    canRegister?: boolean;
    status?: string;
    captchaChallenge?: string;
    captchaExpiresIn?: number;
};

type CaptchaRefreshResponse = {
    captchaChallenge: string;
    expiresIn: number;
};

function sanitizeCaptchaInput(value: string) {
    return value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, LOGIN_CAPTCHA_LENGTH);
}

function renderCaptchaToCanvas(
    canvas: HTMLCanvasElement,
    challenge: string,
    isDark: boolean,
) {
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(280, Math.floor(bounds.width || 280));
    const height = Math.max(54, Math.floor(bounds.height || 54));
    const ratio = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const background = ctx.createLinearGradient(0, 0, width, height);
    if (isDark) {
        background.addColorStop(0, 'rgba(15,23,42,0.94)');
        background.addColorStop(1, 'rgba(30,41,59,0.9)');
    } else {
        background.addColorStop(0, 'rgba(248,250,252,0.98)');
        background.addColorStop(1, 'rgba(226,232,240,0.96)');
    }
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 90; i += 1) {
        ctx.fillStyle = isDark
            ? `rgba(148,163,184,${0.03 + Math.random() * 0.06})`
            : `rgba(71,85,105,${0.03 + Math.random() * 0.07})`;
        const x = Math.random() * width;
        const y = Math.random() * height;
        const radius = 0.6 + Math.random() * 1.2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 5; i += 1) {
        ctx.strokeStyle = isDark
            ? `rgba(248,113,113,${0.16 + Math.random() * 0.16})`
            : `rgba(59,130,246,${0.13 + Math.random() * 0.14})`;
        ctx.lineWidth = 1 + Math.random() * 0.9;
        ctx.beginPath();
        ctx.moveTo(Math.random() * width, Math.random() * height);
        ctx.bezierCurveTo(
            Math.random() * width,
            Math.random() * height,
            Math.random() * width,
            Math.random() * height,
            Math.random() * width,
            Math.random() * height,
        );
        ctx.stroke();
    }

    const chars = challenge.split('');
    const sectionWidth = width / Math.max(chars.length, 1);
    const fontSize = Math.max(22, Math.min(31, width / 16));

    chars.forEach((char, index) => {
        const x = sectionWidth * index + sectionWidth * 0.5;
        const y = height * 0.58 + (Math.random() - 0.5) * 10;
        const rotate = (Math.random() - 0.5) * 0.65;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotate);
        ctx.font = `700 ${fontSize}px "Trebuchet MS", "Courier New", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isDark
            ? index % 2 === 0
                ? '#bae6fd'
                : '#fecdd3'
            : index % 2 === 0
              ? '#0ea5e9'
              : '#e11d48';
        ctx.shadowColor = isDark
            ? 'rgba(248,250,252,0.25)'
            : 'rgba(15,23,42,0.28)';
        ctx.shadowBlur = 3;
        ctx.fillText(char, 0, 0);
        ctx.restore();
    });

    ctx.strokeStyle = isDark ? 'rgba(226,232,240,0.22)' : 'rgba(30,41,59,0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, height * (0.5 + (Math.random() - 0.5) * 0.14));
    ctx.quadraticCurveTo(
        width * 0.35,
        height * (0.25 + Math.random() * 0.35),
        width + 20,
        height * (0.5 + (Math.random() - 0.5) * 0.14),
    );
    ctx.stroke();
}

export default function Login({
    canResetPassword = false,
    status,
    canRegister = false,
    captchaChallenge: initialCaptchaChallenge = '',
    captchaExpiresIn: initialCaptchaExpiresIn = 30,
}: LoginProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const [hasStartedLift, setHasStartedLift] = useState(false);
    const [isShiftedLeft, setIsShiftedLeft] = useState(false);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [hasStartedLoading, setHasStartedLoading] = useState(false);
    const [hasStartedIntroFadeOut, setHasStartedIntroFadeOut] = useState(false);
    const [loadingPercent, setLoadingPercent] = useState(1);
    const [captchaInput, setCaptchaInput] = useState('');
    const [captchaChallenge, setCaptchaChallenge] = useState(
        initialCaptchaChallenge,
    );
    const [captchaExpiresIn, setCaptchaExpiresIn] = useState(
        initialCaptchaExpiresIn,
    );
    const [captchaRemainingSeconds, setCaptchaRemainingSeconds] = useState(
        initialCaptchaExpiresIn,
    );
    const [hasAutoRefreshAttempted, setHasAutoRefreshAttempted] =
        useState(false);
    const [isRefreshingCaptcha, setIsRefreshingCaptcha] = useState(false);
    const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
    const [captchaRefreshError, setCaptchaRefreshError] = useState<
        string | null
    >(null);
    const [helloCenterX, setHelloCenterX] = useState<number | null>(null);
    const [isCompactViewport, setIsCompactViewport] = useState(false);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const logoFrameRef = useRef<HTMLDivElement | null>(null);
    const captchaCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const captchaRefreshSeqRef = useRef(0);
    const captchaRefreshAbortRef = useRef<AbortController | null>(null);
    const loginSubmitLockRef = useRef(false);

    useEffect(() => {
        const updateViewport = () => {
            setIsCompactViewport(window.innerWidth < 1024);
        };

        updateViewport();
        window.addEventListener('resize', updateViewport);

        return () => {
            window.removeEventListener('resize', updateViewport);
        };
    }, []);

    useEffect(() => {
        if (!isCompactViewport) {
            return;
        }

        setHasStartedLoading(false);
        setHasStartedIntroFadeOut(true);
        setLoadingPercent(100);
        setHasStartedLift(true);
        setIsShiftedLeft(true);
        setIsFormVisible(true);
    }, [isCompactViewport]);

    useEffect(() => {
        if (isCompactViewport) {
            return;
        }

        const loadingStartTimer = window.setTimeout(() => {
            setHasStartedLoading(true);
        }, INTRO_LOADING_START_DELAY_MS);

        return () => {
            window.clearTimeout(loadingStartTimer);
        };
    }, [isCompactViewport]);

    useEffect(() => {
        if (isCompactViewport) {
            return;
        }

        if (!hasStartedLoading || loadingPercent >= 100 || hasStartedLift)
            return;
        const loadingTimer = window.setTimeout(() => {
            setLoadingPercent((previous) => Math.min(100, previous + 1));
        }, INTRO_LOADING_STEP_MS);

        return () => {
            window.clearTimeout(loadingTimer);
        };
    }, [hasStartedLift, hasStartedLoading, isCompactViewport, loadingPercent]);

    const isPanelOpen = isShiftedLeft;

    useEffect(() => {
        if (!isPanelOpen) {
            setIsFormVisible(false);
        }
    }, [isPanelOpen]);

    useEffect(() => {
        if (isCompactViewport) {
            return;
        }

        if (!hasStartedLoading || loadingPercent < 100 || hasStartedLift)
            return;

        const startIntroFadeTimer = window.setTimeout(() => {
            setHasStartedIntroFadeOut(true);
        }, 0);

        const startLiftTimer = window.setTimeout(() => {
            setHasStartedLift(true);
        }, INTRO_TOTAL_FADE_OUT_DURATION_MS);

        return () => {
            window.clearTimeout(startIntroFadeTimer);
            window.clearTimeout(startLiftTimer);
        };
    }, [hasStartedLift, hasStartedLoading, isCompactViewport, loadingPercent]);

    const loadingBackdropOpacityClass = hasStartedLoading
        ? hasStartedLift
            ? 'opacity-45'
            : 'opacity-100'
        : 'opacity-0';

    const captchaValidationPattern = new RegExp(
        `^[A-Z0-9]{${LOGIN_CAPTCHA_LENGTH}}$`,
    );
    const hasCaptchaChallenge =
        captchaChallenge.length === LOGIN_CAPTCHA_LENGTH;
    const isCaptchaFormatValid = captchaValidationPattern.test(captchaInput);
    const isCaptchaExpired = captchaRemainingSeconds <= 0;
    const captchaProgressPercent =
        captchaExpiresIn > 0
            ? Math.max(
                  0,
                  Math.min(
                      100,
                      (captchaRemainingSeconds / captchaExpiresIn) * 100,
                  ),
              )
            : 0;
    const displayedCaptchaProgressPercent =
        isCaptchaExpired && isRefreshingCaptcha ? 100 : captchaProgressPercent;
    const isCaptchaEnabled = true;
    const canSubmitLogin =
        hasCaptchaChallenge &&
        isCaptchaFormatValid &&
        !isCaptchaExpired &&
        !isRefreshingCaptcha;

    const handleRefreshCaptcha = useCallback(async () => {
        captchaRefreshAbortRef.current?.abort();
        const abortController = new AbortController();
        captchaRefreshAbortRef.current = abortController;
        const requestSeq = ++captchaRefreshSeqRef.current;

        setIsRefreshingCaptcha(true);
        setCaptchaRefreshError(null);
        setCaptchaInput('');

        try {
            const response = await fetch(
                `${loginCaptcha.url()}?_t=${Date.now()}`,
                {
                    method: 'GET',
                    cache: 'no-store',
                    credentials: 'same-origin',
                    signal: abortController.signal,
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            );

            if (!response.ok) {
                throw new Error('Failed to refresh captcha');
            }

            const payload = (await response.json()) as CaptchaRefreshResponse;
            if (
                typeof payload.captchaChallenge !== 'string' ||
                payload.captchaChallenge.length === 0
            ) {
                throw new Error('Invalid captcha payload');
            }

            if (requestSeq !== captchaRefreshSeqRef.current) {
                return;
            }

            setCaptchaChallenge(payload.captchaChallenge);
            setCaptchaExpiresIn(
                typeof payload.expiresIn === 'number' && payload.expiresIn > 0
                    ? payload.expiresIn
                    : 30,
            );
        } catch (error: unknown) {
            if (error instanceof DOMException && error.name === 'AbortError') {
                return;
            }

            setCaptchaRefreshError('Gagal refresh captcha. Coba lagi.');
        } finally {
            if (requestSeq === captchaRefreshSeqRef.current) {
                setIsRefreshingCaptcha(false);
            }
        }
    }, []);

    useEffect(() => {
        if (!initialCaptchaChallenge) return;

        setCaptchaChallenge((current) =>
            current === initialCaptchaChallenge
                ? current
                : initialCaptchaChallenge,
        );

        const nextExpiresIn =
            initialCaptchaExpiresIn > 0 ? initialCaptchaExpiresIn : 30;

        setCaptchaExpiresIn(nextExpiresIn);
        setCaptchaRemainingSeconds(nextExpiresIn);
        setCaptchaInput('');
        setCaptchaRefreshError(null);
        setHasAutoRefreshAttempted(false);
    }, [initialCaptchaChallenge, initialCaptchaExpiresIn]);

    useEffect(() => {
        if (!isCaptchaEnabled) return;
        void handleRefreshCaptcha();
    }, [handleRefreshCaptcha, isCaptchaEnabled]);

    useEffect(
        () => () => {
            captchaRefreshAbortRef.current?.abort();
        },
        [],
    );

    useEffect(() => {
        setHasAutoRefreshAttempted(false);
    }, [captchaChallenge]);

    useEffect(() => {
        setCaptchaRemainingSeconds(captchaExpiresIn);
    }, [captchaChallenge, captchaExpiresIn]);

    useEffect(() => {
        if (!isRefreshingCaptcha) return;

        loginSubmitLockRef.current = false;
        setIsSubmittingLogin(false);
    }, [isRefreshingCaptcha]);

    useEffect(() => {
        if (captchaRemainingSeconds <= 0) return;

        const countdownTimer = window.setTimeout(() => {
            setCaptchaRemainingSeconds((current) => Math.max(0, current - 1));
        }, 1000);

        return () => {
            window.clearTimeout(countdownTimer);
        };
    }, [captchaRemainingSeconds]);

    useEffect(() => {
        if (!isCaptchaEnabled) return;
        if (!hasCaptchaChallenge || captchaRemainingSeconds > 0) return;
        if (isRefreshingCaptcha || hasAutoRefreshAttempted) return;

        setHasAutoRefreshAttempted(true);
        void handleRefreshCaptcha();
    }, [
        captchaRemainingSeconds,
        hasCaptchaChallenge,
        isRefreshingCaptcha,
        hasAutoRefreshAttempted,
        handleRefreshCaptcha,
        isCaptchaEnabled,
    ]);

    const captchaStatusClass = captchaRefreshError
        ? 'text-rose-400'
        : captchaInput.length === 0
          ? 'text-slate-500'
          : !isCaptchaFormatValid
            ? 'text-amber-400'
            : isCaptchaExpired
              ? 'text-rose-400'
              : 'text-emerald-400';

    const captchaStatusText = captchaRefreshError
        ? captchaRefreshError
        : isCaptchaExpired && isRefreshingCaptcha
          ? 'Captcha kedaluwarsa, sedang refresh otomatis...'
          : captchaInput.length === 0
            ? 'Masukkan 8 karakter captcha untuk lanjut login'
            : !isCaptchaFormatValid
              ? 'Captcha harus 8 karakter huruf besar/angka'
              : isCaptchaExpired
                ? 'Captcha kedaluwarsa, silakan refresh'
                : 'Captcha siap diverifikasi';

    const captchaDisplay = captchaChallenge.slice(0, LOGIN_CAPTCHA_LENGTH);
    const handleCaptchaInputChange = (value: string) => {
        setCaptchaInput(sanitizeCaptchaInput(value));
    };

    useEffect(() => {
        if (!captchaDisplay) return;

        const draw = () => {
            const canvas = captchaCanvasRef.current;
            if (!canvas) return;

            renderCaptchaToCanvas(canvas, captchaDisplay, isDark);
        };

        const frameId = window.requestAnimationFrame(draw);
        window.addEventListener('resize', draw);

        return () => {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener('resize', draw);
        };
    }, [captchaDisplay, isDark, isFormVisible]);

    useEffect(() => {
        const syncHelloCenter = () => {
            const panel = panelRef.current;
            const logoFrame = logoFrameRef.current;
            if (!panel || !logoFrame) return;

            const panelRect = panel.getBoundingClientRect();
            const logoRect = logoFrame.getBoundingClientRect();
            const nextCenterX =
                logoRect.left + logoRect.width / 2 - panelRect.left;
            setHelloCenterX(nextCenterX);
        };

        const rafId = window.requestAnimationFrame(syncHelloCenter);
        window.addEventListener('resize', syncHelloCenter);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', syncHelloCenter);
        };
    }, []);

    return (
        <div
            className="relative h-screen w-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
            data-shifted-left={isShiftedLeft}
        >
            <Head title="Log in" />
            <div className="absolute top-5 right-5 z-20 inline-flex items-center rounded-xl border border-slate-300 bg-white/90 p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900/80">
                <button
                    type="button"
                    onClick={() => updateAppearance('light')}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        !isDark
                            ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                >
                    <Sun className="h-3.5 w-3.5" />
                    Light
                </button>
                <button
                    type="button"
                    onClick={() => updateAppearance('dark')}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        isDark
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                >
                    <Moon className="h-3.5 w-3.5" />
                    Dark
                </button>
            </div>
            {!isCompactViewport ? (
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-sky-500/18 blur-3xl" />
                    <div className="absolute right-1/4 -bottom-48 h-[30rem] w-[30rem] rounded-full bg-rose-500/18 blur-3xl" />
                    <div
                        className={`absolute inset-0 ${
                            isDark
                                ? 'bg-[radial-gradient(circle_at_20%_15%,rgba(30,41,59,0.82),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(15,23,42,0.72),transparent_40%)]'
                                : 'bg-[radial-gradient(circle_at_20%_15%,rgba(241,245,249,0.96),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(191,219,254,0.34),transparent_40%)]'
                        }`}
                    />
                </div>
            ) : null}
            {!isCompactViewport ? (
                <div
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${loadingBackdropOpacityClass}`}
                >
                    <div className="absolute -top-24 -left-16 h-72 w-72 [animation:loadingGlowPulse_4200ms_ease-in-out_infinite] rounded-full bg-rose-500/30 blur-3xl" />
                    <div className="absolute -right-16 -bottom-24 h-80 w-80 [animation:loadingGlowPulse_4800ms_ease-in-out_infinite_reverse] rounded-full bg-sky-500/25 blur-3xl" />
                    <div
                        className={`absolute top-14 right-20 h-20 w-20 rotate-12 [animation:loadingBoxFloat_3800ms_ease-in-out_infinite] rounded-2xl border backdrop-blur-md ${
                            isDark
                                ? 'border-rose-200/25 bg-[linear-gradient(145deg,rgba(30,41,59,0.62),rgba(15,23,42,0.3))] shadow-[0_8px_40px_rgba(244,63,94,0.2),inset_0_1px_0_rgba(255,255,255,0.16)]'
                                : 'border-rose-300/70 bg-[linear-gradient(145deg,rgba(251,113,133,0.35),rgba(254,205,211,0.78))] shadow-[0_10px_32px_rgba(244,63,94,0.3),inset_0_1px_0_rgba(255,255,255,0.72)]'
                        }`}
                    />
                    <div
                        className={`absolute bottom-18 left-20 h-16 w-16 -rotate-12 [animation:loadingBoxFloat_4200ms_ease-in-out_infinite_reverse] rounded-xl border backdrop-blur-md ${
                            isDark
                                ? 'border-sky-200/25 bg-[linear-gradient(145deg,rgba(15,23,42,0.58),rgba(30,58,138,0.24))] shadow-[0_8px_34px_rgba(56,189,248,0.22),inset_0_1px_0_rgba(255,255,255,0.14)]'
                                : 'border-sky-300/70 bg-[linear-gradient(145deg,rgba(56,189,248,0.36),rgba(191,219,254,0.82))] shadow-[0_10px_30px_rgba(14,165,233,0.3),inset_0_1px_0_rgba(255,255,255,0.72)]'
                        }`}
                    />
                    <div
                        className={`absolute top-1/3 left-1/6 h-10 w-10 rotate-45 [animation:loadingBoxFloat_3500ms_ease-in-out_infinite] rounded-md border backdrop-blur-sm ${
                            isDark
                                ? 'border-fuchsia-200/25 bg-[linear-gradient(145deg,rgba(15,23,42,0.55),rgba(88,28,135,0.2))] shadow-[0_6px_24px_rgba(217,70,239,0.2),inset_0_1px_0_rgba(255,255,255,0.12)]'
                                : 'border-fuchsia-300/70 bg-[linear-gradient(145deg,rgba(217,70,239,0.32),rgba(245,208,254,0.82))] shadow-[0_8px_24px_rgba(192,38,211,0.28),inset_0_1px_0_rgba(255,255,255,0.72)]'
                        }`}
                    />
                </div>
            ) : null}

            <div
                className={`relative z-[1] flex h-full w-full items-center justify-center ${
                    isCompactViewport ? 'px-4 py-6' : ''
                }`}
            >
                <div
                    ref={panelRef}
                    className={`relative overflow-hidden ${
                        isCompactViewport
                            ? 'w-full max-w-md rounded-2xl border border-slate-300 bg-white/95 dark:border-slate-700 dark:bg-slate-900/95'
                            : 'h-140 w-7xl'
                    }`}
                >
                    <div
                        className={`${
                            isCompactViewport
                                ? 'relative flex h-full w-full justify-center overflow-hidden'
                                : `absolute top-0 left-0 flex h-full justify-end overflow-hidden rounded-l-full bg-white/90 transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-slate-900/95 ${
                                      isPanelOpen ? 'w-full' : 'w-0'
                                  }`
                        }`}
                        style={{
                            borderWidth:
                                isCompactViewport || isPanelOpen ? '1px' : '0px',
                            borderColor:
                                isDark ? 'rgb(51 65 85)' : 'rgb(203 213 225)',
                        }}
                        onTransitionEnd={(event) => {
                            if (
                                !isCompactViewport &&
                                event.propertyName === 'width' &&
                                isPanelOpen
                            ) {
                                setIsFormVisible(true);
                            }
                        }}
                    >
                        <div
                            className={`relative z-0 flex items-center justify-center transition-all duration-200 ease-out ${
                                isCompactViewport
                                    ? 'h-full w-full px-4 py-5'
                                    : `h-full w-1/2 px-10 ${
                                          isFormVisible
                                              ? 'pointer-events-auto translate-x-0 opacity-100'
                                              : 'pointer-events-none translate-x-4 opacity-0'
                                      }`
                            }`}
                        >
                            <Form
                                {...loginStore.form()}
                                disableWhileProcessing
                                className="w-full max-w-xl"
                                onSubmitCapture={(event) => {
                                    if (
                                        loginSubmitLockRef.current ||
                                        !canSubmitLogin ||
                                        isRefreshingCaptcha
                                    ) {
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
                                    if (isCaptchaEnabled) {
                                        void handleRefreshCaptcha();
                                    }
                                }}
                            >
                                {({ errors, processing, clearErrors }) => (
                                    <div className="px-3 py-2">
                                        <div className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                                            Sign In
                                        </div>

                                        {status ? (
                                            <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
                                                {status === 'otp-expired'
                                                    ? 'OTP login sudah kedaluwarsa. Silakan login lagi untuk meminta kode baru.'
                                                    : status ===
                                                        'otp-too-many-attempts'
                                                      ? 'Terlalu banyak percobaan OTP yang salah. Silakan login lagi.'
                                                      : status}
                                            </div>
                                        ) : null}

                                        <div className="mt-6">
                                            <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                                                Email
                                            </label>
                                            <input
                                                name="email"
                                                type="email"
                                                required
                                                autoComplete="username"
                                                placeholder="you@example.com"
                                                className="w-full rounded-xl border border-slate-300 bg-white/90 px-4 py-3 text-sm text-slate-800 transition outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                                            />
                                            <InputError
                                                message={errors.email}
                                                className="mt-2 text-xs text-rose-400"
                                            />
                                        </div>

                                        <div className="mt-4">
                                            <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                                                Password
                                            </label>
                                            <input
                                                name="password"
                                                type="password"
                                                required
                                                autoComplete="current-password"
                                                placeholder="********"
                                                className="w-full rounded-xl border border-slate-300 bg-white/90 px-4 py-3 text-sm text-slate-800 transition outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                                            />
                                            <InputError
                                                message={errors.password}
                                                className="mt-2 text-xs text-rose-400"
                                            />
                                        </div>

                                        <div className="mt-4 flex items-center justify-between">
                                            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                                                <input
                                                    name="remember"
                                                    type="checkbox"
                                                    value="1"
                                                    className="h-4 w-4 rounded border-slate-400 bg-white text-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900"
                                                />
                                                Remember me
                                            </label>
                                            {canResetPassword ? (
                                                <a
                                                    href="/forgot-password"
                                                    className="text-xs font-medium text-sky-400 hover:text-sky-300"
                                                >
                                                    Forgot password?
                                                </a>
                                            ) : null}
                                        </div>

                                        <div className="mt-4">
                                            <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                                                Captcha Challenge
                                            </label>
                                            <div className="flex items-stretch gap-2">
                                                <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-300 bg-white/85 px-3 py-2 dark:border-slate-700 dark:bg-slate-900/70">
                                                    <canvas
                                                        ref={captchaCanvasRef}
                                                        className="relative block h-10 w-full rounded-lg"
                                                        aria-label="Captcha image"
                                                    />
                                                    {captchaDisplay.length ===
                                                    0 ? (
                                                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-medium tracking-wide text-slate-600 dark:text-slate-400">
                                                            Memuat captcha...
                                                        </div>
                                                    ) : null}
                                                    <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[3px] bg-slate-300/80 dark:bg-slate-700/70">
                                                        <div
                                                            className={`h-full transition-[width] duration-500 ease-linear ${
                                                                isCaptchaExpired &&
                                                                isRefreshingCaptcha
                                                                    ? 'animate-pulse bg-sky-400'
                                                                    : captchaProgressPercent <=
                                                                        33
                                                                      ? 'bg-rose-400'
                                                                      : captchaProgressPercent <=
                                                                          66
                                                                        ? 'bg-amber-400'
                                                                        : 'bg-emerald-400'
                                                            }`}
                                                            style={{
                                                                width: `${displayedCaptchaProgressPercent}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        clearErrors('captcha');
                                                        void handleRefreshCaptcha();
                                                    }}
                                                    disabled={
                                                        isRefreshingCaptcha
                                                    }
                                                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white/90 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800"
                                                >
                                                    <RefreshCw
                                                        className={`h-3.5 w-3.5 ${
                                                            isRefreshingCaptcha
                                                                ? 'animate-spin'
                                                                : ''
                                                        }`}
                                                    />
                                                    Refresh
                                                </button>
                                            </div>

                                            <div className="mt-3">
                                                <InputOTP
                                                    name="captcha"
                                                    maxLength={
                                                        LOGIN_CAPTCHA_LENGTH
                                                    }
                                                    value={captchaInput}
                                                    onChange={(value) => {
                                                        clearErrors('captcha');
                                                        handleCaptchaInputChange(
                                                            value,
                                                        );
                                                    }}
                                                    autoComplete="off"
                                                    disabled={
                                                        processing ||
                                                        isRefreshingCaptcha
                                                    }
                                                    containerClassName="w-full justify-center"
                                                >
                                                    <InputOTPGroup className="justify-center">
                                                        {Array.from(
                                                            {
                                                                length: LOGIN_CAPTCHA_LENGTH,
                                                            },
                                                            (_, index) => (
                                                                <InputOTPSlot
                                                                    key={index}
                                                                    index={
                                                                        index
                                                                    }
                                                                    onClick={() => {
                                                                        clearErrors(
                                                                            'captcha',
                                                                        );
                                                                        setCaptchaInput(
                                                                            (
                                                                                current,
                                                                            ) =>
                                                                                current.slice(
                                                                                    0,
                                                                                    index,
                                                                                ),
                                                                        );
                                                                    }}
                                                                    className="h-11 w-10 border-slate-300 bg-white text-sm text-slate-800 first:rounded-l-xl last:rounded-r-xl dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                                                                />
                                                            ),
                                                        )}
                                                    </InputOTPGroup>
                                                </InputOTP>
                                            </div>

                                            <div
                                                className={`mt-2 text-xs ${captchaStatusClass}`}
                                            >
                                                {captchaStatusText}. Sisa waktu:{' '}
                                                {captchaRemainingSeconds}s
                                            </div>
                                            <InputError
                                                message={
                                                    captchaInput.length ===
                                                    LOGIN_CAPTCHA_LENGTH
                                                        ? errors.captcha
                                                        : undefined
                                                }
                                                className="mt-1 text-xs text-rose-400"
                                            />
                                        </div>

                                        <div className="mt-6">
                                            <button
                                                type="submit"
                                                disabled={
                                                    !canSubmitLogin ||
                                                    processing ||
                                                    isSubmittingLogin
                                                }
                                                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${
                                                    canSubmitLogin &&
                                                    !processing
                                                        ? 'bg-sky-500 hover:bg-sky-400'
                                                        : 'cursor-not-allowed bg-slate-300 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                                                }`}
                                            >
                                                {processing ? (
                                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                                ) : null}
                                                Login
                                            </button>
                                        </div>

                                        {canRegister ? (
                                            <div className="mt-4 text-center text-xs text-slate-600 dark:text-slate-400">
                                                Belum punya akun?{' '}
                                                <a
                                                    href="/register"
                                                    className="font-medium text-sky-400 hover:text-sky-300"
                                                >
                                                    Daftar
                                                </a>
                                            </div>
                                        ) : null}
                                    </div>
                                )}
                            </Form>
                        </div>
                    </div>
                    {!isCompactViewport ? (
                        <div
                            ref={logoFrameRef}
                            className={`absolute inset-y-0 left-1/2 z-[5] w-1/2 will-change-transform [backface-visibility:hidden] ${
                                hasStartedLift
                                    ? '[animation-duration:2600ms] [animation-fill-mode:forwards] [animation-name:logoLift] [animation-timing-function:cubic-bezier(0.22,1,0.36,1)]'
                                    : ''
                            }`}
                            style={
                                hasStartedLift
                                    ? undefined
                                    : {
                                          transform:
                                              'translate3d(-43.75%, 0, 0) scale(0.16)',
                                      }
                            }
                            onAnimationStart={() => {
                                setIsShiftedLeft(false);
                                setIsFormVisible(false);
                                setHasStartedIntroFadeOut(false);
                            }}
                            onAnimationEnd={(event) => {
                                if (event.animationName === 'logoLift') {
                                    setIsShiftedLeft(true);
                                }
                            }}
                        >
                            <img
                                src="/runex.svg"
                                alt="Runex Logo"
                                className="h-full w-full max-w-none object-contain object-left"
                                draggable={false}
                            />
                        </div>
                    ) : null}
                    {!isCompactViewport && !hasStartedLift ? (
                        <div
                            className="pointer-events-none absolute top-1/2 z-[2] -translate-x-1/8 [animation:helloDrop_700ms_ease-out_1500ms_forwards] text-center opacity-0"
                            style={{
                                left:
                                    helloCenterX === null
                                        ? '50%'
                                        : `${helloCenterX + 8}px`,
                            }}
                        >
                            <div
                                className={`text-xs font-semibold tracking-[0.22em] text-slate-600/90 uppercase dark:text-slate-300/90 ${
                                    hasStartedIntroFadeOut
                                        ? '[animation:introHelloFadeOut_620ms_ease-in_180ms_forwards]'
                                        : ''
                                }`}
                            >
                                Hello RUNEX
                            </div>
                            {hasStartedLoading ? (
                                <div
                                    className={`mt-2 flex items-center justify-center gap-2 ${
                                        hasStartedIntroFadeOut
                                            ? '[animation:introLoadingFadeOut_260ms_ease-in_forwards]'
                                            : 'opacity-0 [animation-duration:420ms] [animation-fill-mode:forwards] [animation-name:loadingFadeIn] [animation-timing-function:ease-out]'
                                    }`}
                                >
                                    <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-600/90 uppercase dark:text-slate-300/90">
                                        Loading Asset {loadingPercent}%
                                    </span>
                                    <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400/45 border-t-slate-600 dark:border-slate-500/45 dark:border-t-slate-200" />
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </div>
            <style>{`
                @keyframes logoLift {
                    0%,
                    55% {
                        transform: translate3d(-43.75%, 0, 0) scale(0.16);
                    }
                    78% {
                        transform: translate3d(-43.75%, 0, 0) scale(1);
                    }
                    100% {
                        transform: translate3d(-100%, 0, 0) scale(1);
                    }
                }

                @keyframes helloDrop {
                    0% {
                        opacity: 0;
                        transform: translate(-50%, 24px);
                    }
                    100% {
                        opacity: 1;
                        transform: translate(-50%, 52px);
                    }
                }

                @keyframes introHelloFadeOut {
                    0% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(18px);
                    }
                }

                @keyframes loadingFadeIn {
                    0% {
                        opacity: 0;
                        transform: translateY(8px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes introLoadingFadeOut {
                    0% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                }

                @keyframes loadingGlowPulse {
                    0%,
                    100% {
                        transform: scale(1);
                        opacity: 0.9;
                    }
                    50% {
                        transform: scale(1.12);
                        opacity: 0.62;
                    }
                }

                @keyframes loadingBoxFloat {
                    0%,
                    100% {
                        transform: translate3d(0, 0, 0) rotate(0deg);
                    }
                    50% {
                        transform: translate3d(0, -12px, 0) rotate(8deg);
                    }
                }

                @keyframes panelGlowDrift {
                    0%,
                    100% {
                        transform: translate3d(0, 0, 0) scale(1);
                    }
                    50% {
                        transform: translate3d(0, -18px, 0) scale(1.07);
                    }
                }

                @keyframes panelShapeFloat {
                    0%,
                    100% {
                        transform: translate3d(0, 0, 0) rotate(0deg);
                    }
                    50% {
                        transform: translate3d(0, -10px, 0) rotate(7deg);
                    }
                }
            `}</style>
        </div>
    );
}
