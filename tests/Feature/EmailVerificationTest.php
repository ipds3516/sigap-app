<?php

use App\Mail\EmailOtpMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('user can verify their initial email using a 6-digit otp', function (): void {
    Mail::fake();

    $user = User::factory()->unverified()->create([
        'email' => 'kepala@bps.go.id',
    ]);

    $this->actingAs($user)
        ->postJson('/api/email/verification-otp')
        ->assertOk()
        ->assertJsonPath('retry_after', 60);

    $sentCode = null;
    Mail::assertQueued(EmailOtpMail::class, function (EmailOtpMail $mail) use (&$sentCode, $user): bool {
        $sentCode = $mail->code;

        return $mail->hasTo($user->email) && $mail->purpose === 'verify_email';
    });

    expect($sentCode)->toBeString()->toHaveLength(6);

    // Resend within 60 seconds is rejected with 429 and /api/user exposes remaining cooldown
    $this->actingAs($user)
        ->postJson('/api/email/verification-otp')
        ->assertStatus(429)
        ->assertJsonStructure(['message', 'retry_after']);

    $cooldown = $this->actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->json('user.email_verification_cooldown_seconds');

    expect($cooldown)->toBeInt()->toBeGreaterThan(0)->toBeLessThanOrEqual(60);

    // Wrong OTP fails validation
    $this->actingAs($user)
        ->postJson('/api/email/verify-otp', [
            'code' => '000000',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['code']);

    // Valid OTP marks email as verified
    $this->actingAs($user)
        ->postJson('/api/email/verify-otp', [
            'code' => $sentCode,
        ])
        ->assertOk()
        ->assertJsonPath('user.email_verified', true);

    expect($user->fresh()?->email_verified_at)->not->toBeNull();
});

test('user can change email only after verifying 6-digit otp sent to new email', function (): void {
    Mail::fake();

    $user = User::factory()->create([
        'email' => 'lama@bps.go.id',
        'email_verified_at' => now(),
    ]);

    $this->actingAs($user)
        ->postJson('/api/settings/email/request-otp', [
            'email' => 'baru@bps.go.id',
        ])
        ->assertOk()
        ->assertJsonPath('retry_after', 60);

    // Email should NOT change before OTP verification
    expect($user->fresh()?->email)->toBe('lama@bps.go.id');

    $changeCooldown = $this->actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->json('user.email_change_cooldown_seconds');

    expect($changeCooldown)->toBeInt()->toBeGreaterThan(0)->toBeLessThanOrEqual(60);

    $sentCode = null;
    Mail::assertQueued(EmailOtpMail::class, function (EmailOtpMail $mail) use (&$sentCode): bool {
        $sentCode = $mail->code;

        return $mail->hasTo('baru@bps.go.id') && $mail->purpose === 'change_email';
    });

    $this->actingAs($user)
        ->postJson('/api/settings/email/verify-change', [
            'email' => 'baru@bps.go.id',
            'code' => $sentCode,
        ])
        ->assertOk()
        ->assertJsonPath('user.email', 'baru@bps.go.id')
        ->assertJsonPath('user.email_verified', true);

    expect($user->fresh()?->email)->toBe('baru@bps.go.id');
});
