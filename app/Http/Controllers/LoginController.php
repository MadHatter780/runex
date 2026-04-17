<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class LoginController extends Controller
{
    private const LOGIN_CAPTCHA_SESSION_KEY = 'login_captcha';

    private const LOGIN_CAPTCHA_PREVIOUS_SESSION_KEY = 'login_captcha_previous';

    private const LOGIN_CAPTCHA_ISSUED_AT_SESSION_KEY = 'login_captcha_issued_at';

    private const LOGIN_CAPTCHA_TTL_SECONDS = 30;

    public function index(Request $request)
    {
        return Inertia::render('login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'canRegister' => Features::enabled(Features::registration()),
            'status' => $request->session()->get('status'),
        ]);
    }

    public function captcha(Request $request): JsonResponse
    {
        $captchaChallenge = $this->generateCaptchaChallenge();
        $currentCaptcha = (string) $request->session()->get(self::LOGIN_CAPTCHA_SESSION_KEY, '');
        if ($currentCaptcha !== '') {
            $request->session()->put(self::LOGIN_CAPTCHA_PREVIOUS_SESSION_KEY, $currentCaptcha);
        } else {
            $request->session()->forget(self::LOGIN_CAPTCHA_PREVIOUS_SESSION_KEY);
        }
        $request->session()->put(self::LOGIN_CAPTCHA_SESSION_KEY, $captchaChallenge);
        $request->session()->put(self::LOGIN_CAPTCHA_ISSUED_AT_SESSION_KEY, now()->timestamp);

        if ($this->isCaptchaDebugEnabled()) {
            Log::debug('[CAPTCHA_DEBUG] refresh_captcha', [
                'session_id' => $request->session()->getId(),
                'ip' => $request->ip(),
                'user_agent' => (string) $request->userAgent(),
                'previous_captcha' => $this->maskCaptcha($currentCaptcha),
                'new_captcha' => $this->maskCaptcha($captchaChallenge),
                'ttl_seconds' => self::LOGIN_CAPTCHA_TTL_SECONDS,
            ]);
        }

        return response()->json([
            'captchaChallenge' => $captchaChallenge,
            'expiresIn' => self::LOGIN_CAPTCHA_TTL_SECONDS,
        ])->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache')
            ->header('Expires', '0');
    }

    private function generateCaptchaChallenge(int $length = 8): string
    {
        $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $maxIndex = strlen($chars) - 1;
        $challenge = '';

        for ($i = 0; $i < $length; $i++) {
            $challenge .= $chars[random_int(0, $maxIndex)];
        }

        return $challenge;
    }

    private function isCaptchaDebugEnabled(): bool
    {
        return (bool) config('app.login_captcha_debug', false);
    }

    private function maskCaptcha(string $value): string
    {
        if ($value === '') {
            return '';
        }

        $length = strlen($value);
        if ($length <= 2) {
            return str_repeat('*', $length);
        }

        return substr($value, 0, 2).str_repeat('*', max(0, $length - 4)).substr($value, -2);
    }
}
