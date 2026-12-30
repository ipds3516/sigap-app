<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NotificationLog;
use App\Models\User;
use App\Services\DailyReminderService;
use App\Services\FonnteService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use stdClass;

class SettingsController extends Controller
{
    public function __construct(
        private readonly FonnteService $fonnteService,
        private readonly DailyReminderService $dailyReminderService,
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

        $normalizedPhone = isset($validated['phone_number']) && $validated['phone_number'] !== ''
            ? $this->fonnteService->normalizePhone((string) $validated['phone_number'])
            : null;

        $user->update([
            'name' => $validated['name'],
            'title' => $validated['title'],
            'phone_number' => $normalizedPhone,
            'whatsapp_notifications_enabled' => (bool) $validated['whatsapp_notifications_enabled'],
            'daily_summary_time' => $validated['daily_summary_time'].':00',
        ]);

        return response()->json([
            'message' => 'Pengaturan profil & pengingat WhatsApp berhasil disimpan.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'title' => $user->title,
                'email' => $user->email,
                'phone_number' => $user->phone_number,
                'whatsapp_notifications_enabled' => $user->whatsapp_notifications_enabled,
                'daily_summary_time' => substr((string) $user->daily_summary_time, 0, 5),
            ],
        ]);
    }

    /**
     * Send a test WhatsApp message via Fonnte to verify configuration.
     */
    public function testWhatsapp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->phone_number === null || trim($user->phone_number) === '') {
            return response()->json([
                'message' => 'Nomor WhatsApp belum diisi. Silakan simpan nomor WhatsApp terlebih dahulu.',
            ], 422);
        }

        $today = Carbon::now('Asia/Jakarta');
        $schedules = $this->dailyReminderService->getSchedulesForDate($user, $today);

        $appUrl = config('app.url');
        $dashboardUrl = rtrim(is_string($appUrl) ? $appUrl : 'http://localhost', '/').'/dashboard';

        $message = $schedules->isNotEmpty()
            ? $this->dailyReminderService->formatDailyMessage($user, $today, $schedules)
            : "Assalamu'alaikum / Selamat Pagi, *{$user->name}*.\n\nIni adalah pesan uji coba dari *SIGAP — BPS Kabupaten Mojokerto*. Pengaturan WhatsApp Fonnte Anda sudah terhubung dengan baik.\n\nSelengkapnya dapat dilihat di: {$dashboardUrl}";

        $result = $this->fonnteService->sendMessage($user->phone_number, $message);

        NotificationLog::query()->create([
            'user_id' => $user->id,
            'recipient_phone' => $this->fonnteService->normalizePhone($user->phone_number),
            'message_type' => 'test',
            'message_body' => $message,
            'status' => $result['success'] ? 'sent' : 'failed',
            'provider_response' => $result['response'],
            'scheduled_for_date' => null,
            'sent_at' => $result['success'] ? now() : null,
        ]);

        if (! $result['success']) {
            return response()->json([
                'message' => $result['error'] ?? 'Gagal mengirim pesan uji coba WhatsApp.',
            ], 422);
        }

        return response()->json([
            'message' => 'Pesan uji coba WhatsApp berhasil dikirim ke '.$user->phone_number.'.',
        ]);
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

        $user->update([
            'password' => (string) $validated['password'],
        ]);

        $currentSessionId = $request->hasSession() ? $request->session()->getId() : '';
        DB::table('sessions')
            ->where('user_id', $user->id)
            ->when($currentSessionId !== '', fn ($query) => $query->where('id', '!=', $currentSessionId))
            ->delete();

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

        $records = DB::table('sessions')
            ->where('user_id', $user->id)
            ->orderByDesc('last_activity')
            ->get();

        $sessions = $records->map(function (stdClass $session) use ($currentSessionId): array {
            $agent = $this->parseUserAgent((string) ($session->user_agent ?? ''));
            $lastActivity = Carbon::createFromTimestamp((int) $session->last_activity, 'Asia/Jakarta');

            return [
                'id' => (string) $session->id,
                'ip_address' => (string) ($session->ip_address ?? '-'),
                'device_type' => $agent['device_type'],
                'platform' => $agent['platform'],
                'browser' => $agent['browser'],
                'is_current_device' => (string) $session->id === $currentSessionId,
                'last_active' => $lastActivity->format('d M Y H:i').' WIB',
            ];
        })->values();

        return response()->json([
            'data' => $sessions,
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

        if ($sessionId === $currentSessionId) {
            return response()->json([
                'message' => 'Gunakan tombol Keluar untuk mengakhiri sesi perangkat ini.',
            ], 422);
        }

        $deleted = DB::table('sessions')
            ->where('id', $sessionId)
            ->where('user_id', $user->id)
            ->delete();

        if ($deleted === 0) {
            return response()->json([
                'message' => 'Sesi tidak ditemukan.',
            ], 404);
        }

        // Invalidate remember-me cookies so the revoked device cannot silently re-authenticate.
        $user->setRememberToken(Str::random(60));
        $user->save();

        return response()->json([
            'message' => 'Sesi perangkat berhasil dikeluarkan.',
        ]);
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

        Auth::guard('web')->logoutOtherDevices((string) $validated['password']);

        $currentSessionId = $request->hasSession() ? $request->session()->getId() : '';
        DB::table('sessions')
            ->where('user_id', $user->id)
            ->when($currentSessionId !== '', fn ($query) => $query->where('id', '!=', $currentSessionId))
            ->delete();

        return response()->json([
            'message' => 'Semua perangkat lain berhasil dikeluarkan.',
        ]);
    }

    /**
     * Parse basic browser, OS, and device type from a User-Agent string.
     *
     * @return array{device_type: string, platform: string, browser: string}
     */
    private function parseUserAgent(string $userAgent): array
    {
        $isMobile = (bool) preg_match('/Mobile|Android|iPhone|iPad|iPod/i', $userAgent);

        $platform = match (true) {
            str_contains($userAgent, 'Windows') => 'Windows',
            str_contains($userAgent, 'Macintosh') || str_contains($userAgent, 'Mac OS') => 'macOS',
            str_contains($userAgent, 'Android') => 'Android',
            str_contains($userAgent, 'iPhone') || str_contains($userAgent, 'iPad') => 'iOS',
            str_contains($userAgent, 'Linux') => 'Linux',
            default => 'Tidak diketahui',
        };

        $browser = match (true) {
            str_contains($userAgent, 'Edg/') => 'Microsoft Edge',
            str_contains($userAgent, 'Chrome/') => 'Google Chrome',
            str_contains($userAgent, 'Firefox/') => 'Mozilla Firefox',
            str_contains($userAgent, 'Safari/') => 'Safari',
            default => 'Browser Lainnya',
        };

        return [
            'device_type' => $isMobile ? 'mobile' : 'desktop',
            'platform' => $platform,
            'browser' => $browser,
        ];
    }
}
