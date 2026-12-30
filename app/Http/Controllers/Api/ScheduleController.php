<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreScheduleRequest;
use App\Http\Requests\UpdateScheduleRequest;
use App\Http\Resources\ScheduleResource;
use App\Models\Schedule;
use App\Models\User;
use App\Services\ScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class ScheduleController extends Controller
{
    public function __construct(
        private readonly ScheduleService $scheduleService,
    ) {}

    /**
     * List authenticated user's schedules with server-side filters, sorting, and pagination.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        /** @var User $user */
        $user = $request->user();

        $schedules = $this->scheduleService->paginateForUser($user, [
            'schedule_type' => $request->query('schedule_type'),
            'category' => $request->query('category'),
            'is_active' => $request->query('is_active'),
            'search' => $request->query('search'),
            'sort_by' => $request->query('sort_by'),
            'sort_dir' => $request->query('sort_dir'),
            'per_page' => $request->query('per_page'),
        ]);

        return ScheduleResource::collection($schedules);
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

        $month = is_string($validated['month'] ?? null) ? $validated['month'] : null;

        return response()->json(
            $this->scheduleService->getMonthlyCalendar($user, $month, $request)
        );
    }

    /**
     * Store a newly created schedule with sanitized HTML description.
     */
    public function store(StoreScheduleRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $schedule = $this->scheduleService->create($user, $request->validated());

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

        $updated = $this->scheduleService->update($schedule, $request->validated());

        return response()->json([
            'message' => 'Jadwal kegiatan berhasil diperbarui.',
            'data' => new ScheduleResource($updated),
        ]);
    }

    /**
     * Toggle the active status of a schedule.
     */
    public function toggle(Schedule $schedule): JsonResponse
    {
        Gate::authorize('update', $schedule);

        $toggled = $this->scheduleService->toggle($schedule);

        return response()->json([
            'message' => $toggled->is_active ? 'Jadwal diaktifkan.' : 'Jadwal dinonaktifkan.',
            'data' => new ScheduleResource($toggled),
        ]);
    }

    /**
     * Remove a schedule owned by the authenticated user.
     */
    public function destroy(Schedule $schedule): JsonResponse
    {
        Gate::authorize('delete', $schedule);

        $this->scheduleService->delete($schedule);

        return response()->json([
            'message' => 'Jadwal kegiatan berhasil dihapus.',
        ]);
    }
}
