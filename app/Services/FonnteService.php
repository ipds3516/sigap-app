<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class FonnteService
{
    /**
     * Normalize Indonesian phone numbers to 628... format.
     */
    public function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        return $digits;
    }

    /**
     * Send a WhatsApp message via Fonnte API.
     *
     * @return array{success: bool, response: array<string, mixed>, error: ?string}
     */
    public function sendMessage(string $targetPhone, string $message): array
    {
        $token = config('services.fonnte.token');
        $baseUrl = config('services.fonnte.base_url', 'https://api.fonnte.com');
        $countryCode = config('services.fonnte.country_code', '62');

        if (! is_string($token) || trim($token) === '') {
            return [
                'success' => false,
                'response' => ['status' => false, 'reason' => 'FONNTE_TOKEN belum dikonfigurasi.'],
                'error' => 'FONNTE_TOKEN belum dikonfigurasi.',
            ];
        }

        if (! is_string($baseUrl) || ! str_starts_with($baseUrl, 'https://')) {
            return [
                'success' => false,
                'response' => ['status' => false, 'reason' => 'FONNTE_BASE_URL tidak valid.'],
                'error' => 'FONNTE_BASE_URL tidak valid.',
            ];
        }

        $normalizedPhone = $this->normalizePhone($targetPhone);

        try {
            $response = Http::withHeaders([
                'Authorization' => $token,
            ])
                ->timeout(10)
                ->asForm()
                ->post(rtrim($baseUrl, '/').'/send', [
                    'target' => $normalizedPhone,
                    'message' => $message,
                    'countryCode' => is_string($countryCode) ? $countryCode : '62',
                ]);

            /** @var array<string, mixed> $payload */
            $payload = $response->json() ?? ['raw' => $response->body()];
            $isSuccess = $response->successful() && (bool) ($payload['status'] ?? false);

            return [
                'success' => $isSuccess,
                'response' => $payload,
                'error' => $isSuccess ? null : (string) ($payload['reason'] ?? 'Gagal mengirim pesan WhatsApp.'),
            ];
        } catch (Throwable $exception) {
            Log::error('Fonnte API request failed', [
                'message' => $exception->getMessage(),
                'target_suffix' => substr($normalizedPhone, -4),
            ]);

            return [
                'success' => false,
                'response' => ['status' => false, 'reason' => $exception->getMessage()],
                'error' => $exception->getMessage(),
            ];
        }
    }
}
