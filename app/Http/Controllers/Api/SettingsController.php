<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuthService;
use App\Services\SessionManagementService;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;

class SettingsController extends Controller
{
    public function __construct(
        private readonly SettingsService $settingsService,
        private readonly SessionManagementService $sessionManagementService,
        private readonly AuthService $authService,
    ) {}

    /**
     * Update user profile and WhatsApp morning reminder preferences.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'regex:/^(08|628|\+628)[0-9]{7,13}$/'],
            'whatsapp_notifications_enabled' => ['required', 'boolean'],
            'daily_summary_time' => ['required', 'date_format:H:i'],
        ], [
            'phone_number.regex' => 'Format nomor WhatsApp harus diawali 08 atau 628 (contoh: 081234567890).',
            'daily_summary_time.date_format' => 'Format jam pengingat harus HH:MM (contoh: 06:30).',
        ]);

        $updatedUser = $this->settingsService->updateProfile($user, $validated);

        return response()->json([
            'message' => 'Pengaturan profil & pengingat WhatsApp berhasil disimpan.',
            'user' => $this->authService->formatUser($updatedUser),
        ]);
    }

    /**
     * Send a test WhatsApp message via Fonnte to verify configuration.
     */
    public function testWhatsapp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $result = $this->settingsService->sendTestWhatsapp($user);

        $payload = [
            'message' => $result['message'],
        ];

        if (isset($result['retry_after'])) {
            $payload['retry_after'] = $result['retry_after'];
        }

        return response()->json($payload, $result['status']);
    }

    /**
     * Update the authenticated user's password.
     */
    public function updatePassword(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
        ], [
            'current_password.required' => 'Kata sandi saat ini wajib diisi.',
            'current_password.current_password' => 'Kata sandi saat ini tidak sesuai.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        $currentSessionId = $request->hasSession() ? $request->session()->getId() : '';
        $this->settingsService->updatePassword($user, (string) $validated['password'], $currentSessionId);

        return response()->json([
            'message' => 'Kata sandi berhasil diperbarui.',
        ]);
    }

    /**
     * List active browser sessions for the authenticated user.
     */
    public function sessions(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $currentSessionId = $request->hasSession() ? $request->session()->getId() : '';

        return response()->json([
            'data' => $this->sessionManagementService->listActiveSessions($user, $currentSessionId),
        ]);
    }

    /**
     * Revoke a specific session owned by the authenticated user (except current session).
     */
    public function revokeSession(Request $request, string $sessionId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $currentSessionId = $request->hasSession() ? $request->session()->getId() : '';

        $result = $this->sessionManagementService->revokeSession($user, $sessionId, $currentSessionId);

        return response()->json([
            'message' => $result['message'],
        ], $result['status']);
    }

    /**
     * Log out all other browser sessions after verifying the current password.
     */
    public function logoutOtherSessions(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'password' => ['required', 'string', 'current_password'],
        ], [
            'password.required' => 'Kata sandi wajib diisi untuk konfirmasi.',
            'password.current_password' => 'Kata sandi yang Anda masukkan tidak sesuai.',
        ]);

        $currentSessionId = $request->hasSession() ? $request->session()->getId() : '';
        $this->sessionManagementService->logoutOtherDevices($user, (string) $validated['password'], $currentSessionId);

        return response()->json([
            'message' => 'Semua perangkat lain berhasil dikeluarkan.',
        ]);
    }
}
