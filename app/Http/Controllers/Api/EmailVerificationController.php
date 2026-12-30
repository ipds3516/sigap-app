<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuthService;
use App\Services\EmailOtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EmailVerificationController extends Controller
{
    public function __construct(
        private readonly EmailOtpService $emailOtpService,
        private readonly AuthService $authService,
    ) {}

    /**
     * Send a 6-digit OTP to verify the authenticated user's current email.
     */
    public function sendVerificationOtp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->email_verified_at !== null) {
            return response()->json([
                'message' => 'Email Anda sudah terverifikasi.',
            ], 422);
        }

        $result = $this->emailOtpService->issueOtp($user, $user->email, 'verify_email');

        return $this->otpResponse($result);
    }

    /**
     * Verify the 6-digit OTP and mark the user's current email as verified.
     */
    public function verifyEmailOtp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'code' => ['required', 'string', 'digits:6'],
        ], [
            'code.required' => 'Kode OTP wajib diisi.',
            'code.digits' => 'Kode OTP harus terdiri dari 6 digit angka.',
        ]);

        if ($user->email_verified_at === null) {
            $this->emailOtpService->verifyOtp($user, $user->email, 'verify_email', (string) $validated['code']);
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        return response()->json([
            'message' => 'Email berhasil diverifikasi.',
            'user' => $this->authService->formatUser($user->fresh() ?? $user),
        ]);
    }

    /**
     * Request a 6-digit OTP to change the user's email address.
     */
    public function requestEmailChangeOtp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
        ], [
            'email.required' => 'Alamat email baru wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email ini sudah digunakan oleh akun lain.',
        ]);

        $newEmail = strtolower(trim((string) $validated['email']));
        if ($newEmail === strtolower($user->email)) {
            return response()->json([
                'message' => 'Alamat email baru harus berbeda dari email saat ini.',
            ], 422);
        }

        $result = $this->emailOtpService->issueOtp($user, $newEmail, 'change_email');

        return $this->otpResponse($result);
    }

    /**
     * Verify the 6-digit OTP and commit the new verified email address.
     */
    public function verifyEmailChangeOtp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'code' => ['required', 'string', 'digits:6'],
        ], [
            'email.required' => 'Alamat email baru wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email ini sudah digunakan oleh akun lain.',
            'code.required' => 'Kode OTP wajib diisi.',
            'code.digits' => 'Kode OTP harus terdiri dari 6 digit angka.',
        ]);

        $newEmail = strtolower(trim((string) $validated['email']));
        $this->emailOtpService->verifyOtp($user, $newEmail, 'change_email', (string) $validated['code']);

        $user->forceFill([
            'email' => $newEmail,
            'email_verified_at' => now(),
        ])->save();

        return response()->json([
            'message' => 'Alamat email berhasil diperbarui dan diverifikasi.',
            'user' => $this->authService->formatUser($user->fresh() ?? $user),
        ]);
    }

    /**
     * @param  array{success: bool, message: string, status: int, retry_after?: int}  $result
     */
    private function otpResponse(array $result): JsonResponse
    {
        $payload = ['message' => $result['message']];
        if (isset($result['retry_after'])) {
            $payload['retry_after'] = $result['retry_after'];
        }

        return response()->json($payload, $result['status']);
    }
}
