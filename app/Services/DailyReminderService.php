<?php

namespace App\Services;

use App\Models\NotificationLog;
use App\Models\Schedule;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Collection;

class DailyReminderService
{
    public function __construct(
        private readonly FonnteService $fonnteService,
    ) {}

    /**
     * Get all active schedules for a user that occur on the given date, sorted by start time.
     *
     * @return Collection<int, Schedule>
     */
    public function getSchedulesForDate(User $user, CarbonInterface $date): Collection
    {
        return $user->schedules()
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get()
            ->filter(fn (Schedule $schedule): bool => $schedule->occursOn($date))
            ->values();
    }

    /**
     * Build a formatted WhatsApp message summarizing the user's schedules for the date.
     *
     * @param  Collection<int, Schedule>  $schedules
     */
    public function formatDailyMessage(User $user, CarbonInterface $date, Collection $schedules): string
    {
        $hari = $date->locale('id')->translatedFormat('l, d F Y');

        $lines = [
            "Assalamu'alaikum / Selamat Pagi, *{$user->name}*.",
            "Berikut pengingat agenda kegiatan *{$user->title}* untuk hari ini:",
            "📅 *{$hari}*",
            '',
        ];

        foreach ($schedules as $index => $schedule) {
            $number = $index + 1;
            $start = substr($schedule->start_time, 0, 5);
            $timeRange = $schedule->end_time !== null
                ? "{$start} - ".substr($schedule->end_time, 0, 5).' WIB'
                : "{$start} WIB";

            $lines[] = "*{$number}. {$schedule->title}*";
            $lines[] = "   🕒 {$timeRange}";

            if ($schedule->location !== null && trim($schedule->location) !== '') {
                $lines[] = "   📍 {$schedule->location}";
            }

            $lines[] = '';
        }

        $appUrl = config('app.url');
        $dashboardUrl = rtrim(is_string($appUrl) ? $appUrl : 'http://localhost', '/').'/dashboard';

        $lines[] = "Selengkapnya dapat dilihat di: {$dashboardUrl}";
        $lines[] = '';
        $lines[] = '_Dikirim otomatis oleh Sistem SIGAP — BPS Kabupaten Mojokerto._';

        return implode("\n", $lines);
    }

    /**
     * Send daily summary WhatsApp reminder to the user for the given date (idempotent).
     */
    public function sendDailySummary(User $user, CarbonInterface $date): ?NotificationLog
    {
        if (! $user->whatsapp_notifications_enabled || $user->phone_number === null || trim($user->phone_number) === '') {
            return null;
        }

        $schedules = $this->getSchedulesForDate($user, $date);
        if ($schedules->isEmpty()) {
            return null;
        }

        $dateString = $date->toDateString();
        $message = $this->formatDailyMessage($user, $date, $schedules);

        try {
            $log = NotificationLog::query()->create([
                'user_id' => $user->id,
                'recipient_phone' => $this->fonnteService->normalizePhone($user->phone_number),
                'message_type' => 'daily_summary',
                'message_body' => $message,
                'status' => 'pending',
                'scheduled_for_date' => $dateString,
            ]);
        } catch (UniqueConstraintViolationException) {
            return null;
        }

        $result = $this->fonnteService->sendMessage($user->phone_number, $message);

        $log->update([
            'status' => $result['success'] ? 'sent' : 'failed',
            'provider_response' => $result['response'],
            'sent_at' => $result['success'] ? now() : null,
        ]);

        return $log;
    }
}
