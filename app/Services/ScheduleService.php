<?php

namespace App\Services;

use App\Http\Resources\ScheduleResource;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;

class ScheduleService
{
    public function __construct(
        private readonly HtmlSanitizerService $sanitizerService,
    ) {}

    /**
     * Paginate schedules for a user with server-side filters and allow-listed sorting.
     *
     * @param  array{schedule_type?: mixed, category?: mixed, is_active?: mixed, search?: mixed, sort_by?: mixed, sort_dir?: mixed, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, Schedule>
     */
    public function paginateForUser(User $user, array $filters): LengthAwarePaginator
    {
        $query = $user->schedules();

        $type = $filters['schedule_type'] ?? null;
        if (is_string($type) && in_array($type, ['once', 'daily', 'weekly', 'monthly'], true)) {
            $query->where('schedule_type', $type);
        }

        $category = $filters['category'] ?? null;
        if (is_string($category) && in_array($category, ['rapat', 'kunjungan', 'apel', 'koordinasi', 'lainnya'], true)) {
            $query->where('category', $category);
        }

        $active = $filters['is_active'] ?? null;
        if ($active === 'true' || $active === '1') {
            $query->where('is_active', true);
        } elseif ($active === 'false' || $active === '0') {
            $query->where('is_active', false);
        }

        $search = $filters['search'] ?? null;
        if (is_string($search) && trim($search) !== '') {
            $term = '%'.trim($search).'%';
            $query->where(function ($subQuery) use ($term): void {
                $subQuery->where('title', 'like', $term)
                    ->orWhere('location', 'like', $term);
            });
        }

        $allowedSorts = ['title', 'category', 'schedule_type', 'start_time', 'is_active', 'created_at'];
        $sortBy = $filters['sort_by'] ?? null;
        $sortColumn = is_string($sortBy) && in_array($sortBy, $allowedSorts, true)
            ? $sortBy
            : 'start_time';

        $sortDirParam = strtolower((string) ($filters['sort_dir'] ?? 'asc'));
        $sortDir = $sortDirParam === 'desc' ? 'desc' : 'asc';

        $query->orderBy($sortColumn, $sortDir);
        if ($sortColumn !== 'created_at') {
            $query->orderByDesc('created_at');
        }

        $requestedPerPage = (int) ($filters['per_page'] ?? 10);
        $perPage = in_array($requestedPerPage, [10, 15, 25, 50], true) ? $requestedPerPage : 10;

        return $query->paginate($perPage);
    }

    /**
     * Build a date-to-schedules map for the requested month (YYYY-MM).
     *
     * @return array{month: string, days: array<string, array<int, array<string, mixed>>>}
     */
    public function getMonthlyCalendar(User $user, ?string $month, Request $request): array
    {
        $monthString = $month ?? Carbon::now('Asia/Jakarta')->format('Y-m');

        $startOfMonth = Carbon::createFromFormat('!Y-m-d', $monthString.'-01', 'Asia/Jakarta')?->startOfMonth()
            ?? Carbon::now('Asia/Jakarta')->startOfMonth();
        $endOfMonth = $startOfMonth->copy()->endOfMonth();

        $activeSchedules = $user->schedules()
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get();

        /** @var array<string, array<int, array<string, mixed>>> $days */
        $days = [];

        $cursor = $startOfMonth->copy();
        while ($cursor->lte($endOfMonth)) {
            $matching = $activeSchedules
                ->filter(fn (Schedule $schedule): bool => $schedule->occursOn($cursor))
                ->values();

            if ($matching->isNotEmpty()) {
                $days[$cursor->toDateString()] = ScheduleResource::collection($matching)->resolve($request);
            }

            $cursor = $cursor->addDay();
        }

        return [
            'month' => $startOfMonth->format('Y-m'),
            'days' => $days,
        ];
    }

    /**
     * Create a new schedule for the given user.
     *
     * @param  array<string, mixed>  $validated
     */
    public function create(User $user, array $validated): Schedule
    {
        return $user->schedules()->create($this->preparePayload($validated));
    }

    /**
     * Update an existing schedule with normalized and sanitized payload.
     *
     * @param  array<string, mixed>  $validated
     */
    public function update(Schedule $schedule, array $validated): Schedule
    {
        $schedule->update($this->preparePayload($validated, $schedule->is_active));

        return $schedule->fresh() ?? $schedule;
    }

    /**
     * Toggle the active state of a schedule.
     */
    public function toggle(Schedule $schedule): Schedule
    {
        $schedule->update([
            'is_active' => ! $schedule->is_active,
        ]);

        return $schedule;
    }

    /**
     * Delete the given schedule.
     */
    public function delete(Schedule $schedule): void
    {
        $schedule->delete();
    }

    /**
     * Normalize and sanitize schedule payload before saving.
     *
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function preparePayload(array $validated, bool $defaultActive = true): array
    {
        $type = (string) $validated['schedule_type'];

        return [
            'title' => (string) $validated['title'],
            'description_html' => $this->sanitizerService->sanitize(
                isset($validated['description_html']) ? (string) $validated['description_html'] : null
            ),
            'location' => isset($validated['location']) ? (string) $validated['location'] : null,
            'category' => (string) $validated['category'],
            'schedule_type' => $type,
            'scheduled_date' => $type === 'once' ? ($validated['scheduled_date'] ?? null) : null,
            'days_of_week' => $type === 'weekly' ? array_values(array_map('intval', (array) ($validated['days_of_week'] ?? []))) : null,
            'day_of_month' => $type === 'monthly' ? (int) ($validated['day_of_month'] ?? 1) : null,
            'start_time' => $validated['start_time'].':00',
            'end_time' => isset($validated['end_time']) && $validated['end_time'] !== '' ? $validated['end_time'].':00' : null,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $defaultActive,
        ];
    }
}
