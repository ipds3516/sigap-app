<?php

namespace Database\Factories;

use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Schedule>
 */
class ScheduleFactory extends Factory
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
            'title' => fake()->sentence(4),
            'description_html' => '<p>'.fake()->paragraph().'</p>',
            'location' => 'Ruang Rapat BPS Kab. Mojokerto',
            'category' => fake()->randomElement(['rapat', 'kunjungan', 'apel', 'koordinasi', 'lainnya']),
            'schedule_type' => 'daily',
            'scheduled_date' => null,
            'days_of_week' => null,
            'day_of_month' => null,
            'start_time' => '08:00:00',
            'end_time' => '09:30:00',
            'is_active' => true,
        ];
    }
}
