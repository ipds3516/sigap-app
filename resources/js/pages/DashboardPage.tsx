import {
    ArrowRight,
    BellRing,
    CalendarCheck2,
    CalendarDays,
    CalendarRange,
    Clock,
    Layers,
    MapPin,
    MessageSquareCheck,
    Plus,
    Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeHtmlContent } from '@/components/SafeHtmlContent';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardSummary } from '@/hooks/useSchedules';
import type { Schedule, ScheduleCategory } from '@/types/models';

const CATEGORY_LABELS: Record<ScheduleCategory, string> = {
    rapat: 'Rapat',
    kunjungan: 'Kunjungan',
    apel: 'Apel',
    koordinasi: 'Koordinasi',
    lainnya: 'Lainnya',
};

const TYPE_LABELS: Record<string, string> = {
    once: 'Sekali',
    daily: 'Harian',
    weekly: 'Mingguan',
    monthly: 'Bulanan',
};

function getScheduleTimeState(
    schedule: Schedule,
    currentTimeWib: string,
    nextScheduleId: string | null,
): { label: string; variant: 'default' | 'secondary' | 'outline' } {
    if (nextScheduleId === schedule.id) {
        return { label: 'Berikutnya', variant: 'default' };
    }

    const endOrStart = schedule.end_time ?? schedule.start_time;
    if (endOrStart < currentTimeWib) {
        return { label: 'Selesai', variant: 'outline' };
    }

    return { label: 'Mendatang', variant: 'secondary' };
}

export function DashboardPage() {
    const { data, isLoading, isError } = useDashboardSummary();

    if (isLoading) {
        return (
            <div className="space-y-6">
                {/* Header Eksekutif Skeleton */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                        <Skeleton className="h-7 w-64" />
                        <Skeleton className="h-4 w-72 max-w-full" />
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Skeleton className="h-9 w-full sm:w-28" />
                        <Skeleton className="h-9 w-full sm:w-36" />
                    </div>
                </div>

                {/* 4 Kartu KPI Skeleton */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <Card key={`kpi-skeleton-${idx}`}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <Skeleton className="h-4 w-28" />
                                <Skeleton className="size-4 rounded" />
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Skeleton className="h-7 w-16" />
                                <Skeleton className="h-3.5 w-36" />
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Konten Utama 2 Kolom Skeleton */}
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    <div className="min-w-0 space-y-6 lg:col-span-8">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div className="space-y-1.5">
                                    <Skeleton className="h-5 w-36" />
                                    <Skeleton className="h-3.5 w-64" />
                                </div>
                                <Skeleton className="h-8 w-28" />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {Array.from({ length: 3 }).map((_, idx) => (
                                    <div
                                        key={`today-skeleton-${idx}`}
                                        className="space-y-2.5 rounded-lg border p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 space-y-2">
                                                <div className="flex gap-2">
                                                    <Skeleton className="h-5 w-20 rounded-full" />
                                                    <Skeleton className="h-5 w-16 rounded-full" />
                                                </div>
                                                <Skeleton className="h-5 w-3/4" />
                                                <Skeleton className="h-3.5 w-44" />
                                            </div>
                                            <Skeleton className="h-8 w-16" />
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div className="space-y-1.5">
                                    <Skeleton className="h-5 w-44" />
                                    <Skeleton className="h-3.5 w-56" />
                                </div>
                                <Skeleton className="h-8 w-28" />
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {Array.from({ length: 3 }).map((_, idx) => (
                                    <div
                                        key={`upcoming-skeleton-${idx}`}
                                        className="space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <Skeleton className="h-4 w-36" />
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                        </div>
                                        <Skeleton className="h-9 w-full rounded-md" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="min-w-0 space-y-6 lg:col-span-4">
                        <Card>
                            <CardHeader className="space-y-1.5">
                                <Skeleton className="h-5 w-44" />
                                <Skeleton className="h-3.5 w-52" />
                            </CardHeader>
                            <CardContent className="space-y-3.5">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                    <div
                                        key={`cat-skeleton-${idx}`}
                                        className="space-y-1.5"
                                    >
                                        <div className="flex justify-between">
                                            <Skeleton className="h-3.5 w-20" />
                                            <Skeleton className="h-3.5 w-14" />
                                        </div>
                                        <Skeleton className="h-2 w-full rounded-full" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <div className="space-y-1.5">
                                    <Skeleton className="h-5 w-36" />
                                    <Skeleton className="h-3.5 w-28" />
                                </div>
                                <Skeleton className="h-8 w-14" />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {Array.from({ length: 3 }).map((_, idx) => (
                                    <div
                                        key={`recent-log-skeleton-${idx}`}
                                        className="flex items-start justify-between gap-2 rounded-lg border p-3"
                                    >
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-4 w-24" />
                                            <Skeleton className="h-3 w-28" />
                                            <Skeleton className="h-3 w-20" />
                                        </div>
                                        <Skeleton className="h-5 w-16 rounded-full" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    if (isError || !data) {
        return (
            <Alert variant="destructive">
                <AlertTitle>Gagal memuat dashboard</AlertTitle>
                <AlertDescription>
                    Terjadi kesalahan saat mengambil ringkasan agenda hari ini.
                </AlertDescription>
            </Alert>
        );
    }

    const reminderBadge =
        data.stats.today_reminder_status === 'sent'
            ? { label: 'Terkirim', variant: 'default' as const }
            : data.stats.today_reminder_status === 'failed'
              ? { label: 'Gagal', variant: 'destructive' as const }
              : { label: 'Menunggu', variant: 'secondary' as const };

    const activePercentage =
        data.stats.total_count > 0
            ? Math.round(
                  (data.stats.active_count / data.stats.total_count) * 100,
              )
            : 0;

    const categoryEntries = (
        Object.keys(CATEGORY_LABELS) as ScheduleCategory[]
    ).map((key) => ({
        key,
        label: CATEGORY_LABELS[key],
        count: data.category_breakdown[key] ?? 0,
    }));

    const maxCategoryCount = Math.max(
        1,
        ...categoryEntries.map((item) => item.count),
    );

    return (
        <div className="space-y-6">
            {/* Header Eksekutif */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                    <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                        {data.greeting}, {data.user_name}
                    </h2>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                        <span>{data.today_label}</span>
                        <span>•</span>
                        <span>{data.current_time_wib} WIB</span>
                        <span>•</span>
                        <span className="truncate">{data.user_title}</span>
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button
                        variant="outline"
                        className="w-full sm:w-auto"
                        asChild
                    >
                        <Link to="/schedules?view=calendar">
                            <CalendarRange className="mr-2 size-4" />
                            Kalender
                        </Link>
                    </Button>
                    <Button className="w-full sm:w-auto" asChild>
                        <Link to="/schedules/create">
                            <Plus className="mr-2 size-4" />
                            Tambah Jadwal
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Spotlight Agenda Terdekat */}
            {data.next_schedule && (
                <Card className="border-primary/25 bg-primary/5">
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="default" className="gap-1">
                                    <Sparkles className="size-3" />
                                    Agenda Terdekat
                                </Badge>
                                <Badge variant="outline">
                                    {CATEGORY_LABELS[
                                        data.next_schedule.category
                                    ] ?? data.next_schedule.category}
                                </Badge>
                                <span className="text-xs font-medium text-muted-foreground">
                                    {data.next_schedule.start_time}
                                    {data.next_schedule.end_time
                                        ? ` - ${data.next_schedule.end_time}`
                                        : ''}{' '}
                                    WIB
                                </span>
                            </div>
                            <h3 className="text-base font-semibold break-words sm:text-lg">
                                {data.next_schedule.title}
                            </h3>
                            {data.next_schedule.location && (
                                <p className="flex items-center gap-1.5 text-xs break-words text-muted-foreground">
                                    <MapPin className="size-3.5 shrink-0" />
                                    <span>{data.next_schedule.location}</span>
                                </p>
                            )}
                        </div>
                        <Button
                            size="sm"
                            className="w-full shrink-0 sm:w-auto"
                            asChild
                        >
                            <Link to={`/schedules/${data.next_schedule.id}`}>
                                Lihat Detail
                                <ArrowRight className="ml-1.5 size-3.5" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* 4 Kartu KPI */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Agenda Hari Ini
                        </CardTitle>
                        <CalendarCheck2 className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {data.stats.today_count}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Besok terjadwal {data.stats.tomorrow_count} kegiatan
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Jadwal Aktif
                        </CardTitle>
                        <Layers className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {data.stats.active_count}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {activePercentage}% dari {data.stats.total_count}{' '}
                            total jadwal
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pengingat Pagi WA
                        </CardTitle>
                        <BellRing className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-2xl font-bold">
                                {data.daily_summary_time} WIB
                            </span>
                            <Badge variant={reminderBadge.variant}>
                                {reminderBadge.label}
                            </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {data.whatsapp_notifications_enabled
                                ? data.stats.today_reminder_sent_at
                                    ? `Terkirim pukul ${data.stats.today_reminder_sent_at} WIB`
                                    : 'Pengingat otomatis aktif'
                                : 'Notifikasi WA dinonaktifkan'}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Aktivitas 7 Hari &amp; WA
                        </CardTitle>
                        <MessageSquareCheck className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {data.stats.week_count}
                            <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                                agenda
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {data.stats.sent_this_month} WA terkirim bulan ini
                            {data.stats.failed_this_month > 0
                                ? ` · ${data.stats.failed_this_month} gagal`
                                : ''}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Konten Utama 2 Kolom */}
            <div className="grid items-start gap-6 lg:grid-cols-12">
                {/* Kolom Kiri: Timeline Hari Ini + 3 Hari Ke Depan */}
                <div className="min-w-0 space-y-6 lg:col-span-8">
                    <Card>
                        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle>Agenda Hari Ini</CardTitle>
                                <CardDescription>
                                    Urutan kegiatan aktif untuk hari ini beserta
                                    status waktunya.
                                </CardDescription>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-fit"
                                asChild
                            >
                                <Link to="/schedules">
                                    Kelola Jadwal
                                    <ArrowRight className="ml-1.5 size-3.5" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {data.today_schedules.length === 0 ? (
                                <div className="py-10 text-center text-sm text-muted-foreground">
                                    Tidak ada jadwal kegiatan aktif untuk hari
                                    ini.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {data.today_schedules.map((schedule) => {
                                        const timeState = getScheduleTimeState(
                                            schedule,
                                            data.current_time_wib,
                                            data.next_schedule?.id ?? null,
                                        );

                                        return (
                                            <div
                                                key={schedule.id}
                                                className="rounded-lg border p-4 transition-colors hover:bg-muted/30"
                                            >
                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                    <div className="min-w-0 space-y-1.5">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <Badge
                                                                variant={
                                                                    timeState.variant
                                                                }
                                                            >
                                                                {
                                                                    timeState.label
                                                                }
                                                            </Badge>
                                                            <Badge variant="outline">
                                                                {CATEGORY_LABELS[
                                                                    schedule
                                                                        .category
                                                                ] ??
                                                                    schedule.category}
                                                            </Badge>
                                                            <Badge variant="secondary">
                                                                {TYPE_LABELS[
                                                                    schedule
                                                                        .schedule_type
                                                                ] ??
                                                                    schedule.schedule_type}
                                                            </Badge>
                                                        </div>

                                                        <h3 className="font-semibold break-words">
                                                            {schedule.title}
                                                        </h3>

                                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="size-3.5 shrink-0" />
                                                                {
                                                                    schedule.start_time
                                                                }
                                                                {schedule.end_time
                                                                    ? ` - ${schedule.end_time}`
                                                                    : ''}{' '}
                                                                WIB
                                                            </span>
                                                            {schedule.location && (
                                                                <span className="flex items-center gap-1 break-words">
                                                                    <MapPin className="size-3.5 shrink-0" />
                                                                    {
                                                                        schedule.location
                                                                    }
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="w-full shrink-0 sm:w-auto"
                                                        asChild
                                                    >
                                                        <Link
                                                            to={`/schedules/${schedule.id}`}
                                                        >
                                                            Detail
                                                        </Link>
                                                    </Button>
                                                </div>

                                                {schedule.description_html && (
                                                    <div className="mt-3 line-clamp-3 min-w-0 border-t pt-3 break-words text-muted-foreground">
                                                        <SafeHtmlContent
                                                            html={
                                                                schedule.description_html
                                                            }
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <CalendarDays className="size-4" />
                                    <span>Agenda 3 Hari Ke Depan</span>
                                </CardTitle>
                                <CardDescription>
                                    Pratinjau jadwal untuk persiapan beberapa
                                    hari mendatang.
                                </CardDescription>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-fit"
                                asChild
                            >
                                <Link to="/schedules?view=calendar">
                                    Buka Kalender
                                    <ArrowRight className="ml-1.5 size-3.5" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {data.upcoming_days.map((day, index) => (
                                <div key={day.date} className="space-y-2.5">
                                    {index > 0 && <Separator />}
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-sm font-semibold capitalize">
                                            {day.label}
                                        </span>
                                        <Badge variant="secondary">
                                            {day.count} agenda
                                        </Badge>
                                    </div>
                                    {day.schedules.length === 0 ? (
                                        <p className="text-xs text-muted-foreground">
                                            Tidak ada kegiatan terjadwal.
                                        </p>
                                    ) : (
                                        <div className="space-y-1.5">
                                            {day.schedules
                                                .slice(0, 3)
                                                .map((item) => (
                                                    <Link
                                                        key={item.id}
                                                        to={`/schedules/${item.id}`}
                                                        className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs transition-colors hover:bg-muted/50"
                                                    >
                                                        <span className="min-w-0 truncate font-medium">
                                                            {item.title}
                                                        </span>
                                                        <span className="shrink-0 text-muted-foreground">
                                                            {item.start_time}{' '}
                                                            WIB
                                                        </span>
                                                    </Link>
                                                ))}
                                            {day.schedules.length > 3 && (
                                                <p className="text-xs text-muted-foreground">
                                                    +{day.schedules.length - 3}{' '}
                                                    kegiatan lainnya
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Kolom Kanan: Distribusi Kategori + Riwayat WA Terbaru */}
                <div className="min-w-0 space-y-6 lg:col-span-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Distribusi Kategori Aktif
                            </CardTitle>
                            <CardDescription>
                                Komposisi jadwal aktif berdasarkan jenis
                                kegiatan.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3.5">
                            {categoryEntries.map((item) => {
                                const widthPercent =
                                    item.count > 0
                                        ? Math.max(
                                              8,
                                              Math.round(
                                                  (item.count /
                                                      maxCategoryCount) *
                                                      100,
                                              ),
                                          )
                                        : 0;

                                return (
                                    <div key={item.key} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-medium">
                                                {item.label}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {item.count} jadwal
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-primary transition-all"
                                                style={{
                                                    width: `${widthPercent}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                            <div>
                                <CardTitle className="text-base">
                                    Riwayat WA Terbaru
                                </CardTitle>
                                <CardDescription>
                                    4 pengiriman terakhir.
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link to="/logs">Semua</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {data.recent_logs.length === 0 ? (
                                <p className="py-6 text-center text-xs text-muted-foreground">
                                    Belum ada riwayat pengiriman WA.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {data.recent_logs.map((log) => (
                                        <div
                                            key={log.id}
                                            className="flex items-start justify-between gap-2 rounded-lg border p-3 text-xs"
                                        >
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-medium">
                                                        {log.message_type ===
                                                        'daily_summary'
                                                            ? 'Ringkasan Pagi'
                                                            : 'Uji Coba'}
                                                    </span>
                                                </div>
                                                <p className="truncate text-muted-foreground">
                                                    {log.recipient_phone}
                                                </p>
                                                <p className="text-[11px] text-muted-foreground">
                                                    {log.sent_at ??
                                                        log.created_at}
                                                </p>
                                            </div>
                                            <Badge
                                                variant={
                                                    log.status === 'sent'
                                                        ? 'default'
                                                        : log.status ===
                                                            'failed'
                                                          ? 'destructive'
                                                          : 'secondary'
                                                }
                                                className="shrink-0"
                                            >
                                                {log.status === 'sent'
                                                    ? 'Terkirim'
                                                    : log.status === 'failed'
                                                      ? 'Gagal'
                                                      : 'Pending'}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
