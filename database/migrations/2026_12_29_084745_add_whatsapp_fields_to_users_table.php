<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('title')->default('Kepala BPS Kabupaten Mojokerto')->after('name');
            $table->string('phone_number', 20)->nullable()->after('email');
            $table->boolean('whatsapp_notifications_enabled')->default(true)->after('phone_number');
            $table->time('daily_summary_time')->default('06:30:00')->after('whatsapp_notifications_enabled');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn([
                'title',
                'phone_number',
                'whatsapp_notifications_enabled',
                'daily_summary_time',
            ]);
        });
    }
};
