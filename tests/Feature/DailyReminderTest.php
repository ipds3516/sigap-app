<?php

use App\Models\NotificationLog;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

test('daily reminder command sends one morning summary via fonnte and is idempotent', function (): void {
    config()->set('services.fonnte.token', 'test-fonnte-token');
    config()->set('services.fonnte.base_url', 'https://api.fonnte.com');

    Http::fake([
        'https://api.fonnte.com/send' => Http::response(['status' => true, 'id' => '12345'], 200),
    ]);

    Carbon::setTestNow(Carbon::parse('2026-12-29 06:35:00', 'Asia/Jakarta'));

    $user = User::factory()->create([
        'phone_number' => '081234567890',
        'whatsapp_notifications_enabled' => true,
        'daily_summary_time' => '06:30:00',
    ]);

    Schedule::factory()->for($user)->create([
        'title' => 'Rapat Pagi BPS',
        'description_html' => '<p>Catatan internal rapat yang panjang</p>',
        'schedule_type' => 'daily',
        'start_time' => '08:00:00',
        'is_active' => true,
    ]);

    $this->artisan('reminders:dispatch')->assertSuccessful();
    $this->artisan('reminders:dispatch')->assertSuccessful();

    Http::assertSentCount(1);
    Http::assertSent(function ($request): bool {
        return $request->url() === 'https://api.fonnte.com/send'
            && $request['target'] === '6281234567890'
            && str_contains((string) $request['message'], 'Rapat Pagi BPS')
            && ! str_contains((string) $request['message'], 'Catatan internal rapat yang panjang')
            && str_contains((string) $request['message'], 'Selengkapnya dapat dilihat di:')
            && str_contains((string) $request['message'], '/dashboard');
    });

    expect(NotificationLog::query()->count())->toBe(1);
    expect(NotificationLog::query()->first()?->status)->toBe('sent');

    Carbon::setTestNow();
});

test('user can update settings and send test whatsapp message', function (): void {
    config()->set('services.fonnte.token', 'test-fonnte-token');
    config()->set('services.fonnte.base_url', 'https://api.fonnte.com');

    Http::fake([
        'https://api.fonnte.com/send' => Http::response(['status' => true], 200),
    ]);

    $user = User::factory()->create([
        'phone_number' => null,
        'daily_summary_time' => '06:30:00',
    ]);

    $this->actingAs($user)
        ->putJson('/api/settings/profile', [
            'name' => 'Ibu Kepala BPS',
            'title' => 'Kepala BPS Kabupaten Mojokerto',
            'phone_number' => '081299998888',
            'whatsapp_notifications_enabled' => true,
            'daily_summary_time' => '05:45',
        ])
        ->assertOk()
        ->assertJsonPath('user.phone_number', '6281299998888')
        ->assertJsonPath('user.daily_summary_time', '05:45');

    $this->actingAs($user)
        ->postJson('/api/settings/test-whatsapp')
        ->assertOk()
        ->assertJsonPath('retry_after', 60);

    // Immediate retry within 60 seconds is rejected with 429 and /api/user exposes remaining cooldown
    $this->actingAs($user)
        ->postJson('/api/settings/test-whatsapp')
        ->assertStatus(429)
        ->assertJsonStructure(['message', 'retry_after']);

    $userCooldown = $this->actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->json('user.whatsapp_test_cooldown_seconds');

    expect($userCooldown)->toBeInt()->toBeGreaterThan(0)->toBeLessThanOrEqual(60);

    $this->actingAs($user)
        ->getJson('/api/notifications/logs')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.message_type', 'test');

    $this->actingAs($user)
        ->getJson('/api/notifications/logs?message_type=daily_summary&status=sent')
        ->assertOk()
        ->assertJsonCount(0, 'data');
});
