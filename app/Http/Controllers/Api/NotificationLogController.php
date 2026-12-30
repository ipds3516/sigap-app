<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NotificationLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationLogController extends Controller
{
    /**
     * Return paginated WhatsApp notification logs with server-side filters and sorting.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $query = $user->notificationLogs();

        $status = $request->query('status');
        if (is_string($status) && in_array($status, ['pending', 'sent', 'failed'], true)) {
            $query->where('status', $status);
        }

        $messageType = $request->query('message_type');
        if (is_string($messageType) && in_array($messageType, ['daily_summary', 'test'], true)) {
            $query->where('message_type', $messageType);
        }

        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            $term = '%'.trim($search).'%';
            $query->where(function ($subQuery) use ($term): void {
                $subQuery->where('recipient_phone', 'like', $term)
                    ->orWhere('message_body', 'like', $term);
            });
        }

        $allowedSorts = ['created_at', 'sent_at', 'status', 'message_type', 'recipient_phone'];
        $sortBy = $request->query('sort_by');
        $sortColumn = is_string($sortBy) && in_array($sortBy, $allowedSorts, true)
            ? $sortBy
            : 'created_at';

        $sortDirParam = strtolower((string) $request->query('sort_dir', 'desc'));
        $sortDir = $sortDirParam === 'asc' ? 'asc' : 'desc';

        $query->orderBy($sortColumn, $sortDir)->orderByDesc('id');

        $requestedPerPage = (int) $request->query('per_page', 15);
        $perPage = in_array($requestedPerPage, [10, 15, 25, 50], true) ? $requestedPerPage : 15;

        $logs = $query->paginate($perPage);

        return response()->json([
            'data' => $logs->getCollection()->map(static function (NotificationLog $log): array {
                return [
                    'id' => $log->id,
                    'recipient_phone' => $log->recipient_phone,
                    'message_type' => $log->message_type,
                    'message_body' => $log->message_body,
                    'status' => $log->status,
                    'provider_response' => $log->provider_response,
                    'scheduled_for_date' => $log->scheduled_for_date?->toDateString(),
                    'sent_at' => $log->sent_at?->setTimezone('Asia/Jakarta')->format('d M Y H:i'),
                    'created_at' => $log->created_at?->setTimezone('Asia/Jakarta')->format('d M Y H:i'),
                ];
            }),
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
