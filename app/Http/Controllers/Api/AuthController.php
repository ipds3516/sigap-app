<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
    ) {}

    /**
     * Authenticate user via Sanctum SPA stateful session.
     */
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'username' => ['required', 'string', 'regex:/^[a-zA-Z0-9._-]+$/'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ], [
            'username.required' => 'Username wajib diisi.',
            'username.regex' => 'Format username tidak valid.',
        ]);

        $user = $this->authService->attemptLogin(
            $request,
            (string) $credentials['username'],
            (string) $credentials['password'],
            (bool) ($credentials['remember'] ?? false),
        );

        return response()->json([
            'message' => 'Berhasil masuk.',
            'user' => $this->authService->formatUser($user),
        ]);
    }

    /**
     * Return the currently authenticated user.
     */
    public function user(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'user' => $this->authService->formatUser($user),
        ]);
    }

    /**
     * Log the user out and invalidate the session.
     */
    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request);

        return response()->json([
            'message' => 'Berhasil keluar.',
        ]);
    }
}
