<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ScheduleResource;
use App\Models\NotificationLog;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class DashboardController extends Controller
{
    /**
     * Return comprehensive executive dashboard data from a single endpoint.
     */
    public function summary(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $now = Carbon::now('Asia/Jakarta');
        Carbon::setLocale('id');

        $currentTime = $now->format('H:i');

        /** @var Collection<int, Schedule> $activeSchedules */
        $activeSchedules = $user->schedules()
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get();

        $totalSchedules = $user->schedules()->count();
        $todaySchedules = $activeSchedules
            ->filter(fn (Schedule $schedule): bool => $schedule->occursOn($now))
            ->values();

        $nextSchedule = $todaySchedules->first(
            fn (Schedule $schedule): bool => substr((string) $schedule->start_time, 0, 5) >= $currentTime
        );

        $upcomingDays = [];
        $tomorrowCount = 0;
        $weekCount = 0;

        for ($offset = 1; $offset <= 7; $offset++) {
            $date = $now->copy()->addDays($offset);
            $daySchedules = $activeSchedules
                ->filter(fn (Schedule $schedule): bool => $schedule->occursOn($date))
                ->values();

            $dayCount = $daySchedules->count();
            $weekCount += $dayCount;

            if ($offset === 1) {
                $tomorrowCount = $dayCount;
            }

            if ($offset <= 3) {
                $upcomingDays[] = [
                    'date' => $date->toDateString(),
                    'label' => $offset === 1
                        ? 'Besok · '.$date->translatedFormat('l, d M')
                        : $date->translatedFormat('l, d M'),
                    'count' => $dayCount,
                    'schedules' => ScheduleResource::collection($daySchedules)->resolve($request),
                ];
            }
        }

        $categories = ['rapat', 'kunjungan', 'apel', 'koordinasi', 'lainnya'];
        $categoryBreakdown = [];
        foreach ($categories as $category) {
            $categoryBreakdown[$category] = $activeSchedules
                ->where('category', $category)
                ->count();
        }

        /** @var NotificationLog|null $todayLog */
        $todayLog = $user->notificationLogs()
            ->where('message_type', 'daily_summary')
            ->whereDate('scheduled_for_date', $now->toDateString())
            ->latest('id')
            ->first();

        $totalSentThisMonth = $user->notificationLogs()
            ->where('status', 'sent')
            ->whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->count();

        $totalFailedThisMonth = $user->notificationLogs()
            ->where('status', 'failed')
            ->whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->count();

        $recentLogs = $user->notificationLogs()
            ->latest('created_at')
            ->limit(4)
            ->get();

        return response()->json([
            'greeting' => $this->resolveGreeting((int) $now->format('G')),
            'current_time_wib' => $currentTime,
            'today_label' => $now->translatedFormat('l, d F Y'),
            'today_date' => $now->toDateString(),
            'user_name' => $user->name,
            'user_title' => $user->title,
            'daily_summary_time' => substr((string) $user->daily_summary_time, 0, 5),
            'whatsapp_notifications_enabled' => $user->whatsapp_notifications_enabled,
            'stats' => [
                'today_count' => $todaySchedules->count(),
                'tomorrow_count' => $tomorrowCount,
                'week_count' => $weekCount,
                'active_count' => $activeSchedules->count(),
                'total_count' => $totalSchedules,
                'sent_this_month' => $totalSentThisMonth,
                'failed_this_month' => $totalFailedThisMonth,
                'today_reminder_status' => $todayLog !== null ? $todayLog->status : 'pending',
                'today_reminder_sent_at' => $todayLog?->sent_at?->setTimezone('Asia/Jakarta')->format('H:i'),
            ],
            'next_schedule' => $nextSchedule !== null
                ? (new ScheduleResource($nextSchedule))->resolve($request)
                : null,
            'today_schedules' => ScheduleResource::collection($todaySchedules)->resolve($request),
            'upcoming_days' => $upcomingDays,
            'category_breakdown' => $categoryBreakdown,
            'recent_logs' => $recentLogs->map(static function (NotificationLog $log): array {
                return [
                    'id' => $log->id,
                    'recipient_phone' => $log->recipient_phone,
                    'message_type' => $log->message_type,
                    'message_body' => $log->message_body,
                    'status' => $log->status,
                    'provider_response' => $log->provider_response,
                    'scheduled_for_date' => $log->scheduled_for_date?->toDateString(),
                    'sent_at' => $log->sent_at?->setTimezone('Asia/Jakarta')->format('d M Y H:i'),
                    'created_at' => $log->created_at?->setTimezone('Asia/Jakarta')->format('d M Y H:i'),
                ];
            })->values()->all(),
        ]);
    }

    private function resolveGreeting(int $hour): string
    {
        if ($hour >= 4 && $hour < 11) {
            return 'Selamat Pagi';
        }

        if ($hour >= 11 && $hour < 15) {
            return 'Selamat Siang';
        }

        if ($hour >= 15 && $hour < 18) {
            return 'Selamat Sore';
        }

        return 'Selamat Malam';
    }
}
