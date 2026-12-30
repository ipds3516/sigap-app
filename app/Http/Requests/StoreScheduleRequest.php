<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description_html' => ['nullable', 'string', 'max:20000'],
            'location' => ['nullable', 'string', 'max:255'],
            'category' => ['required', 'string', 'in:rapat,kunjungan,apel,koordinasi,lainnya'],
            'schedule_type' => ['required', 'string', 'in:once,daily,weekly,monthly'],
            'scheduled_date' => [
                'required_if:schedule_type,once',
                'nullable',
                'date',
                'after_or_equal:'.now('Asia/Jakarta')->toDateString(),
            ],
            'days_of_week' => ['required_if:schedule_type,weekly', 'nullable', 'array', 'min:1'],
            'days_of_week.*' => ['integer', 'between:1,7'],
            'day_of_month' => ['required_if:schedule_type,monthly', 'nullable', 'integer', 'between:1,31'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i', 'after:start_time'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul kegiatan wajib diisi.',
            'scheduled_date.required_if' => 'Tanggal kegiatan wajib diisi untuk jadwal sekali.',
            'scheduled_date.after_or_equal' => 'Tanggal kegiatan tidak boleh sebelum hari ini.',
            'days_of_week.required_if' => 'Pilih minimal satu hari untuk jadwal mingguan.',
            'day_of_month.required_if' => 'Tanggal setiap bulan wajib diisi untuk jadwal bulanan.',
            'start_time.required' => 'Jam mulai wajib diisi.',
            'end_time.after' => 'Jam selesai harus lebih akhir dari jam mulai.',
        ];
    }
}
