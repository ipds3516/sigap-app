<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use stdClass;

class SessionManagementService
{
    /**
     * List active browser sessions for the user.
     *
     * @return array<int, array<string, mixed>>
     */
    public function listActiveSessions(User $user, string $currentSessionId): array
    {
        $records = DB::table('sessions')
            ->where('user_id', $user->id)
            ->orderByDesc('last_activity')
            ->get();

        return $records->map(function (stdClass $session) use ($currentSessionId): array {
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
        })->values()->all();
    }

    /**
     * Revoke a specific session owned by the user and rotate remember_token.
     *
     * @return array{success: bool, message: string, status: int}
     */
    public function revokeSession(User $user, string $sessionId, string $currentSessionId): array
    {
        if ($sessionId === $currentSessionId) {
            return [
                'success' => false,
                'message' => 'Gunakan tombol Keluar untuk mengakhiri sesi perangkat ini.',
                'status' => 422,
            ];
        }

        $deleted = DB::table('sessions')
            ->where('id', $sessionId)
            ->where('user_id', $user->id)
            ->delete();

        if ($deleted === 0) {
            return [
                'success' => false,
                'message' => 'Sesi tidak ditemukan.',
                'status' => 404,
            ];
        }

        // Invalidate remember-me cookies so the revoked device cannot silently re-authenticate.
        $user->setRememberToken(Str::random(60));
        $user->save();

        return [
            'success' => true,
            'message' => 'Sesi perangkat berhasil dikeluarkan.',
            'status' => 200,
        ];
    }

    /**
     * Log out all other browser devices after password verification.
     */
    public function logoutOtherDevices(User $user, string $password, string $currentSessionId): void
    {
        Auth::guard('web')->logoutOtherDevices($password);

        DB::table('sessions')
            ->where('user_id', $user->id)
            ->when($currentSessionId !== '', fn ($query) => $query->where('id', '!=', $currentSessionId))
            ->delete();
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
