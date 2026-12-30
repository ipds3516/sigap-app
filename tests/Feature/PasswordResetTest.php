<?php

use App\Mail\EmailOtpMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('forgot password rejects unverified email without sending otp', function (): void {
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

test('verified user can request reset otp and reset password while revoking sessions', function (): void {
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

    $sentCode = null;
    Mail::assertQueued(EmailOtpMail::class, function (EmailOtpMail $mail) use (&$sentCode): bool {
        $sentCode = $mail->code;

        return $mail->hasTo('terverifikasi@bps.go.id') && $mail->purpose === 'reset_password';
    });

    // Wrong OTP is rejected
    $this->postJson('/api/reset-password', [
        'email' => 'terverifikasi@bps.go.id',
        'code' => '111111',
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['code']);

    // Valid OTP resets password and revokes active sessions
    $this->postJson('/api/reset-password', [
        'email' => 'terverifikasi@bps.go.id',
        'code' => $sentCode,
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])->assertOk();

    $freshUser = $user->fresh();
    expect(Hash::check('NewPassword123', (string) $freshUser?->password))->toBeTrue();
    expect($freshUser?->remember_token)->not->toBe('old-remember-token');
    $this->assertDatabaseMissing('sessions', ['id' => 'active-session-to-revoke']);
});
