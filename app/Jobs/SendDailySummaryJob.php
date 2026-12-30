<?php

namespace App\Jobs;

use App\Models\User;
use App\Services\DailyReminderService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Carbon;

class SendDailySummaryJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public readonly string $userId,
        public readonly string $date,
    ) {}

    public function handle(DailyReminderService $dailyReminderService): void
    {
        $user = User::query()->find($this->userId);
        if ($user === null) {
            return;
        }

        $targetDate = Carbon::parse($this->date, 'Asia/Jakarta');
        $dailyReminderService->sendDailySummary($user, $targetDate);
    }
}
