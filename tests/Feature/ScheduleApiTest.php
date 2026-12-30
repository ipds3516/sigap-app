<?php

use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;

uses(RefreshDatabase::class);

test('user can create, update, toggle, and delete their own schedule', function (): void {
    $user = User::factory()->create();

    $createResponse = $this->actingAs($user)->postJson('/api/schedules', [
        'title' => 'Rapat Koordinasi Statistik',
        'description_html' => '<p>Membahas <strong>progres sensus</strong>.</p>',
        'location' => 'Aula BPS Kab. Mojokerto',
        'category' => 'rapat',
        'schedule_type' => 'daily',
        'start_time' => '09:00',
        'end_time' => '10:30',
    ]);

    $createResponse
        ->assertCreated()
        ->assertJsonPath('data.title', 'Rapat Koordinasi Statistik')
        ->assertJsonPath('data.start_time', '09:00');

    $scheduleId = $createResponse->json('data.id');

    expect($scheduleId)
        ->toBeString()
        ->toStartWith('c')
        ->and(strlen((string) $scheduleId))->toBe(25);

    $this->actingAs($user)
        ->getJson('/api/schedules')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->actingAs($user)
        ->putJson("/api/schedules/{$scheduleId}", [
            'title' => 'Rapat Koordinasi Diperbarui',
            'description_html' => '<p>Agenda terbaru</p>',
            'location' => 'Ruang Kepala',
            'category' => 'koordinasi',
            'schedule_type' => 'weekly',
            'days_of_week' => [1, 3, 5],
            'start_time' => '10:00',
            'end_time' => '11:00',
        ])
        ->assertOk()
        ->assertJsonPath('data.title', 'Rapat Koordinasi Diperbarui')
        ->assertJsonPath('data.schedule_type', 'weekly');

    $this->actingAs($user)
        ->patchJson("/api/schedules/{$scheduleId}/toggle")
        ->assertOk()
        ->assertJsonPath('data.is_active', false);

    $this->actingAs($user)
        ->deleteJson("/api/schedules/{$scheduleId}")
        ->assertOk();

    $this->assertDatabaseMissing('schedules', ['id' => $scheduleId]);
});

test('schedule description html is sanitized against xss payloads', function (): void {
    $user = User::factory()->create();

    $xssPayload = '<p>Agenda <strong>resmi</strong></p>'
        .'<script>alert("xss")</script>'
        .'<img src="x" onerror="alert(1)" />'
        .'<a href="javascript:alert(2)" onclick="evil()">Klik</a>'
        .'<a href="https://bps.go.id">Website BPS</a>';

    $response = $this->actingAs($user)->postJson('/api/schedules', [
        'title' => 'Uji Keamanan XSS',
        'description_html' => $xssPayload,
        'category' => 'lainnya',
        'schedule_type' => 'daily',
        'start_time' => '08:00',
    ]);

    $response->assertCreated();

    $savedHtml = (string) $response->json('data.description_html');

    expect($savedHtml)
        ->toContain('<p>Agenda <strong>resmi</strong></p>')
        ->toContain('href="https://bps.go.id"')
        ->not->toContain('<script')
        ->not->toContain('onerror')
        ->not->toContain('onclick')
        ->not->toContain('javascript:');
});

test('user cannot view, update, toggle, or delete another users schedule (idor protection)', function (): void {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $schedule = Schedule::factory()->for($owner)->create();

    $this->actingAs($otherUser)->getJson("/api/schedules/{$schedule->id}")->assertForbidden();
    $this->actingAs($otherUser)->patchJson("/api/schedules/{$schedule->id}/toggle")->assertForbidden();
    $this->actingAs($otherUser)->deleteJson("/api/schedules/{$schedule->id}")->assertForbidden();
    $this->actingAs($otherUser)->putJson("/api/schedules/{$schedule->id}", [
        'title' => 'Hacked',
        'category' => 'rapat',
        'schedule_type' => 'daily',
        'start_time' => '08:00',
    ])->assertForbidden();
});

test('dashboard summary returns schedules occurring today', function (): void {
    $user = User::factory()->create();
    $today = now('Asia/Jakarta');

    Schedule::factory()->for($user)->create([
        'title' => 'Kegiatan Harian',
        'schedule_type' => 'daily',
        'is_active' => true,
        'start_time' => '08:00:00',
    ]);

    Schedule::factory()->for($user)->create([
        'title' => 'Kegiatan Besok',
        'schedule_type' => 'once',
        'scheduled_date' => $today->addDay()->toDateString(),
        'is_active' => true,
        'start_time' => '09:00:00',
    ]);

    $this->actingAs($user)
        ->getJson('/api/dashboard/summary')
        ->assertOk()
        ->assertJsonPath('stats.today_count', 1)
        ->assertJsonPath('today_schedules.0.title', 'Kegiatan Harian');
});

test('calendar endpoint returns schedules mapped by date for a given month', function (): void {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    Schedule::factory()->for($user)->create([
        'title' => 'Rapat Khusus Tanggal 15',
        'schedule_type' => 'once',
        'scheduled_date' => '2026-12-15',
        'is_active' => true,
        'start_time' => '09:00:00',
    ]);

    Schedule::factory()->for($user)->create([
        'title' => 'Evaluasi Bulanan Tanggal 20',
        'schedule_type' => 'monthly',
        'day_of_month' => 20,
        'is_active' => true,
        'start_time' => '10:00:00',
    ]);

    Schedule::factory()->for($otherUser)->create([
        'title' => 'Jadwal User Lain',
        'schedule_type' => 'once',
        'scheduled_date' => '2026-12-15',
        'is_active' => true,
    ]);

    $response = $this->actingAs($user)
        ->getJson('/api/schedules/calendar?month=2026-12')
        ->assertOk()
        ->assertJsonPath('month', '2026-12')
        ->assertJsonCount(1, 'days.2026-12-15')
        ->assertJsonPath('days.2026-12-15.0.title', 'Rapat Khusus Tanggal 15')
        ->assertJsonPath('days.2026-12-20.0.title', 'Evaluasi Bulanan Tanggal 20');

    expect($response->json('days'))->not->toHaveKey('2026-12-16');
});

test('creating a once schedule with a past date is rejected', function (): void {
    $user = User::factory()->create();
    $yesterday = now('Asia/Jakarta')->subDay()->toDateString();

    $this->actingAs($user)
        ->postJson('/api/schedules', [
            'title' => 'Agenda Kemarin',
            'category' => 'rapat',
            'schedule_type' => 'once',
            'scheduled_date' => $yesterday,
            'start_time' => '09:00',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['scheduled_date']);
});

test('calendar endpoint returns february schedules without date overflow on the 29th', function (): void {
    Carbon::setTestNow(Carbon::create(2026, 12, 29, 14, 0, 0, 'Asia/Jakarta'));

    $user = User::factory()->create();

    Schedule::factory()->for($user)->create([
        'title' => 'Apel Pagi Harian',
        'schedule_type' => 'daily',
        'is_active' => true,
        'start_time' => '07:30:00',
    ]);

    foreach (['2027-02', '2029-02'] as $month) {
        $this->actingAs($user)
            ->getJson("/api/schedules/calendar?month={$month}")
            ->assertOk()
            ->assertJsonPath('month', $month)
            ->assertJsonPath("days.{$month}-01.0.title", 'Apel Pagi Harian')
            ->assertJsonPath("days.{$month}-28.0.title", 'Apel Pagi Harian');
    }

    Carbon::setTestNow();
});

test('schedules index supports server-side filter, sort, and pagination', function (): void {
    $user = User::factory()->create();

    Schedule::factory()->for($user)->create([
        'title' => 'Zebra Rapat',
        'category' => 'rapat',
        'schedule_type' => 'daily',
        'is_active' => true,
        'start_time' => '10:00:00',
    ]);

    Schedule::factory()->for($user)->create([
        'title' => 'Alfa Rapat',
        'category' => 'rapat',
        'schedule_type' => 'daily',
        'is_active' => true,
        'start_time' => '08:00:00',
    ]);

    Schedule::factory()->for($user)->create([
        'title' => 'Kunjungan Nonaktif',
        'category' => 'kunjungan',
        'schedule_type' => 'weekly',
        'days_of_week' => [1],
        'is_active' => false,
        'start_time' => '09:00:00',
    ]);

    $this->actingAs($user)
        ->getJson('/api/schedules?category=rapat&is_active=1&sort_by=title&sort_dir=asc&per_page=10')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.title', 'Alfa Rapat')
        ->assertJsonPath('data.1.title', 'Zebra Rapat')
        ->assertJsonPath('meta.total', 2)
        ->assertJsonPath('meta.per_page', 10);
});
