<?php

namespace App\Services;

use App\Models\NotificationLog;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class NotificationLogService
{
    /**
     * Paginate notification logs for a user with allow-listed filtering and sorting.
     *
     * @param  array{status?: mixed, message_type?: mixed, search?: mixed, sort_by?: mixed, sort_dir?: mixed, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, NotificationLog>
     */
    public function paginateForUser(User $user, array $filters): LengthAwarePaginator
    {
        $query = $user->notificationLogs();

        $status = $filters['status'] ?? null;
        if (is_string($status) && in_array($status, ['pending', 'sent', 'failed'], true)) {
            $query->where('status', $status);
        }

        $messageType = $filters['message_type'] ?? null;
        if (is_string($messageType) && in_array($messageType, ['daily_summary', 'test'], true)) {
            $query->where('message_type', $messageType);
        }

        $search = $filters['search'] ?? null;
        if (is_string($search) && trim($search) !== '') {
            $term = '%'.trim($search).'%';
            $query->where(function ($subQuery) use ($term): void {
                $subQuery->where('recipient_phone', 'like', $term)
                    ->orWhere('message_body', 'like', $term);
            });
        }

        $allowedSorts = ['created_at', 'sent_at', 'status', 'message_type', 'recipient_phone'];
        $sortBy = $filters['sort_by'] ?? null;
        $sortColumn = is_string($sortBy) && in_array($sortBy, $allowedSorts, true)
            ? $sortBy
            : 'created_at';

        $sortDirParam = strtolower((string) ($filters['sort_dir'] ?? 'desc'));
        $sortDir = $sortDirParam === 'asc' ? 'asc' : 'desc';

        $query->orderBy($sortColumn, $sortDir)->orderByDesc('id');

        $requestedPerPage = (int) ($filters['per_page'] ?? 15);
        $perPage = in_array($requestedPerPage, [10, 15, 25, 50], true) ? $requestedPerPage : 15;

        return $query->paginate($perPage);
    }

    /**
     * Format a NotificationLog model into an API response array.
     *
     * @return array<string, mixed>
     */
    public function formatLog(NotificationLog $log): array
    {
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
    }
}
