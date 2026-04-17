<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\LogoutResponse;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LogoutResponse as LogoutResponseContract;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    private const LOGIN_CAPTCHA_SESSION_KEY = 'login_captcha';

    private const LOGIN_CAPTCHA_PREVIOUS_SESSION_KEY = 'login_captcha_previous';

    private const LOGIN_CAPTCHA_ISSUED_AT_SESSION_KEY = 'login_captcha_issued_at';

    private const LOGIN_CAPTCHA_TTL_SECONDS = 30;

    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(LogoutResponseContract::class, LogoutResponse::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureAuthentication();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure custom Fortify authentication with captcha validation.
     */
    private function configureAuthentication(): void
    {
        Fortify::authenticateUsing(function (Request $request) {
            $usernameField = Fortify::username();

            $request->validate([
                $usernameField => ['required', 'string'],
                'password' => ['required', 'string'],
                'captcha' => ['required', 'string', 'size:8', 'regex:/^[A-Z0-9]{8}$/'],
            ]);

            $expectedCaptcha = (string) $request->session()->get(self::LOGIN_CAPTCHA_SESSION_KEY, '');
            $previousCaptcha = (string) $request->session()->get(self::LOGIN_CAPTCHA_PREVIOUS_SESSION_KEY, '');
            $captchaInput = strtoupper((string) $request->input('captcha'));
            $captchaMatches =
                ($expectedCaptcha !== '' && hash_equals($expectedCaptcha, $captchaInput)) ||
                ($previousCaptcha !== '' && hash_equals($previousCaptcha, $captchaInput));

            if ($this->isCaptchaDebugEnabled()) {
                Log::debug('[CAPTCHA_DEBUG] verify_captcha_attempt', [
                    'session_id' => $request->session()->getId(),
                    'ip' => $request->ip(),
                    'user_agent' => (string) $request->userAgent(),
                    'email' => (string) $request->input($usernameField),
                    'captcha_input' => $this->maskCaptcha($captchaInput),
                    'expected_captcha' => $this->maskCaptcha($expectedCaptcha),
                    'previous_captcha' => $this->maskCaptcha($previousCaptcha),
                    'issued_at' => (int) $request->session()->get(self::LOGIN_CAPTCHA_ISSUED_AT_SESSION_KEY, 0),
                    'match' => $captchaMatches,
                ]);
            }

            if (! $captchaMatches) {
                if ($this->isCaptchaDebugEnabled()) {
                    Log::warning('[CAPTCHA_DEBUG] verify_captcha_failed', [
                        'session_id' => $request->session()->getId(),
                        'ip' => $request->ip(),
                    ]);
                }

                throw ValidationException::withMessages([
                    'captcha' => __('Captcha tidak valid, silakan coba lagi.'),
                ]);
            }

            $username = (string) $request->input($usernameField);
            if (config('fortify.lowercase_usernames')) {
                $username = Str::lower($username);
            }

            $user = User::where($usernameField, $username)->first();

            if ($user && Hash::check((string) $request->input('password'), $user->password)) {
                if ($this->isCaptchaDebugEnabled()) {
                    Log::debug('[CAPTCHA_DEBUG] verify_captcha_passed', [
                        'session_id' => $request->session()->getId(),
                        'user_id' => $user->id,
                    ]);
                }

                return $user;
            }

            throw ValidationException::withMessages([
                $usernameField => trans('auth.failed'),
            ]);
        });
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(function (Request $request) {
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
                Log::debug('[CAPTCHA_DEBUG] login_view_captcha_issued', [
                    'session_id' => $request->session()->getId(),
                    'ip' => $request->ip(),
                    'old_captcha' => $this->maskCaptcha($currentCaptcha),
                    'new_captcha' => $this->maskCaptcha($captchaChallenge),
                ]);
            }

            return Inertia::render('auth/login', [
                'canResetPassword' => Features::enabled(Features::resetPasswords()),
                'canRegister' => Features::enabled(Features::registration()),
                'status' => $request->session()->get('status'),
                'captchaChallenge' => $captchaChallenge,
                'captchaExpiresIn' => self::LOGIN_CAPTCHA_TTL_SECONDS,
            ]);
        });

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn () => Inertia::render('auth/register'));

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });
    }

    /**
     * Generate alphanumeric captcha challenge for login.
     */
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
