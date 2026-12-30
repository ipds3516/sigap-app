<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NotificationLog;
use App\Models\User;
use App\Services\NotificationLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationLogController extends Controller
{
    public function __construct(
        private readonly NotificationLogService $notificationLogService,
    ) {}

    /**
     * Return paginated WhatsApp notification logs with server-side filters and sorting.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $logs = $this->notificationLogService->paginateForUser($user, [
            'status' => $request->query('status'),
            'message_type' => $request->query('message_type'),
            'search' => $request->query('search'),
            'sort_by' => $request->query('sort_by'),
            'sort_dir' => $request->query('sort_dir'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'data' => $logs->getCollection()->map(
                fn (NotificationLog $log): array => $this->notificationLogService->formatLog($log)
            ),
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
                'from' => $logs->firstItem(),
                'to' => $logs->lastItem(),
            ],
        ]);
    }
}
