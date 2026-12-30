<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PasswordResetService
{
    public function __construct(
        private readonly EmailOtpService $emailOtpService,
    ) {}

    /**
     * Send a 6-digit password reset OTP if the email exists and is verified.
     *
     * @return array{success: bool, message: string, status: int, retry_after?: int}
     *
     * @throws ValidationException
     */
    public function sendResetOtp(string $email): array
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

        return $this->emailOtpService->issueOtp($user, $user->email, 'reset_password');
    }

    /**
     * Verify the 6-digit OTP and reset the user's password, revoking all active sessions.
     *
     * @throws ValidationException
     */
    public function resetPassword(string $email, string $code, string $newPassword): void
    {
        $normalizedEmail = strtolower(trim($email));

        /** @var User|null $user */
        $user = User::query()->where('email', $normalizedEmail)->first();

        if ($user === null || $user->email_verified_at === null) {
            throw ValidationException::withMessages([
                'email' => ['Alamat email tidak valid atau belum terverifikasi.'],
            ]);
        }

        $this->emailOtpService->verifyOtp($user, $user->email, 'reset_password', $code);

        $user->forceFill([
            'password' => $newPassword,
            'remember_token' => Str::random(60),
        ])->save();

        DB::table('sessions')
            ->where('user_id', $user->id)
            ->delete();
    }
}
