<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('user can login with username, fetch profile, and logout via sanctum api', function (): void {
    $user = User::factory()->create([
        'username' => 'kepala_bps',
        'email' => 'kepala@bpsmojokerto.go.id',
        'password' => 'Password123!',
        'phone_number' => '6281234567890',
    ]);

    $loginResponse = $this->postJson('/api/login', [
        'username' => 'kepala_bps',
        'password' => 'Password123!',
    ]);

    $loginResponse
        ->assertOk()
        ->assertJsonPath('user.username', 'kepala_bps')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'DENY');

    $this->actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('user.phone_number', '6281234567890');

    $this->actingAs($user)
        ->postJson('/api/logout')
        ->assertOk();
});

test('login fails with invalid credentials and enforces rate limiting', function (): void {
    User::factory()->create([
        'username' => 'kepala_bps',
        'password' => 'Password123!',
    ]);

    for ($i = 0; $i < 5; $i++) {
        $this->postJson('/api/login', [
            'username' => 'kepala_bps',
            'password' => 'WrongPassword!',
        ])->assertStatus(422);
    }

    $this->postJson('/api/login', [
        'username' => 'kepala_bps',
        'password' => 'WrongPassword!',
    ])->assertStatus(429);
});

test('unauthenticated user cannot access protected api endpoints', function (): void {
    $this->getJson('/api/user')->assertUnauthorized();
    $this->getJson('/api/dashboard/summary')->assertUnauthorized();
    $this->getJson('/api/schedules')->assertUnauthorized();
    $this->getJson('/api/notifications/logs')->assertUnauthorized();
});

test('authenticated api endpoints enforce global api rate limit headers', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->assertHeader('X-RateLimit-Limit', 60);
});
