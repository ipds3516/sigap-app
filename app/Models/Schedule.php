<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Carbon\CarbonInterface;
use Database\Factories\ScheduleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $title
 * @property string|null $description_html
 * @property string|null $location
 * @property string $category
 * @property string $schedule_type
 * @property Carbon|null $scheduled_date
 * @property array<int, int>|null $days_of_week
 * @property int|null $day_of_month
 * @property string $start_time
 * @property string|null $end_time
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'user_id',
    'title',
    'description_html',
    'location',
    'category',
    'schedule_type',
    'scheduled_date',
    'days_of_week',
    'day_of_month',
    'start_time',
    'end_time',
    'is_active',
])]
class Schedule extends Model
{
    /** @use HasFactory<ScheduleFactory> */
    use HasCuid, HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'days_of_week' => 'array',
            'day_of_month' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Determine whether this schedule occurs on the given date.
     */
    public function occursOn(CarbonInterface $date): bool
    {
        if (! $this->is_active) {
            return false;
        }

        return match ($this->schedule_type) {
            'once' => $this->scheduled_date?->isSameDay($date) ?? false,
            'daily' => true,
            'weekly' => in_array($date->dayOfWeekIso, $this->days_of_week ?? [], true),
            'monthly' => $this->day_of_month === $date->day,
            default => false,
        };
    }
}
