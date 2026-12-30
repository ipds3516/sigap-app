<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(
        private readonly SettingsService $settingsService,
        private readonly EmailOtpService $emailOtpService,
    ) {}

    /**
     * Attempt to authenticate a user via Sanctum stateful session.
     *
     * @throws ValidationException
     */
    public function attemptLogin(Request $request, string $username, string $password, bool $remember): User
    {
        if (! Auth::attempt([
            'username' => $username,
            'password' => $password,
        ], $remember)) {
            throw ValidationException::withMessages([
                'username' => ['Username atau kata sandi yang Anda masukkan tidak sesuai.'],
            ]);
        }

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        /** @var User $user */
        $user = $request->user();

        return $user;
    }

    /**
     * Log the user out and invalidate the current session and CSRF token.
     */
    public function logout(Request $request): void
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
    }

    /**
     * Format a User model into a safe public API array.
     *
     * @return array<string, mixed>
     */
    public function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'title' => $user->title,
            'email' => $user->email,
            'email_verified' => $user->email_verified_at !== null,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'phone_number' => $user->phone_number,
            'whatsapp_notifications_enabled' => $user->whatsapp_notifications_enabled,
            'daily_summary_time' => substr((string) $user->daily_summary_time, 0, 5),
            'whatsapp_test_cooldown_seconds' => $this->settingsService->getWhatsappTestCooldownSeconds($user),
            'email_verification_cooldown_seconds' => $this->emailOtpService->getResendCooldownSeconds($user, 'verify_email'),
            'email_change_cooldown_seconds' => $this->emailOtpService->getResendCooldownSeconds($user, 'change_email'),
        ];
    }
}
