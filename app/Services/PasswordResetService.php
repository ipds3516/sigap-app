<?php

namespace App\Services;

use App\Mail\PasswordResetLinkMail;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PasswordResetService
{
    private const TOKEN_EXPIRES_MINUTES = 60;

    private const RESEND_COOLDOWN_SECONDS = 60;

    /**
     * Get remaining cooldown seconds before another reset link can be requested.
     */
    public function getCooldownSeconds(User $user): int
    {
        $expiresAt = Cache::get($this->cooldownCacheKey($user));
        if (! is_int($expiresAt)) {
            return 0;
        }

        return max(0, $expiresAt - now()->getTimestamp());
    }

    /**
     * Send a password reset link if the email exists and is verified.
     *
     * @return array{success: bool, message: string, status: int, retry_after?: int}
     *
     * @throws ValidationException
     */
    public function sendResetLink(string $email): array
    {
        $normalizedEmail = strtolower(trim($email));

        /** @var User|null $user */
        $user = User::query()->where('email', $normalizedEmail)->first();

        if ($user === null) {
            throw ValidationException::withMessages([
                'email' => ['Alamat email tidak terdaftar pada sistem.'],
            ]);
        }

        if ($user->email_verified_at === null) {
            throw ValidationException::withMessages([
                'email' => ['Email ini belum terverifikasi. Lupa kata sandi hanya tersedia untuk email yang sudah terverifikasi.'],
            ]);
        }

        $remaining = $this->getCooldownSeconds($user);
        if ($remaining > 0) {
            return [
                'success' => false,
                'message' => "Tunggu {$remaining} detik sebelum meminta link reset baru.",
                'status' => 429,
                'retry_after' => $remaining,
            ];
        }

        $plainToken = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $normalizedEmail],
            [
                'token' => Hash::make($plainToken),
                'created_at' => now(),
            ],
        );

        $resetUrl = url('/reset-password?'.http_build_query([
            'token' => $plainToken,
            'email' => $user->email,
        ]));

        Mail::to($user->email)->queue(new PasswordResetLinkMail(
            recipientName: $user->name,
            resetUrl: $resetUrl,
            expiresInMinutes: self::TOKEN_EXPIRES_MINUTES,
        ));

        $cooldown = self::RESEND_COOLDOWN_SECONDS;
        Cache::put(
            $this->cooldownCacheKey($user),
            now()->addSeconds($cooldown)->getTimestamp(),
            $cooldown,
        );

        return [
            'success' => true,
            'message' => "Link reset kata sandi telah dikirim ke {$user->email}.",
            'status' => 200,
            'retry_after' => $cooldown,
        ];
    }

    /**
     * Verify the reset token and update the user's password, revoking all active sessions.
     *
     * @throws ValidationException
     */
    public function resetPassword(string $email, string $token, string $newPassword): void
    {
        $normalizedEmail = strtolower(trim($email));

        /** @var User|null $user */
        $user = User::query()->where('email', $normalizedEmail)->first();

        if ($user === null || $user->email_verified_at === null) {
            throw ValidationException::withMessages([
                'email' => ['Alamat email tidak valid atau belum terverifikasi.'],
            ]);
        }

        $record = DB::table('password_reset_tokens')
            ->where('email', $normalizedEmail)
            ->first();

        if ($record === null || $record->created_at === null) {
            throw ValidationException::withMessages([
                'token' => ['Link reset kata sandi tidak valid atau sudah digunakan.'],
            ]);
        }

        $createdAt = Carbon::parse($record->created_at);
        if ($createdAt->addMinutes(self::TOKEN_EXPIRES_MINUTES)->isPast()) {
            DB::table('password_reset_tokens')
                ->where('email', $normalizedEmail)
                ->delete();

            throw ValidationException::withMessages([
                'token' => ['Link reset kata sandi sudah kedaluwarsa. Silakan minta link baru.'],
            ]);
        }

        if (! Hash::check($token, (string) $record->token)) {
            throw ValidationException::withMessages([
                'token' => ['Link reset kata sandi tidak valid.'],
            ]);
        }

        $user->forceFill([
            'password' => $newPassword,
            'remember_token' => Str::random(60),
        ])->save();

        DB::table('password_reset_tokens')
            ->where('email', $normalizedEmail)
            ->delete();

        DB::table('sessions')
            ->where('user_id', $user->id)
            ->delete();
    }

    private function cooldownCacheKey(User $user): string
    {
        return "password_reset_cooldown:{$user->id}";
    }
}
