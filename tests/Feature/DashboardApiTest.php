<?php

use App\Models\NotificationLog;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;

uses(RefreshDatabase::class);

test('dashboard summary returns comprehensive single-endpoint payload', function (): void {
    Carbon::setTestNow(Carbon::create(2026, 12, 29, 9, 0, 0, 'Asia/Jakarta'));

    $user = User::factory()->create([
        'name' => 'Kepala BPS',
        'title' => 'Kepala BPS Kab. Mojokerto',
    ]);

    Schedule::factory()->create([
        'user_id' => $user->id,
        'title' => 'Apel Pagi',
        'category' => 'apel',
        'schedule_type' => 'daily',
        'start_time' => '07:30:00',
        'is_active' => true,
    ]);

    Schedule::factory()->create([
        'user_id' => $user->id,
        'title' => 'Rapat Evaluasi',
        'category' => 'rapat',
        'schedule_type' => 'once',
        'scheduled_date' => '2026-12-29',
        'start_time' => '10:30:00',
        'is_active' => true,
    ]);

    Schedule::factory()->create([
        'user_id' => $user->id,
        'title' => 'Kunjungan Lapangan',
        'category' => 'kunjungan',
        'schedule_type' => 'once',
        'scheduled_date' => '2026-12-30',
        'start_time' => '09:00:00',
        'is_active' => true,
    ]);

    Schedule::factory()->create([
        'user_id' => $user->id,
        'title' => 'Agenda Nonaktif',
        'category' => 'lainnya',
        'schedule_type' => 'daily',
        'start_time' => '14:00:00',
        'is_active' => false,
    ]);

    NotificationLog::create([
        'user_id' => $user->id,
        'recipient_phone' => '6281234567890',
        'message_type' => 'daily_summary',
        'message_body' => 'Ringkasan pagi',
        'status' => 'sent',
        'scheduled_for_date' => '2026-12-29',
        'sent_at' => Carbon::now('Asia/Jakarta'),
    ]);

    $response = $this->actingAs($user)->getJson('/api/dashboard/summary');

    $response
        ->assertOk()
        ->assertJsonPath('greeting', 'Selamat Pagi')
        ->assertJsonPath('current_time_wib', '09:00')
        ->assertJsonPath('user_name', 'Kepala BPS')
        ->assertJsonPath('stats.today_count', 2)
        ->assertJsonPath('stats.tomorrow_count', 2)
        ->assertJsonPath('stats.active_count', 3)
        ->assertJsonPath('stats.total_count', 4)
        ->assertJsonPath('stats.sent_this_month', 1)
        ->assertJsonPath('stats.failed_this_month', 0)
        ->assertJsonPath('stats.today_reminder_status', 'sent')
        ->assertJsonPath('next_schedule.title', 'Rapat Evaluasi')
        ->assertJsonPath('category_breakdown.apel', 1)
        ->assertJsonPath('category_breakdown.rapat', 1)
        ->assertJsonPath('category_breakdown.kunjungan', 1)
        ->assertJsonCount(2, 'today_schedules')
        ->assertJsonCount(3, 'upcoming_days')
        ->assertJsonCount(1, 'recent_logs');

    Carbon::setTestNow();
});
