import {
    addMonths,
    eachDayOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    isSameMonth,
    isToday,
    startOfMonth,
    startOfWeek,
    subMonths,
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeHtmlContent } from '@/components/SafeHtmlContent';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useCalendarSchedules } from '@/hooks/useSchedules';
import { cn } from '@/lib/utils';
import type { Schedule, ScheduleCategory } from '@/types/models';

const WEEKDAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const CATEGORY_LABELS: Record<ScheduleCategory, string> = {
    rapat: 'Rapat',
    kunjungan: 'Kunjungan',
    apel: 'Apel',
    koordinasi: 'Koordinasi',
    lainnya: 'Lainnya',
};

const MAX_VISIBLE_EVENTS = 3;

export function SchedulesCalendarView() {
    const [visibleMonth, setVisibleMonth] = useState<Date>(() => new Date());
    const [modalDate, setModalDate] = useState<Date | null>(null);

    const monthKey = format(visibleMonth, 'yyyy-MM');
    const { data, isLoading, isError } = useCalendarSchedules(monthKey);

    const calendarDays = useMemo(() => {
        const monthStart = startOfMonth(visibleMonth);
        const monthEnd = endOfMonth(visibleMonth);
        const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
        const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

        return eachDayOfInterval({ start: gridStart, end: gridEnd });
    }, [visibleMonth]);

    const modalDateKey = modalDate ? format(modalDate, 'yyyy-MM-dd') : null;
    const modalSchedules: Schedule[] = modalDateKey
        ? (data?.days[modalDateKey] ?? [])
        : [];
    const modalDateLabel = modalDate
        ? format(modalDate, 'EEEE, dd MMMM yyyy', { locale: idLocale })
        : '';

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setVisibleMonth(new Date())}
                >
                    Hari Ini
                </Button>
                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() =>
                            setVisibleMonth((prev) => subMonths(prev, 1))
                        }
                        aria-label="Bulan sebelumnya"
                    >
                        <ChevronLeft className="size-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() =>
                            setVisibleMonth((prev) => addMonths(prev, 1))
                        }
                        aria-label="Bulan berikutnya"
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
                <h3 className="ml-1 text-base font-semibold tracking-tight capitalize md:text-lg">
                    {format(visibleMonth, 'MMMM yyyy', {
                        locale: idLocale,
                    })}
                </h3>
            </div>

            {isError && (
                <Alert variant="destructive">
                    <AlertTitle>Gagal memuat kalender</AlertTitle>
                    <AlertDescription>
                        Terjadi kesalahan saat mengambil data agenda bulanan.
                    </AlertDescription>
                </Alert>
            )}

            <div className="overflow-hidden rounded-lg border bg-background">
                <div className="overflow-x-auto">
                    <div className="min-w-[760px]">
                        <div className="grid grid-cols-7 border-b bg-muted/40">
                            {WEEKDAY_HEADERS.map((dayName) => (
                                <div
                                    key={dayName}
                                    className="border-r px-3 py-2 text-center text-xs font-semibold tracking-wider text-muted-foreground uppercase last:border-r-0"
                                >
                                    {dayName}
                                </div>
                            ))}
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-7">
                                {Array.from({ length: 35 }).map((_, idx) => (
                                    <div
                                        key={idx}
                                        className="min-h-[120px] border-r border-b p-2 last:border-r-0"
                                    >
                                        <Skeleton className="mb-2 h-5 w-6" />
                                        <Skeleton className="h-5 w-full" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-7">
                                {calendarDays.map((day) => {
                                    const dateKey = format(day, 'yyyy-MM-dd');
                                    const inCurrentMonth = isSameMonth(
                                        day,
                                        visibleMonth,
                                    );
                                    const today = isToday(day);
                                    const daySchedules = inCurrentMonth
                                        ? (data?.days[dateKey] ?? [])
                                        : [];
                                    const visibleEvents = daySchedules.slice(
                                        0,
                                        MAX_VISIBLE_EVENTS,
                                    );
                                    const hiddenCount =
                                        daySchedules.length -
                                        visibleEvents.length;

                                    return (
                                        <div
                                            key={dateKey}
                                            className={cn(
                                                'flex min-h-[124px] flex-col border-r border-b p-2 [&:nth-child(7n)]:border-r-0',
                                                !inCurrentMonth &&
                                                    'bg-muted/30 text-muted-foreground',
                                            )}
                                        >
                                            <div className="mb-1.5 flex items-center justify-between">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        inCurrentMonth &&
                                                        setModalDate(day)
                                                    }
                                                    className={cn(
                                                        'flex size-7 items-center justify-center rounded-full text-xs font-medium',
                                                        today &&
                                                            'bg-primary font-semibold text-primary-foreground',
                                                        !today &&
                                                            inCurrentMonth &&
                                                            'hover:bg-accent',
                                                    )}
                                                >
                                                    {format(day, 'd')}
                                                </button>
                                                {daySchedules.length > 0 && (
                                                    <span className="text-[11px] text-muted-foreground">
                                                        {daySchedules.length}{' '}
                                                        agenda
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-1 flex-col gap-1">
                                                {visibleEvents.map(
                                                    (schedule) => (
                                                        <Link
                                                            key={schedule.id}
                                                            to={`/schedules/${schedule.id}`}
                                                            title={`${schedule.start_time} WIB - ${schedule.title}`}
                                                            className="block truncate rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
                                                        >
                                                            <span className="mr-1 font-semibold">
                                                                {
                                                                    schedule.start_time
                                                                }
                                                            </span>
                                                            <span>
                                                                {schedule.title}
                                                            </span>
                                                        </Link>
                                                    ),
                                                )}

                                                {hiddenCount > 0 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="xs"
                                                        className="h-6 justify-start px-1.5 text-xs text-muted-foreground"
                                                        onClick={() =>
                                                            setModalDate(day)
                                                        }
                                                    >
                                                        +{hiddenCount} lainnya
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Dialog
                open={modalDate !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setModalDate(null);
                    }
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Agenda: {modalDateLabel}</DialogTitle>
                        <DialogDescription>
                            Daftar seluruh kegiatan aktif pada tanggal ini.
                        </DialogDescription>
                    </DialogHeader>

                    {modalSchedules.length === 0 ? (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            Tidak ada agenda kegiatan pada tanggal ini.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {modalSchedules.map((schedule) => (
                                <div
                                    key={schedule.id}
                                    className="rounded-lg border p-3.5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="font-semibold">
                                                    {schedule.title}
                                                </h4>
                                                <Badge variant="outline">
                                                    {CATEGORY_LABELS[
                                                        schedule.category
                                                    ] ?? schedule.category}
                                                </Badge>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="size-3.5" />
                                                    {schedule.start_time}
                                                    {schedule.end_time
                                                        ? ` - ${schedule.end_time}`
                                                        : ''}{' '}
                                                    WIB
                                                </span>
                                                {schedule.location && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="size-3.5" />
                                                        {schedule.location}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                to={`/schedules/${schedule.id}`}
                                            >
                                                Lihat Detail
                                            </Link>
                                        </Button>
                                    </div>

                                    {schedule.description_html && (
                                        <div className="mt-2.5 line-clamp-2 border-t pt-2.5 text-muted-foreground">
                                            <SafeHtmlContent
                                                html={schedule.description_html}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
