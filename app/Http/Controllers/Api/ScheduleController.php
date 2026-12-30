<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreScheduleRequest;
use App\Http\Requests\UpdateScheduleRequest;
use App\Http\Resources\ScheduleResource;
use App\Models\Schedule;
use App\Models\User;
use App\Services\HtmlSanitizerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;

class ScheduleController extends Controller
{
    public function __construct(
        private readonly HtmlSanitizerService $sanitizerService,
    ) {}

    /**
     * List authenticated user's schedules with server-side filters, sorting, and pagination.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        /** @var User $user */
        $user = $request->user();

        $query = $user->schedules();

        $type = $request->query('schedule_type');
        if (is_string($type) && in_array($type, ['once', 'daily', 'weekly', 'monthly'], true)) {
            $query->where('schedule_type', $type);
        }

        $category = $request->query('category');
        if (is_string($category) && in_array($category, ['rapat', 'kunjungan', 'apel', 'koordinasi', 'lainnya'], true)) {
            $query->where('category', $category);
        }

        $active = $request->query('is_active');
        if ($active === 'true' || $active === '1') {
            $query->where('is_active', true);
        } elseif ($active === 'false' || $active === '0') {
            $query->where('is_active', false);
        }

        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            $term = '%'.trim($search).'%';
            $query->where(function ($subQuery) use ($term): void {
                $subQuery->where('title', 'like', $term)
                    ->orWhere('location', 'like', $term);
            });
        }

        $allowedSorts = ['title', 'category', 'schedule_type', 'start_time', 'is_active', 'created_at'];
        $sortBy = $request->query('sort_by');
        $sortColumn = is_string($sortBy) && in_array($sortBy, $allowedSorts, true)
            ? $sortBy
            : 'start_time';

        $sortDirParam = strtolower((string) $request->query('sort_dir', 'asc'));
        $sortDir = $sortDirParam === 'desc' ? 'desc' : 'asc';

        $query->orderBy($sortColumn, $sortDir);
        if ($sortColumn !== 'created_at') {
            $query->orderByDesc('created_at');
        }

        $requestedPerPage = (int) $request->query('per_page', 10);
        $perPage = in_array($requestedPerPage, [10, 15, 25, 50], true) ? $requestedPerPage : 10;

        return ScheduleResource::collection($query->paginate($perPage));
    }

    /**
     * Return a map of dates in the requested month (YYYY-MM) to their active schedules.
     */
    public function calendar(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
        ]);

        $monthString = is_string($validated['month'] ?? null)
            ? $validated['month']
            : Carbon::now('Asia/Jakarta')->format('Y-m');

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

        return response()->json([
            'month' => $startOfMonth->format('Y-m'),
            'days' => $days,
        ]);
    }

    /**
     * Store a newly created schedule with sanitized HTML description.
     */
    public function store(StoreScheduleRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validated = $request->validated();

        $schedule = $user->schedules()->create($this->preparePayload($validated));

        return response()->json([
            'message' => 'Jadwal kegiatan berhasil ditambahkan.',
            'data' => new ScheduleResource($schedule),
        ], 201);
    }

    /**
     * Display a specific schedule owned by the authenticated user.
     */
    public function show(Schedule $schedule): ScheduleResource
    {
        Gate::authorize('view', $schedule);

        return new ScheduleResource($schedule);
    }

    /**
     * Update a specific schedule owned by the authenticated user.
     */
    public function update(UpdateScheduleRequest $request, Schedule $schedule): JsonResponse
    {
        Gate::authorize('update', $schedule);

        $validated = $request->validated();
        $schedule->update($this->preparePayload($validated, $schedule->is_active));

        return response()->json([
            'message' => 'Jadwal kegiatan berhasil diperbarui.',
            'data' => new ScheduleResource($schedule->fresh()),
        ]);
    }

    /**
     * Toggle the active status of a schedule.
     */
    public function toggle(Schedule $schedule): JsonResponse
    {
        Gate::authorize('update', $schedule);

        $schedule->update([
            'is_active' => ! $schedule->is_active,
        ]);

        return response()->json([
            'message' => $schedule->is_active ? 'Jadwal diaktifkan.' : 'Jadwal dinonaktifkan.',
            'data' => new ScheduleResource($schedule),
        ]);
    }

    /**
     * Remove a schedule owned by the authenticated user.
     */
    public function destroy(Schedule $schedule): JsonResponse
    {
        Gate::authorize('delete', $schedule);

        $schedule->delete();

        return response()->json([
            'message' => 'Jadwal kegiatan berhasil dihapus.',
        ]);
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
