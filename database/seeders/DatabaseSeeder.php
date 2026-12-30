<?php

namespace Database\Seeders;

use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $user = User::query()->updateOrCreate(
            ['email' => 'test@gmail.com'],
            [
                'name' => 'Ibu Kepala BPS Kabupaten Mojokerto',
                'username' => 'admin',
                'title' => 'Kepala BPS Kabupaten Mojokerto',
                'phone_number' => '6281234567890',
                'whatsapp_notifications_enabled' => true,
                'daily_summary_time' => '06:30:00',
                'password' => 'Password123!',
                'email_verified_at' => now(),
            ]
        );

        if ($user->schedules()->count() === 0) {
            Schedule::query()->create([
                'user_id' => $user->id,
                'title' => 'Apel Pagi & Briefing Pimpinan',
                'description_html' => '<p>Apel pagi rutin dan evaluasi singkat target kinerja mingguan bersama para ketua tim.</p>',
                'location' => 'Halaman Kantor BPS Kabupaten Mojokerto',
                'category' => 'apel',
                'schedule_type' => 'weekly',
                'days_of_week' => [1],
                'start_time' => '07:30:00',
                'end_time' => '08:15:00',
                'is_active' => true,
            ]);

            Schedule::query()->create([
                'user_id' => $user->id,
                'title' => 'Review Disposisi & Surat Masuk Harian',
                'description_html' => '<p>Pemeriksaan surat masuk, nota dinas, dan tanda tangan elektronik.</p>',
                'location' => 'Ruang Kepala BPS Kabupaten Mojokerto',
                'category' => 'koordinasi',
                'schedule_type' => 'daily',
                'start_time' => '08:30:00',
                'end_time' => '09:30:00',
                'is_active' => true,
            ]);
        }
    }
}
