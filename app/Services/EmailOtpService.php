<?php

namespace App\Services;

use App\Mail\EmailOtpMail;
use App\Models\EmailOtp;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class EmailOtpService
{
    private const OTP_EXPIRES_MINUTES = 10;

    private const OTP_RESEND_COOLDOWN_SECONDS = 60;

    private const MAX_ATTEMPTS = 5;

    /**
     * Get remaining cooldown seconds before another OTP can be sent for the given user and purpose.
     */
    public function getResendCooldownSeconds(User $user, string $purpose): int
    {
        $expiresAt = Cache::get($this->cooldownCacheKey($user, $purpose));
        if (! is_int($expiresAt)) {
            return 0;
        }

        return max(0, $expiresAt - now()->getTimestamp());
    }

    /**
     * Issue a new 6-digit OTP, store its hash, and send it to the target email via mail.
     *
     * @return array{success: bool, message: string, status: int, retry_after?: int}
     */
    public function issueOtp(User $user, string $email, string $purpose): array
    {
        $remaining = $this->getResendCooldownSeconds($user, $purpose);
        if ($remaining > 0) {
            return [
                'success' => false,
                'message' => "Tunggu {$remaining} detik sebelum meminta kode OTP baru.",
                'status' => 429,
                'retry_after' => $remaining,
            ];
        }

        EmailOtp::query()
            ->where('user_id', $user->id)
            ->where('purpose', $purpose)
            ->delete();

        $code = (string) random_int(100000, 999999);

        EmailOtp::query()->create([
            'user_id' => $user->id,
            'email' => strtolower(trim($email)),
            'purpose' => $purpose,
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(self::OTP_EXPIRES_MINUTES),
        ]);

        Mail::to($email)->queue(new EmailOtpMail(
            recipientName: $user->name,
            code: $code,
            purpose: $purpose,
            expiresInMinutes: self::OTP_EXPIRES_MINUTES,
        ));

        $cooldown = self::OTP_RESEND_COOLDOWN_SECONDS;
        Cache::put(
            $this->cooldownCacheKey($user, $purpose),
            now()->addSeconds($cooldown)->getTimestamp(),
            $cooldown,
        );

        return [
            'success' => true,
            'message' => "Kode OTP telah dikirim ke {$email}.",
            'status' => 200,
            'retry_after' => $cooldown,
        ];
    }

    /**
     * Verify a 6-digit OTP code for a user, email, and purpose.
     *
     * @throws ValidationException
     */
    public function verifyOtp(User $user, string $email, string $purpose, string $code): void
    {
        $normalizedEmail = strtolower(trim($email));

        /** @var EmailOtp|null $otp */
        $otp = EmailOtp::query()
            ->where('user_id', $user->id)
            ->where('email', $normalizedEmail)
            ->where('purpose', $purpose)
            ->latest('created_at')
            ->first();

        if ($otp === null || $otp->expires_at->isPast()) {
            $otp?->delete();

            throw ValidationException::withMessages([
                'code' => ['Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan minta kode baru.'],
            ]);
        }

        if ($otp->attempts >= self::MAX_ATTEMPTS) {
            $otp->delete();

            throw ValidationException::withMessages([
                'code' => ['Terlalu banyak percobaan salah. Silakan minta kode OTP baru.'],
            ]);
        }

        if (! Hash::check($code, $otp->code_hash)) {
            $otp->increment('attempts');

            throw ValidationException::withMessages([
                'code' => ['Kode OTP yang Anda masukkan tidak sesuai.'],
            ]);
        }

        EmailOtp::query()
            ->where('user_id', $user->id)
            ->where('purpose', $purpose)
            ->delete();
    }

    private function cooldownCacheKey(User $user, string $purpose): string
    {
        return "email_otp_cooldown:{$user->id}:{$purpose}";
    }
}
