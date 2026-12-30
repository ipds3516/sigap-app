import type { ColumnDef } from '@tanstack/react-table';
import {
    CalendarRange,
    Eye,
    LayoutGrid,
    List,
    MoreHorizontal,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Table2,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
    DataTable,
    DataTableColumnHeader,
    DataTablePagination,
} from '@/components/DataTable';
import { SafeHtmlContent } from '@/components/SafeHtmlContent';
import { SchedulesCalendarView } from '@/components/SchedulesCalendarView';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    useDeleteSchedule,
    useSchedules,
    useToggleSchedule,
} from '@/hooks/useSchedules';
import type { Schedule, ScheduleCategory, ScheduleType } from '@/types/models';

const DAYS_OF_WEEK = [
    { value: 1, label: 'Sen' },
    { value: 2, label: 'Sel' },
    { value: 3, label: 'Rab' },
    { value: 4, label: 'Kam' },
    { value: 5, label: 'Jum' },
    { value: 6, label: 'Sab' },
    { value: 7, label: 'Min' },
];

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

function formatRecurrence(schedule: Schedule): string {
    if (schedule.schedule_type === 'daily') {
        return 'Setiap Hari';
    }
    if (schedule.schedule_type === 'once') {
        return schedule.scheduled_date ?? '-';
    }
    if (schedule.schedule_type === 'monthly') {
        return `Tanggal ${schedule.day_of_month ?? 1} tiap bulan`;
    }
    if (schedule.schedule_type === 'weekly') {
        const names = (schedule.days_of_week ?? [])
            .map((d) => DAYS_OF_WEEK.find((day) => day.value === d)?.label)
            .filter(Boolean);
        return names.length > 0 ? names.join(', ') : '-';
    }
    return '-';
}

const DEFAULT_SORT_BY = 'start_time';
const DEFAULT_SORT_DIR = 'asc' as const;
const DEFAULT_PER_PAGE = 10;

export function SchedulesPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeView =
        searchParams.get('view') === 'calendar' ? 'calendar' : 'list';

    const [displayStyle, setDisplayStyle] = useState<'table' | 'grid'>('table');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [searchInput, setSearchInput] = useState<string>('');
    const [debouncedSearch, setDebouncedSearch] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_BY);
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>(DEFAULT_SORT_DIR);
    const [page, setPage] = useState<number>(1);
    const [perPage, setPerPage] = useState<number>(DEFAULT_PER_PAGE);
    const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput);
            setPage(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const { data, isLoading } = useSchedules({
        schedule_type: typeFilter,
        category: categoryFilter,
        is_active: statusFilter,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_dir: sortDir,
        page,
        per_page: perPage,
    });

    const schedules = data?.data ?? [];
    const meta = data?.meta;

    const toggleMutation = useToggleSchedule();
    const deleteMutation = useDeleteSchedule();

    const hasActiveFilters =
        typeFilter !== 'all' ||
        categoryFilter !== 'all' ||
        statusFilter !== 'all' ||
        searchInput.trim() !== '' ||
        sortBy !== DEFAULT_SORT_BY ||
        sortDir !== DEFAULT_SORT_DIR;

    const handleResetFilters = () => {
        setTypeFilter('all');
        setCategoryFilter('all');
        setStatusFilter('all');
        setSearchInput('');
        setDebouncedSearch('');
        setSortBy(DEFAULT_SORT_BY);
        setSortDir(DEFAULT_SORT_DIR);
        setPage(1);
    };

    const handleSortChange = (columnId: string) => {
        if (sortBy === columnId) {
            setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortBy(columnId);
            setSortDir('asc');
        }
        setPage(1);
    };

    const handleToggle = async (schedule: Schedule) => {
        try {
            const res = await toggleMutation.mutateAsync(schedule.id);
            toast.success(res.message);
        } catch {
            toast.error('Gagal mengubah status jadwal.');
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }
        try {
            const res = await deleteMutation.mutateAsync(deleteTarget.id);
            toast.success(res.message);
            setDeleteTarget(null);
        } catch {
            toast.error('Gagal menghapus jadwal.');
        }
    };

    const renderActionMenu = (schedule: Schedule) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Menu aksi jadwal"
                >
                    <MoreHorizontal className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to={`/schedules/${schedule.id}`}>
                        <Eye className="mr-2 size-4" />
                        Lihat Detail
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to={`/schedules/${schedule.id}/edit`}>
                        <Pencil className="mr-2 size-4" />
                        Edit Jadwal
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    variant="destructive"
                    className="cursor-pointer"
                    onClick={() => setDeleteTarget(schedule)}
                >
                    <Trash2 className="mr-2 size-4" />
                    Hapus
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    const columns = useMemo<ColumnDef<Schedule>[]>(
        () => [
            {
                accessorKey: 'title',
                header: () => (
                    <DataTableColumnHeader
                        title="Kegiatan & Catatan"
                        columnId="title"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => {
                    const schedule = row.original;
                    return (
                        <div className="max-w-md space-y-1">
                            <Link
                                to={`/schedules/${schedule.id}`}
                                className="font-medium break-words hover:underline"
                            >
                                {schedule.title}
                            </Link>
                            {schedule.location && (
                                <div className="text-xs break-words text-muted-foreground">
                                    Lokasi: {schedule.location}
                                </div>
                            )}
                            {schedule.description_html && (
                                <div className="line-clamp-2 pt-0.5 text-muted-foreground">
                                    <SafeHtmlContent
                                        html={schedule.description_html}
                                    />
                                </div>
                            )}
                        </div>
                    );
                },
            },
            {
                accessorKey: 'category',
                header: () => (
                    <DataTableColumnHeader
                        title="Kategori"
                        columnId="category"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => (
                    <Badge variant="outline">
                        {CATEGORY_LABELS[row.original.category] ??
                            row.original.category}
                    </Badge>
                ),
            },
            {
                accessorKey: 'start_time',
                header: () => (
                    <DataTableColumnHeader
                        title="Pola & Waktu"
                        columnId="start_time"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => {
                    const schedule = row.original;
                    return (
                        <div className="flex flex-col gap-1">
                            <Badge variant="secondary" className="w-fit">
                                {TYPE_LABELS[schedule.schedule_type]}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                                {formatRecurrence(schedule)}
                            </span>
                            <span className="text-xs font-medium">
                                {schedule.start_time}
                                {schedule.end_time
                                    ? ` - ${schedule.end_time}`
                                    : ''}{' '}
                                WIB
                            </span>
                        </div>
                    );
                },
            },
            {
                accessorKey: 'is_active',
                header: () => (
                    <DataTableColumnHeader
                        title="Aktif"
                        columnId="is_active"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => (
                    <Switch
                        checked={row.original.is_active}
                        onCheckedChange={() => void handleToggle(row.original)}
                        aria-label="Aktifkan jadwal"
                    />
                ),
            },
            {
                id: 'actions',
                header: () => <div className="text-right">Aksi</div>,
                cell: ({ row }) => (
                    <div className="flex justify-end">
                        {renderActionMenu(row.original)}
                    </div>
                ),
            },
        ],
        [sortBy, sortDir],
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight">
                        Manajemen Jadwal Kegiatan
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Atur jadwal rutin harian, mingguan, bulanan, maupun
                        agenda insidental.
                    </p>
                </div>
                <Button asChild className="w-full sm:w-auto">
                    <Link to="/schedules/create">
                        <Plus className="mr-2 size-4" />
                        Tambah Jadwal
                    </Link>
                </Button>
            </div>

            <Tabs
                value={activeView}
                onValueChange={(value) => {
                    if (value === 'calendar') {
                        setSearchParams({ view: 'calendar' });
                    } else {
                        setSearchParams({});
                    }
                }}
                className="space-y-4"
            >
                <TabsList className="grid w-full grid-cols-2 sm:inline-flex sm:w-fit">
                    <TabsTrigger value="list">
                        <List className="mr-2 size-4" />
                        Daftar Jadwal
                    </TabsTrigger>
                    <TabsTrigger value="calendar">
                        <CalendarRange className="mr-2 size-4" />
                        Kalender
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="list" className="mt-0 space-y-4">
                    {/* Toolbar Filter, Sort & View Style Switcher */}
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <Tabs
                                value={typeFilter}
                                onValueChange={(value) => {
                                    setTypeFilter(value);
                                    setPage(1);
                                }}
                                className="w-full lg:w-auto"
                            >
                                <TabsList className="flex h-auto w-full flex-wrap justify-start lg:w-auto">
                                    <TabsTrigger value="all">Semua</TabsTrigger>
                                    <TabsTrigger value="daily">
                                        Harian
                                    </TabsTrigger>
                                    <TabsTrigger value="weekly">
                                        Mingguan
                                    </TabsTrigger>
                                    <TabsTrigger value="monthly">
                                        Bulanan
                                    </TabsTrigger>
                                    <TabsTrigger value="once">
                                        Sekali
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <div className="flex w-fit items-center justify-end gap-1 self-end rounded-full border p-1 lg:self-auto">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        displayStyle === 'table'
                                            ? 'secondary'
                                            : 'ghost'
                                    }
                                    className="h-7 rounded-full px-2.5 text-xs"
                                    onClick={() => setDisplayStyle('table')}
                                >
                                    <Table2 className="mr-1.5 size-3.5" />
                                    Tabel
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        displayStyle === 'grid'
                                            ? 'secondary'
                                            : 'ghost'
                                    }
                                    className="h-7 rounded-full px-2.5 text-xs"
                                    onClick={() => setDisplayStyle('grid')}
                                >
                                    <LayoutGrid className="mr-1.5 size-3.5" />
                                    Grid
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                            <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
                                <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                                <Input
                                    placeholder="Cari judul atau lokasi..."
                                    className="pl-8"
                                    value={searchInput}
                                    onChange={(e) =>
                                        setSearchInput(e.target.value)
                                    }
                                />
                            </div>

                            <Select
                                value={categoryFilter}
                                onValueChange={(value) => {
                                    setCategoryFilter(value);
                                    setPage(1);
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kategori
                                    </SelectItem>
                                    <SelectItem value="rapat">Rapat</SelectItem>
                                    <SelectItem value="kunjungan">
                                        Kunjungan
                                    </SelectItem>
                                    <SelectItem value="apel">Apel</SelectItem>
                                    <SelectItem value="koordinasi">
                                        Koordinasi
                                    </SelectItem>
                                    <SelectItem value="lainnya">
                                        Lainnya
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={statusFilter}
                                onValueChange={(value) => {
                                    setStatusFilter(value);
                                    setPage(1);
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-36">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status
                                    </SelectItem>
                                    <SelectItem value="true">Aktif</SelectItem>
                                    <SelectItem value="false">
                                        Nonaktif
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            {displayStyle === 'grid' && (
                                <Select
                                    value={`${sortBy}:${sortDir}`}
                                    onValueChange={(value) => {
                                        const [col, dir] = value.split(':');
                                        setSortBy(col);
                                        setSortDir(
                                            dir === 'desc' ? 'desc' : 'asc',
                                        );
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger className="w-full sm:w-44">
                                        <SelectValue placeholder="Urutkan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="start_time:asc">
                                            Jam Mulai (Terawal)
                                        </SelectItem>
                                        <SelectItem value="start_time:desc">
                                            Jam Mulai (Terakhir)
                                        </SelectItem>
                                        <SelectItem value="title:asc">
                                            Judul (A–Z)
                                        </SelectItem>
                                        <SelectItem value="title:desc">
                                            Judul (Z–A)
                                        </SelectItem>
                                        <SelectItem value="created_at:desc">
                                            Terbaru Dibuat
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            )}

                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-full sm:w-auto"
                                    onClick={handleResetFilters}
                                >
                                    <RotateCcw className="mr-1.5 size-3.5" />
                                    Reset Filter
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Konten Data: Tabel TanStack atau Grid Kartu */}
                    {displayStyle === 'table' ? (
                        <DataTable
                            columns={columns}
                            data={schedules}
                            isLoading={isLoading}
                            emptyMessage="Belum ada jadwal kegiatan yang sesuai filter."
                        />
                    ) : isLoading ? (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, idx) => (
                                <div
                                    key={`schedule-skeleton-${idx}`}
                                    className="flex flex-col justify-between gap-3 rounded-lg border p-4"
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 space-y-1.5">
                                                <Skeleton className="h-5 w-3/4" />
                                                <Skeleton className="h-3.5 w-1/2" />
                                            </div>
                                            <Skeleton className="size-7 rounded-md" />
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-3.5 w-full" />
                                            <Skeleton className="h-3.5 w-4/5" />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 border-t pt-3">
                                        <Skeleton className="h-4 w-36" />
                                        <Skeleton className="h-5 w-9 rounded-full" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : schedules.length === 0 ? (
                        <div className="rounded-lg border py-12 text-center text-sm text-muted-foreground">
                            Belum ada jadwal kegiatan yang sesuai filter.
                        </div>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {schedules.map((schedule) => (
                                <div
                                    key={schedule.id}
                                    className="flex flex-col justify-between gap-3 rounded-lg border p-4"
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0 space-y-1">
                                                <Link
                                                    to={`/schedules/${schedule.id}`}
                                                    className="block font-semibold break-words hover:underline"
                                                >
                                                    {schedule.title}
                                                </Link>
                                                {schedule.location && (
                                                    <p className="text-xs break-words text-muted-foreground">
                                                        Lokasi:{' '}
                                                        {schedule.location}
                                                    </p>
                                                )}
                                            </div>
                                            {renderActionMenu(schedule)}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <Badge variant="outline">
                                                {CATEGORY_LABELS[
                                                    schedule.category
                                                ] ?? schedule.category}
                                            </Badge>
                                            <Badge variant="secondary">
                                                {
                                                    TYPE_LABELS[
                                                        schedule.schedule_type
                                                    ]
                                                }
                                            </Badge>
                                        </div>

                                        {schedule.description_html && (
                                            <div className="line-clamp-2 min-w-0 break-words text-muted-foreground">
                                                <SafeHtmlContent
                                                    html={
                                                        schedule.description_html
                                                    }
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-2 border-t pt-3">
                                        <div className="text-xs text-muted-foreground">
                                            <span className="font-medium text-foreground">
                                                {schedule.start_time}
                                                {schedule.end_time
                                                    ? ` - ${schedule.end_time}`
                                                    : ''}{' '}
                                                WIB
                                            </span>
                                            <span>
                                                {' '}
                                                · {formatRecurrence(schedule)}
                                            </span>
                                        </div>
                                        <Switch
                                            checked={schedule.is_active}
                                            onCheckedChange={() =>
                                                void handleToggle(schedule)
                                            }
                                            aria-label="Aktifkan jadwal"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {meta && (
                        <DataTablePagination
                            meta={meta}
                            onPageChange={setPage}
                            onPerPageChange={(value) => {
                                setPerPage(value);
                                setPage(1);
                            }}
                        />
                    )}
                </TabsContent>

                <TabsContent value="calendar" className="mt-0">
                    <SchedulesCalendarView />
                </TabsContent>
            </Tabs>

            <AlertDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Jadwal?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus jadwal{' '}
                            <strong>{deleteTarget?.title}</strong>? Tindakan ini
                            tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => void handleDelete()}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
