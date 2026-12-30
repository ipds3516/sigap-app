<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EmailVerificationController;
use App\Http\Controllers\Api\NotificationLogController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\SettingsController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('/forgot-password', [PasswordResetController::class, 'forgotPassword'])->middleware('throttle:forgot-password');
Route::post('/reset-password', [PasswordResetController::class, 'resetPassword'])->middleware('throttle:reset-password');

Route::middleware(['auth:sanctum', 'throttle:api'])->group(function (): void {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

    Route::get('/schedules/calendar', [ScheduleController::class, 'calendar']);
    Route::apiResource('schedules', ScheduleController::class);
    Route::patch('/schedules/{schedule}/toggle', [ScheduleController::class, 'toggle']);

    Route::get('/notifications/logs', [NotificationLogController::class, 'index']);

    Route::put('/settings/profile', [SettingsController::class, 'updateProfile']);
    Route::post('/settings/test-whatsapp', [SettingsController::class, 'testWhatsapp'])
        ->middleware('throttle:whatsapp-test');
    Route::put('/settings/password', [SettingsController::class, 'updatePassword'])
        ->middleware('throttle:password-update');
    Route::get('/settings/sessions', [SettingsController::class, 'sessions']);
    Route::delete('/settings/sessions/{sessionId}', [SettingsController::class, 'revokeSession']);
    Route::post('/settings/sessions/logout-others', [SettingsController::class, 'logoutOtherSessions']);

    Route::post('/email/verification-otp', [EmailVerificationController::class, 'sendVerificationOtp']);
    Route::post('/email/verify-otp', [EmailVerificationController::class, 'verifyEmailOtp']);
    Route::post('/settings/email/request-otp', [EmailVerificationController::class, 'requestEmailChangeOtp']);
    Route::post('/settings/email/verify-change', [EmailVerificationController::class, 'verifyEmailChangeOtp']);
});
