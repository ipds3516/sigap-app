<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

test('user can update password with valid current password', function (): void {
    $user = User::factory()->create([
        'password' => 'OldPassword123',
    ]);

    $this->actingAs($user)
        ->putJson('/api/settings/password', [
            'current_password' => 'OldPassword123',
            'password' => 'NewPassword456',
            'password_confirmation' => 'NewPassword456',
        ])
        ->assertOk();

    expect(Hash::check('NewPassword456', (string) $user->fresh()?->password))->toBeTrue();
});

test('password update fails when current password is incorrect', function (): void {
    $user = User::factory()->create([
        'password' => 'OldPassword123',
    ]);

    $this->actingAs($user)
        ->putJson('/api/settings/password', [
            'current_password' => 'WrongPassword123',
            'password' => 'NewPassword456',
            'password_confirmation' => 'NewPassword456',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['current_password']);
});

test('user can list only their own active sessions and revoke another session', function (): void {
    $user = User::factory()->create([
        'remember_token' => 'initial-remember-token',
    ]);
    $otherUser = User::factory()->create();

    DB::table('sessions')->insert([
        [
            'id' => 'user-other-session',
            'user_id' => $user->id,
            'ip_address' => '192.168.1.10',
            'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
            'payload' => 'test',
            'last_activity' => now()->timestamp,
        ],
        [
            'id' => 'stranger-session',
            'user_id' => $otherUser->id,
            'ip_address' => '10.0.0.5',
            'user_agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1',
            'payload' => 'test',
            'last_activity' => now()->timestamp,
        ],
    ]);

    $this->actingAs($user)
        ->getJson('/api/settings/sessions')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', 'user-other-session')
        ->assertJsonPath('data.0.browser', 'Google Chrome')
        ->assertJsonPath('data.0.platform', 'Windows');

    // IDOR check: cannot revoke another user's session
    $this->actingAs($user)
        ->deleteJson('/api/settings/sessions/stranger-session')
        ->assertNotFound();

    // Can revoke own other session
    $this->actingAs($user)
        ->deleteJson('/api/settings/sessions/user-other-session')
        ->assertOk();

    $this->assertDatabaseMissing('sessions', ['id' => 'user-other-session']);
    $this->assertDatabaseHas('sessions', ['id' => 'stranger-session']);
    expect($user->fresh()?->remember_token)->not->toBe('initial-remember-token');
});

test('user can logout all other sessions with password confirmation', function (): void {
    $user = User::factory()->create([
        'password' => 'Password123!',
    ]);

    DB::table('sessions')->insert([
        'id' => 'other-device-1',
        'user_id' => $user->id,
        'ip_address' => '192.168.1.25',
        'user_agent' => 'Mozilla/5.0 (Android 14; Mobile) Firefox/120.0',
        'payload' => 'test',
        'last_activity' => now()->timestamp,
    ]);

    $this->actingAs($user)
        ->postJson('/api/settings/sessions/logout-others', [
            'password' => 'WrongPass!',
        ])
        ->assertStatus(422);

    $this->assertDatabaseHas('sessions', ['id' => 'other-device-1']);

    $this->actingAs($user)
        ->postJson('/api/settings/sessions/logout-others', [
            'password' => 'Password123!',
        ])
        ->assertOk();

    $this->assertDatabaseMissing('sessions', ['id' => 'other-device-1']);
});
