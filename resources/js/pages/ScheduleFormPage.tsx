import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { DatePicker } from '@/components/DatePicker';
import { RichTextEditor } from '@/components/RichTextEditor';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { TimePicker } from '@/components/TimePicker';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
    useCreateSchedule,
    useSchedule,
    useUpdateSchedule,
} from '@/hooks/useSchedules';
import { ApiError } from '@/lib/api';
import type {
    ScheduleCategory,
    SchedulePayload,
    ScheduleType,
} from '@/types/models';

const DAYS_OF_WEEK = [
    { value: 1, label: 'Senin' },
    { value: 2, label: 'Selasa' },
    { value: 3, label: 'Rabu' },
    { value: 4, label: 'Kamis' },
    { value: 5, label: 'Jumat' },
    { value: 6, label: 'Sabtu' },
    { value: 7, label: 'Minggu' },
];

const INITIAL_FORM: SchedulePayload = {
    title: '',
    description_html: '',
    location: '',
    category: 'rapat',
    schedule_type: 'daily',
    scheduled_date: null,
    days_of_week: [1],
    day_of_month: 1,
    start_time: '08:00',
    end_time: '09:00',
    is_active: true,
};

export function ScheduleFormPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const isEdit = Boolean(id);

    const { data: existingSchedule, isLoading, isError } = useSchedule(id);
    const createMutation = useCreateSchedule();
    const updateMutation = useUpdateSchedule();

    const [form, setForm] = useState<SchedulePayload>(INITIAL_FORM);
    const [formError, setFormError] = useState<string | null>(null);

    useEffect(() => {
        if (isEdit && existingSchedule) {
            setForm({
                title: existingSchedule.title,
                description_html: existingSchedule.description_html ?? '',
                location: existingSchedule.location ?? '',
                category: existingSchedule.category,
                schedule_type: existingSchedule.schedule_type,
                scheduled_date: existingSchedule.scheduled_date,
                days_of_week:
                    existingSchedule.days_of_week.length > 0
                        ? existingSchedule.days_of_week
                        : [1],
                day_of_month: existingSchedule.day_of_month ?? 1,
                start_time: existingSchedule.start_time,
                end_time: existingSchedule.end_time,
                is_active: existingSchedule.is_active,
            });
        }
    }, [isEdit, existingSchedule]);

    const toggleDayOfWeek = (dayValue: number) => {
        const current = form.days_of_week ?? [];
        const exists = current.includes(dayValue);
        const next = exists
            ? current.filter((d) => d !== dayValue)
            : [...current, dayValue].sort((a, b) => a - b);
        setForm({ ...form, days_of_week: next });
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError(null);

        const payload: SchedulePayload = {
            ...form,
            location: form.location?.trim() || null,
            end_time: form.end_time?.trim() || null,
            scheduled_date:
                form.schedule_type === 'once' ? form.scheduled_date : null,
            days_of_week:
                form.schedule_type === 'weekly' ? form.days_of_week : null,
            day_of_month:
                form.schedule_type === 'monthly' ? form.day_of_month : null,
        };

        try {
            if (isEdit && id) {
                const res = await updateMutation.mutateAsync({
                    id,
                    payload,
                });
                toast.success(res.message);
                void navigate(`/schedules/${id}`, { replace: true });
            } else {
                const res = await createMutation.mutateAsync(payload);
                toast.success(res.message);
                void navigate('/schedules', { replace: true });
            }
        } catch (error) {
            if (error instanceof ApiError) {
                const firstFieldError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setFormError(firstFieldError ?? error.message);
            } else {
                setFormError('Gagal menyimpan jadwal kegiatan.');
            }
        }
    };

    if (isEdit && isLoading) {
        return (
            <div className="max-w-3xl space-y-6">
                <Skeleton className="h-8 w-24" />
                <div className="space-y-1.5">
                    <Skeleton className="h-7 w-52" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <Separator />
                <div className="space-y-5">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-9 w-full" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-9 w-full" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-9 w-full" />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-9 w-full" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-9 w-full" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-9 w-full" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-44" />
                        <Skeleton className="h-44 w-full rounded-md" />
                    </div>
                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                        <Skeleton className="h-9 w-full sm:w-20" />
                        <Skeleton className="h-9 w-full sm:w-36" />
                    </div>
                </div>
            </div>
        );
    }

    if (isEdit && (isError || !existingSchedule)) {
        return (
            <div className="max-w-3xl space-y-4">
                <Button variant="outline" size="sm" asChild>
                    <Link to="/schedules">
                        <ArrowLeft className="mr-2 size-4" />
                        Kembali ke Jadwal
                    </Link>
                </Button>
                <Alert variant="destructive">
                    <AlertTitle>Jadwal tidak ditemukan</AlertTitle>
                    <AlertDescription>
                        Data jadwal kegiatan yang ingin Anda ubah tidak tersedia
                        atau Anda tidak memiliki akses.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    const isSaving = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void navigate(-1)}
                >
                    <ArrowLeft className="mr-2 size-4" />
                    Kembali
                </Button>
            </div>

            <div className="space-y-1">
                <h2 className="text-xl font-semibold tracking-tight">
                    {isEdit ? 'Edit Jadwal Kegiatan' : 'Tambah Jadwal Kegiatan'}
                </h2>
                <p className="text-sm text-muted-foreground">
                    Lengkapi detail kegiatan. Jadwal aktif akan dirangkum
                    otomatis pada pengingat WhatsApp pagi hari.
                </p>
            </div>

            <Separator />

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
                {formError && (
                    <Alert variant="destructive">
                        <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                )}

                <div className="space-y-2">
                    <Label htmlFor="title">Judul Kegiatan</Label>
                    <Input
                        id="title"
                        placeholder="Masukkan judul kegiatan"
                        value={form.title}
                        onChange={(e) =>
                            setForm({ ...form, title: e.target.value })
                        }
                        required
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label>Kategori</Label>
                        <Select
                            value={form.category}
                            onValueChange={(val) =>
                                setForm({
                                    ...form,
                                    category: val as ScheduleCategory,
                                })
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="rapat">Rapat</SelectItem>
                                <SelectItem value="kunjungan">
                                    Kunjungan
                                </SelectItem>
                                <SelectItem value="apel">Apel</SelectItem>
                                <SelectItem value="koordinasi">
                                    Koordinasi
                                </SelectItem>
                                <SelectItem value="lainnya">Lainnya</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Frekuensi Jadwal</Label>
                        <Select
                            value={form.schedule_type}
                            onValueChange={(val) =>
                                setForm({
                                    ...form,
                                    schedule_type: val as ScheduleType,
                                })
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="daily">
                                    Harian (Setiap Hari)
                                </SelectItem>
                                <SelectItem value="weekly">
                                    Mingguan (Pilih Hari)
                                </SelectItem>
                                <SelectItem value="monthly">
                                    Bulanan (Tanggal Tertentu)
                                </SelectItem>
                                <SelectItem value="once">
                                    Sekali (Tanggal Spesifik)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {form.schedule_type === 'once' && (
                    <div className="space-y-2">
                        <Label htmlFor="scheduled_date">Tanggal</Label>
                        <DatePicker
                            id="scheduled_date"
                            value={form.scheduled_date ?? null}
                            onChange={(dateStr) =>
                                setForm({
                                    ...form,
                                    scheduled_date: dateStr,
                                })
                            }
                        />
                    </div>
                )}

                {form.schedule_type === 'weekly' && (
                    <div className="space-y-2">
                        <Label>Pilih Hari</Label>
                        <div className="flex flex-wrap gap-4 pt-1">
                            {DAYS_OF_WEEK.map((day) => (
                                <label
                                    key={day.value}
                                    className="flex cursor-pointer items-center gap-2 text-sm"
                                >
                                    <Checkbox
                                        checked={(
                                            form.days_of_week ?? []
                                        ).includes(day.value)}
                                        onCheckedChange={() =>
                                            toggleDayOfWeek(day.value)
                                        }
                                    />
                                    <span>{day.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                {form.schedule_type === 'monthly' && (
                    <div className="space-y-2">
                        <Label htmlFor="day_of_month">
                            Tanggal Setiap Bulan (1 - 31)
                        </Label>
                        <Input
                            id="day_of_month"
                            type="number"
                            min={1}
                            max={31}
                            value={form.day_of_month ?? 1}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    day_of_month: Number(e.target.value),
                                })
                            }
                            required
                        />
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                        <Label htmlFor="start_time">Jam Mulai</Label>
                        <TimePicker
                            id="start_time"
                            value={form.start_time}
                            onChange={(val) =>
                                setForm({
                                    ...form,
                                    start_time: val,
                                })
                            }
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="end_time">Jam Selesai (Opsional)</Label>
                        <TimePicker
                            id="end_time"
                            value={form.end_time ?? null}
                            onChange={(val) =>
                                setForm({
                                    ...form,
                                    end_time: val,
                                })
                            }
                            placeholder="Pilih jam selesai"
                            clearable
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">Lokasi (Opsional)</Label>
                        <Input
                            id="location"
                            placeholder="Masukkan lokasi kegiatan"
                            value={form.location ?? ''}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    location: e.target.value,
                                })
                            }
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Detail / Catatan Kegiatan</Label>
                    <RichTextEditor
                        value={form.description_html ?? ''}
                        onChange={(html) =>
                            setForm({ ...form, description_html: html })
                        }
                    />
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={() => void navigate(-1)}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        className="w-full sm:w-auto"
                        disabled={isSaving}
                    >
                        <StableButtonLabel
                            loading={isSaving}
                            idle={isEdit ? 'Simpan Perubahan' : 'Tambah Jadwal'}
                            active="Menyimpan..."
                        />
                    </Button>
                </div>
            </form>
        </div>
    );
}
