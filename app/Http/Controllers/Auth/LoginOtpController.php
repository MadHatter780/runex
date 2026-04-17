<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\LoginOtpMail;
use App\Models\User;
use App\Support\LoginOtpState;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class LoginOtpController extends Controller
{
    public function create(Request $request): RedirectResponse|Response
    {
        $user = $this->pendingUser($request);

        if (! $user) {
            return redirect('/login');
        }

        if (LoginOtpState::isExpired($request->session())) {
            LoginOtpState::clear($request->session());

            return redirect('/login')->with('status', 'otp-expired');
        }

        return Inertia::render('auth/login-otp', [
            'email' => $this->maskEmail($user->email),
            'remainingSeconds' => LoginOtpState::remainingSeconds($request->session()),
            'resendAvailableIn' => LoginOtpState::resendAvailableIn($request->session()),
            'status' => $request->session()->get('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'otp' => ['required', 'digits:6'],
        ]);

        $user = $this->pendingUser($request);
        if (! $user) {
            return redirect('/login');
        }

        if (LoginOtpState::isExpired($request->session())) {
            LoginOtpState::clear($request->session());

            return redirect('/login')->with('status', 'otp-expired');
        }

        $otp = (string) $request->input('otp');
        if (! LoginOtpState::matches($request->session(), $otp)) {
            $attempts = LoginOtpState::incrementAttempts($request->session());

            if ($attempts >= LoginOtpState::MAX_ATTEMPTS) {
                LoginOtpState::clear($request->session());

                return redirect('/login')->with('status', 'otp-too-many-attempts');
            }

            throw ValidationException::withMessages([
                'otp' => __('Kode OTP tidak valid.'),
            ]);
        }

        $remember = LoginOtpState::remember($request->session());

        LoginOtpState::clear($request->session());
        Auth::login($user, $remember);
        $request->session()->regenerate();

        return redirect()->intended(config('fortify.home'));
    }

    public function resend(Request $request): RedirectResponse
    {
        $user = $this->pendingUser($request);
        if (! $user) {
            return redirect('/login');
        }

        if (LoginOtpState::resendAvailableIn($request->session()) > 0) {
            throw ValidationException::withMessages([
                'otp' => __('Tunggu beberapa saat sebelum kirim ulang OTP.'),
            ]);
        }

        $code = LoginOtpState::issue(
            $request->session(),
            $user,
            LoginOtpState::remember($request->session()),
        );

        try {
            Mail::to($user->email)->send(
                new LoginOtpMail(
                    user: $user,
                    code: $code,
                    expiresInMinutes: (int) ceil(LoginOtpState::TTL_SECONDS / 60),
                ),
            );
        } catch (Throwable $exception) {
            LoginOtpState::clear($request->session());

            throw ValidationException::withMessages([
                'otp' => __('Gagal mengirim ulang OTP. Silakan login lagi.'),
            ]);
        }

        return back()->with('status', 'otp-resent');
    }

    private function pendingUser(Request $request): ?User
    {
        $userId = LoginOtpState::pendingUserId($request->session());
        if (! $userId) {
            return null;
        }

        $user = User::find($userId);
        if (! $user) {
            LoginOtpState::clear($request->session());
        }

        return $user;
    }

    private function maskEmail(string $email): string
    {
        [$name, $domain] = array_pad(explode('@', $email, 2), 2, '');
        if ($domain === '') {
            return $email;
        }

        if (strlen($name) <= 2) {
            $maskedName = substr($name, 0, 1).'*';
        } else {
            $maskedName = substr($name, 0, 2).str_repeat('*', max(1, strlen($name) - 2));
        }

        return $maskedName.'@'.$domain;
    }
}
