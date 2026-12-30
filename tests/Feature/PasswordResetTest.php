<?php

use App\Mail\PasswordResetLinkMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('forgot password rejects unverified email without sending reset link', function (): void {
    Mail::fake();

    User::factory()->unverified()->create([
        'email' => 'belum@bps.go.id',
    ]);

    $this->postJson('/api/forgot-password', [
        'email' => 'belum@bps.go.id',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email']);

    Mail::assertNothingQueued();
});

test('verified user can request reset link and reset password while revoking sessions', function (): void {
    Mail::fake();

    $user = User::factory()->create([
        'email' => 'terverifikasi@bps.go.id',
        'email_verified_at' => now(),
        'password' => 'OldPass123!',
        'remember_token' => 'old-remember-token',
    ]);

    DB::table('sessions')->insert([
        'id' => 'active-session-to-revoke',
        'user_id' => $user->id,
        'ip_address' => '192.168.1.50',
        'user_agent' => 'Chrome',
        'payload' => 'test',
        'last_activity' => now()->timestamp,
    ]);

    $this->postJson('/api/forgot-password', [
        'email' => 'terverifikasi@bps.go.id',
    ])
        ->assertOk()
        ->assertJsonPath('retry_after', 60);

    // Resend within 60 seconds is rejected with 429 and retry_after
    $this->postJson('/api/forgot-password', [
        'email' => 'terverifikasi@bps.go.id',
    ])
        ->assertStatus(429)
        ->assertJsonStructure(['message', 'retry_after']);

    $sentUrl = null;
    Mail::assertQueued(PasswordResetLinkMail::class, function (PasswordResetLinkMail $mail) use (&$sentUrl): bool {
        $sentUrl = $mail->resetUrl;

        return $mail->hasTo('terverifikasi@bps.go.id');
    });

    expect($sentUrl)->not->toBeNull();
    $query = [];
    parse_str((string) parse_url((string) $sentUrl, PHP_URL_QUERY), $query);

    expect($query['email'] ?? null)->toBe('terverifikasi@bps.go.id');
    expect($query['token'] ?? null)->toBeString()->not->toBeEmpty();

    // Wrong token is rejected
    $this->postJson('/api/reset-password', [
        'email' => 'terverifikasi@bps.go.id',
        'token' => 'invalid-token',
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['token']);

    // Valid token resets password, removes token, and revokes active sessions
    $this->postJson('/api/reset-password', [
        'email' => 'terverifikasi@bps.go.id',
        'token' => $query['token'],
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])->assertOk();

    $freshUser = $user->fresh();
    expect(Hash::check('NewPassword123', (string) $freshUser?->password))->toBeTrue();
    expect($freshUser?->remember_token)->not->toBe('old-remember-token');
    $this->assertDatabaseMissing('sessions', ['id' => 'active-session-to-revoke']);
    $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'terverifikasi@bps.go.id']);

    // Reusing the same token is rejected
    $this->postJson('/api/reset-password', [
        'email' => 'terverifikasi@bps.go.id',
        'token' => $query['token'],
        'password' => 'AnotherPass123',
        'password_confirmation' => 'AnotherPass123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['token']);
});

test('expired reset link token is rejected', function (): void {
    $user = User::factory()->create([
        'email' => 'expired@bps.go.id',
        'email_verified_at' => now(),
    ]);

    DB::table('password_reset_tokens')->insert([
        'email' => $user->email,
        'token' => Hash::make('expired-token-123'),
        'created_at' => now()->subMinutes(61),
    ]);

    $this->postJson('/api/reset-password', [
        'email' => $user->email,
        'token' => 'expired-token-123',
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['token']);

    $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
});
