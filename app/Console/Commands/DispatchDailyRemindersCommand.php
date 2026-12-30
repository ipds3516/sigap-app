<?php

namespace App\Console\Commands;

use App\Jobs\SendDailySummaryJob;
use App\Models\NotificationLog;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class DispatchDailyRemindersCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'reminders:dispatch';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Dispatch daily WhatsApp summary reminders for users whose configured reminder time has arrived';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $now = Carbon::now('Asia/Jakarta');
        $today = $now->toDateString();
        $currentTime = $now->format('H:i:00');

        $users = User::query()
            ->where('whatsapp_notifications_enabled', true)
            ->whereNotNull('phone_number')
            ->where('phone_number', '!=', '')
            ->where('daily_summary_time', '<=', $currentTime)
            ->get();

        $dispatched = 0;

        foreach ($users as $user) {
            $alreadyProcessed = NotificationLog::query()
                ->where('user_id', $user->id)
                ->where('message_type', 'daily_summary')
                ->whereDate('scheduled_for_date', $today)
                ->exists();

            if ($alreadyProcessed) {
                continue;
            }

            SendDailySummaryJob::dispatch($user->id, $today);
            $dispatched++;
        }

        $this->info("Dispatched {$dispatched} daily reminder job(s).");

        return self::SUCCESS;
    }
}
