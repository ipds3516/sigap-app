<?php

namespace App\Services;

use App\Models\NotificationLog;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class SettingsService
{
    private const WHATSAPP_TEST_COOLDOWN_SECONDS = 60;

    public function __construct(
        private readonly FonnteService $fonnteService,
        private readonly DailyReminderService $dailyReminderService,
    ) {}

    /**
     * Update user profile and WhatsApp reminder preferences.
     *
     * @param  array<string, mixed>  $validated
     */
    public function updateProfile(User $user, array $validated): User
    {
        $normalizedPhone = isset($validated['phone_number']) && $validated['phone_number'] !== ''
            ? $this->fonnteService->normalizePhone((string) $validated['phone_number'])
            : null;

        $user->update([
            'name' => (string) $validated['name'],
            'title' => (string) $validated['title'],
            'phone_number' => $normalizedPhone,
            'whatsapp_notifications_enabled' => (bool) $validated['whatsapp_notifications_enabled'],
            'daily_summary_time' => $validated['daily_summary_time'].':00',
        ]);

        return $user->fresh() ?? $user;
    }

    /**
     * Get remaining cooldown seconds before the user can send another test WhatsApp message.
     */
    public function getWhatsappTestCooldownSeconds(User $user): int
    {
        $expiresAt = Cache::get($this->whatsappTestCooldownCacheKey($user));
        if (! is_int($expiresAt)) {
            return 0;
        }

        return max(0, $expiresAt - now()->getTimestamp());
    }

    /**
     * Send a test WhatsApp message via Fonnte and log the result.
     *
     * @return array{success: bool, message: string, status: int, retry_after?: int}
     */
    public function sendTestWhatsapp(User $user): array
    {
        $remainingSeconds = $this->getWhatsappTestCooldownSeconds($user);
        if ($remainingSeconds > 0) {
            return [
                'success' => false,
                'message' => "Tunggu {$remainingSeconds} detik sebelum mengirim pesan uji coba lagi.",
                'status' => 429,
                'retry_after' => $remainingSeconds,
            ];
        }

        if ($user->phone_number === null || trim($user->phone_number) === '') {
            return [
                'success' => false,
                'message' => 'Nomor WhatsApp belum diisi. Silakan simpan nomor WhatsApp terlebih dahulu.',
                'status' => 422,
            ];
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
            return [
                'success' => false,
                'message' => $result['error'] ?? 'Gagal mengirim pesan uji coba WhatsApp.',
                'status' => 422,
            ];
        }

        $cooldownSeconds = self::WHATSAPP_TEST_COOLDOWN_SECONDS;
        Cache::put(
            $this->whatsappTestCooldownCacheKey($user),
            now()->addSeconds($cooldownSeconds)->getTimestamp(),
            $cooldownSeconds,
        );

        return [
            'success' => true,
            'message' => 'Pesan uji coba WhatsApp berhasil dikirim ke '.$user->phone_number.'.',
            'status' => 200,
            'retry_after' => $cooldownSeconds,
        ];
    }

    private function whatsappTestCooldownCacheKey(User $user): string
    {
        return "whatsapp_test_cooldown:{$user->id}";
    }

    /**
     * Update the user's password and clear other browser sessions.
     */
    public function updatePassword(User $user, string $newPassword, string $currentSessionId): void
    {
        $user->update([
            'password' => $newPassword,
        ]);

        DB::table('sessions')
            ->where('user_id', $user->id)
            ->when($currentSessionId !== '', fn ($query) => $query->where('id', '!=', $currentSessionId))
            ->delete();
    }
}
