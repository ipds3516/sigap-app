<?php

namespace App\Http\Resources;

use App\Models\Schedule;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Schedule
 */
class ScheduleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description_html' => $this->description_html,
            'location' => $this->location,
            'category' => $this->category,
            'schedule_type' => $this->schedule_type,
            'scheduled_date' => $this->scheduled_date?->toDateString(),
            'days_of_week' => $this->days_of_week ?? [],
            'day_of_month' => $this->day_of_month,
            'start_time' => substr($this->start_time, 0, 5),
            'end_time' => $this->end_time !== null ? substr($this->end_time, 0, 5) : null,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
