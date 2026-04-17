<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Contracts\Session\Session;

class LoginOtpState
{
    public const PENDING_USER_ID_SESSION_KEY = 'login_otp.pending_user_id';

    public const CODE_HASH_SESSION_KEY = 'login_otp.code_hash';

    public const EXPIRES_AT_SESSION_KEY = 'login_otp.expires_at';

    public const REMEMBER_SESSION_KEY = 'login_otp.remember';

    public const ATTEMPTS_SESSION_KEY = 'login_otp.attempts';

    public const LAST_SENT_AT_SESSION_KEY = 'login_otp.last_sent_at';

    public const TTL_SECONDS = 300;

    public const MAX_ATTEMPTS = 5;

    public const RESEND_COOLDOWN_SECONDS = 30;

    public static function issue(Session $session, User $user, bool $remember): string
    {
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        $session->put(self::PENDING_USER_ID_SESSION_KEY, $user->getKey());
        $session->put(self::CODE_HASH_SESSION_KEY, hash('sha256', $code));
        $session->put(self::EXPIRES_AT_SESSION_KEY, now()->addSeconds(self::TTL_SECONDS)->timestamp);
        $session->put(self::REMEMBER_SESSION_KEY, $remember);
        $session->put(self::ATTEMPTS_SESSION_KEY, 0);
        $session->put(self::LAST_SENT_AT_SESSION_KEY, now()->timestamp);

        return $code;
    }

    public static function clear(Session $session): void
    {
        $session->forget([
            self::PENDING_USER_ID_SESSION_KEY,
            self::CODE_HASH_SESSION_KEY,
            self::EXPIRES_AT_SESSION_KEY,
            self::REMEMBER_SESSION_KEY,
            self::ATTEMPTS_SESSION_KEY,
            self::LAST_SENT_AT_SESSION_KEY,
        ]);
    }

    public static function pendingUserId(Session $session): ?int
    {
        $userId = $session->get(self::PENDING_USER_ID_SESSION_KEY);

        return is_numeric($userId) ? (int) $userId : null;
    }

    public static function hasPending(Session $session): bool
    {
        return self::pendingUserId($session) !== null
            && $session->has(self::CODE_HASH_SESSION_KEY)
            && $session->has(self::EXPIRES_AT_SESSION_KEY);
    }

    public static function remember(Session $session): bool
    {
        return (bool) $session->get(self::REMEMBER_SESSION_KEY, false);
    }

    public static function remainingSeconds(Session $session): int
    {
        $expiresAt = (int) $session->get(self::EXPIRES_AT_SESSION_KEY, 0);

        return max(0, $expiresAt - now()->timestamp);
    }

    public static function resendAvailableIn(Session $session): int
    {
        $lastSentAt = (int) $session->get(self::LAST_SENT_AT_SESSION_KEY, 0);

        return max(0, ($lastSentAt + self::RESEND_COOLDOWN_SECONDS) - now()->timestamp);
    }

    public static function isExpired(Session $session): bool
    {
        return self::remainingSeconds($session) <= 0;
    }

    public static function matches(Session $session, string $code): bool
    {
        $expectedHash = (string) $session->get(self::CODE_HASH_SESSION_KEY, '');

        return $expectedHash !== '' && hash_equals($expectedHash, hash('sha256', $code));
    }

    public static function incrementAttempts(Session $session): int
    {
        $attempts = (int) $session->get(self::ATTEMPTS_SESSION_KEY, 0) + 1;
        $session->put(self::ATTEMPTS_SESSION_KEY, $attempts);

        return $attempts;
    }
}
