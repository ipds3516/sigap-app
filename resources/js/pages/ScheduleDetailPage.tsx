import {
    ArrowLeft,
    CalendarDays,
    Clock,
    MapPin,
    Pencil,
    Repeat,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SafeHtmlContent } from '@/components/SafeHtmlContent';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useSchedule } from '@/hooks/useSchedules';
import type { Schedule, ScheduleCategory, ScheduleType } from '@/types/models';

const DAYS_MAP: Record<number, string> = {
    1: 'Senin',
    2: 'Selasa',
    3: 'Rabu',
    4: 'Kamis',
    5: 'Jumat',
    6: 'Sabtu',
    7: 'Minggu',
};

const CATEGORY_LABELS: Record<ScheduleCategory, string> = {
    rapat: 'Rapat',
    kunjungan: 'Kunjungan',
    apel: 'Apel',
    koordinasi: 'Koordinasi',
    lainnya: 'Lainnya',
};

const TYPE_LABELS: Record<ScheduleType, string> = {
    daily: 'Harian',
    weekly: 'Mingguan',
    monthly: 'Bulanan',
    once: 'Sekali',
};

function formatRecurrenceDetail(schedule: Schedule): string {
    if (schedule.schedule_type === 'daily') {
        return 'Setiap Hari';
    }
    if (schedule.schedule_type === 'once') {
        return schedule.scheduled_date ?? '-';
    }
    if (schedule.schedule_type === 'monthly') {
        return `Setiap tanggal ${schedule.day_of_month ?? 1}`;
    }
    if (schedule.schedule_type === 'weekly') {
        const days = (schedule.days_of_week ?? [])
            .map((d) => DAYS_MAP[d])
            .filter(Boolean);
        return days.length > 0 ? `Setiap ${days.join(', ')}` : '-';
    }
    return '-';
}

export function ScheduleDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: schedule, isLoading, isError } = useSchedule(id);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Skeleton className="h-8 w-24" />
                    <div className="flex gap-2">
                        <Skeleton className="h-8 w-28" />
                        <Skeleton className="h-8 w-36" />
                    </div>
                </div>
                <div className="grid items-start gap-8 lg:grid-cols-12">
                    <aside className="order-1 min-w-0 space-y-4 rounded-lg border bg-muted/30 p-5 lg:order-2 lg:col-span-4">
                        <div className="space-y-1.5">
                            <Skeleton className="h-5 w-36" />
                            <Skeleton className="h-4 w-48" />
                        </div>
                        <div className="flex gap-2">
                            <Skeleton className="h-5 w-14 rounded-full" />
                            <Skeleton className="h-5 w-16 rounded-full" />
                            <Skeleton className="h-5 w-16 rounded-full" />
                        </div>
                        <Separator />
                        <div className="space-y-4">
                            {Array.from({ length: 3 }).map((_, idx) => (
                                <div
                                    key={`meta-skeleton-${idx}`}
                                    className="flex items-start gap-3"
                                >
                                    <Skeleton className="mt-0.5 size-4 rounded" />
                                    <div className="flex-1 space-y-1">
                                        <Skeleton className="h-3 w-24" />
                                        <Skeleton className="h-4 w-36" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </aside>

                    <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:col-span-8">
                        <div className="space-y-2">
                            <Skeleton className="h-7 w-3/4" />
                            <Skeleton className="h-4 w-56" />
                        </div>
                        <Separator />
                        <div className="space-y-2.5">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (isError || !schedule) {
        return (
            <div className="space-y-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void navigate(-1)}
                >
                    <ArrowLeft className="mr-2 size-4" />
                    Kembali
                </Button>
                <Alert variant="destructive">
                    <AlertTitle>Jadwal tidak ditemukan</AlertTitle>
                    <AlertDescription>
                        Data jadwal kegiatan tidak tersedia atau Anda tidak
                        memiliki akses.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void navigate(-1)}
                >
                    <ArrowLeft className="mr-2 size-4" />
                    Kembali
                </Button>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link to={`/schedules/${schedule.id}/edit`}>
                            <Pencil className="mr-2 size-4" />
                            Edit Jadwal
                        </Link>
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void navigate('/schedules')}
                    >
                        Kelola Semua Jadwal
                    </Button>
                </div>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-12">
                {/* Metadata Kegiatan: di atas pada mobile, di kanan pada desktop */}
                <aside className="order-1 min-w-0 space-y-4 rounded-lg border bg-muted/30 p-5 lg:order-2 lg:col-span-4">
                    <div className="space-y-1">
                        <h3 className="text-base font-semibold">
                            Informasi Jadwal
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Status, waktu, dan lokasi pelaksanaan
                        </p>
                    </div>
                    <div className="space-y-4 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant={
                                    schedule.is_active ? 'default' : 'secondary'
                                }
                            >
                                {schedule.is_active ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                            <Badge variant="outline">
                                {CATEGORY_LABELS[schedule.category] ??
                                    schedule.category}
                            </Badge>
                            <Badge variant="secondary">
                                {TYPE_LABELS[schedule.schedule_type] ??
                                    schedule.schedule_type}
                            </Badge>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <p className="text-xs text-muted-foreground">
                                        Waktu Pelaksanaan
                                    </p>
                                    <p className="font-medium">
                                        {schedule.start_time}
                                        {schedule.end_time
                                            ? ` - ${schedule.end_time}`
                                            : ''}{' '}
                                        WIB
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Repeat className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <p className="text-xs text-muted-foreground">
                                        Pola Jadwal
                                    </p>
                                    <p className="font-medium">
                                        {formatRecurrenceDetail(schedule)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <p className="text-xs text-muted-foreground">
                                        Lokasi
                                    </p>
                                    <p className="font-medium">
                                        {schedule.location || '-'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Isi Informasi Kegiatan (Tiptap): di bawah pada mobile, di kiri pada desktop */}
                <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:col-span-8">
                    <div className="space-y-1.5">
                        <h2 className="text-xl leading-snug font-semibold break-words md:text-2xl">
                            {schedule.title}
                        </h2>
                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <CalendarDays className="size-3.5 shrink-0" />
                            <span>Catatan &amp; Detail Informasi Kegiatan</span>
                        </p>
                    </div>

                    <Separator />

                    <div className="min-w-0 break-words">
                        {schedule.description_html ? (
                            <SafeHtmlContent
                                html={schedule.description_html}
                                className="text-base leading-relaxed"
                            />
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Tidak ada catatan tambahan untuk kegiatan ini.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
