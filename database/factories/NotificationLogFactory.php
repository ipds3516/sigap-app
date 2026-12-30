<?php

namespace Database\Factories;

use App\Models\NotificationLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<NotificationLog>
 */
class NotificationLogFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'recipient_phone' => '6281234567890',
            'message_type' => 'daily_summary',
            'message_body' => 'Ringkasan Kegiatan Hari Ini',
            'status' => 'sent',
            'provider_response' => ['status' => true],
            'scheduled_for_date' => now()->toDateString(),
            'sent_at' => now(),
        ];
    }
}
