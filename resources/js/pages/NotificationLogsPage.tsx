import type { ColumnDef } from '@tanstack/react-table';
import {
    Copy,
    Eye,
    LayoutGrid,
    MoreHorizontal,
    RefreshCw,
    RotateCcw,
    Search,
    Table2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    DataTable,
    DataTableColumnHeader,
    DataTablePagination,
} from '@/components/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { useNotificationLogs } from '@/hooks/useNotifications';
import type { NotificationLog } from '@/types/models';

const DEFAULT_SORT_BY = 'created_at';
const DEFAULT_SORT_DIR = 'desc' as const;
const DEFAULT_PER_PAGE = 15;

export function NotificationLogsPage() {
    const [displayStyle, setDisplayStyle] = useState<'table' | 'grid'>('table');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [searchInput, setSearchInput] = useState<string>('');
    const [debouncedSearch, setDebouncedSearch] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_BY);
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>(DEFAULT_SORT_DIR);
    const [page, setPage] = useState<number>(1);
    const [perPage, setPerPage] = useState<number>(DEFAULT_PER_PAGE);
    const [selectedLog, setSelectedLog] = useState<NotificationLog | null>(
        null,
    );

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput);
            setPage(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const { data, isLoading, isFetching, refetch } = useNotificationLogs({
        status: statusFilter,
        message_type: typeFilter,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_dir: sortDir,
        page,
        per_page: perPage,
    });

    const logs = data?.data ?? [];
    const meta = data?.meta;

    const hasActiveFilters =
        statusFilter !== 'all' ||
        typeFilter !== 'all' ||
        searchInput.trim() !== '' ||
        sortBy !== DEFAULT_SORT_BY ||
        sortDir !== DEFAULT_SORT_DIR;

    const handleResetFilters = () => {
        setStatusFilter('all');
        setTypeFilter('all');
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
            setSortDir(columnId === 'created_at' ? 'desc' : 'asc');
        }
        setPage(1);
    };

    const handleCopy = async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success(`${label} disalin ke clipboard.`);
        } catch {
            toast.error(`Gagal menyalin ${label.toLowerCase()}.`);
        }
    };

    const renderStatusBadge = (status: NotificationLog['status']) => (
        <Badge
            variant={
                status === 'sent'
                    ? 'default'
                    : status === 'failed'
                      ? 'destructive'
                      : 'secondary'
            }
        >
            {status === 'sent'
                ? 'Terkirim'
                : status === 'failed'
                  ? 'Gagal'
                  : 'Pending'}
        </Badge>
    );

    const renderActionMenu = (log: NotificationLog) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Menu aksi riwayat"
                >
                    <MoreHorizontal className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => setSelectedLog(log)}
                >
                    <Eye className="mr-2 size-4" />
                    Lihat Detail Pesan
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() =>
                        void handleCopy(log.recipient_phone, 'Nomor tujuan')
                    }
                >
                    <Copy className="mr-2 size-4" />
                    Salin Nomor
                </DropdownMenuItem>
                <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() =>
                        void handleCopy(log.message_body, 'Isi pesan')
                    }
                >
                    <Copy className="mr-2 size-4" />
                    Salin Isi Pesan
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    const columns = useMemo<ColumnDef<NotificationLog>[]>(
        () => [
            {
                accessorKey: 'created_at',
                header: () => (
                    <DataTableColumnHeader
                        title="Waktu"
                        columnId="created_at"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => (
                    <span className="text-xs whitespace-nowrap text-muted-foreground">
                        {row.original.sent_at ?? row.original.created_at}
                    </span>
                ),
            },
            {
                accessorKey: 'message_type',
                header: () => (
                    <DataTableColumnHeader
                        title="Jenis"
                        columnId="message_type"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => (
                    <Badge variant="outline">
                        {row.original.message_type === 'daily_summary'
                            ? 'Ringkasan Pagi'
                            : 'Uji Coba'}
                    </Badge>
                ),
            },
            {
                accessorKey: 'recipient_phone',
                header: () => (
                    <DataTableColumnHeader
                        title="Tujuan"
                        columnId="recipient_phone"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => (
                    <span className="text-xs whitespace-nowrap">
                        {row.original.recipient_phone}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: () => (
                    <DataTableColumnHeader
                        title="Status"
                        columnId="status"
                        sortBy={sortBy}
                        sortDir={sortDir}
                        onSortChange={handleSortChange}
                    />
                ),
                cell: ({ row }) => renderStatusBadge(row.original.status),
            },
            {
                accessorKey: 'message_body',
                header: () => <span>Isi Pesan</span>,
                cell: ({ row }) => (
                    <p className="line-clamp-3 max-w-md text-xs break-words whitespace-pre-line text-muted-foreground">
                        {row.original.message_body}
                    </p>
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
                        Riwayat Notifikasi WhatsApp
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Pantau status pengiriman pengingat pagi dan uji coba
                        melalui Fonnte.
                    </p>
                </div>
                <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                >
                    <RefreshCw
                        className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`}
                    />
                    Muat Ulang
                </Button>
            </div>

            {/* Toolbar Filter, Sort, Reset & View Style Switcher */}
            <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                        <div className="relative min-w-0 flex-1 sm:max-w-xs sm:min-w-[200px]">
                            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Cari nomor atau isi pesan..."
                                className="pl-8"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                            />
                        </div>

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
                                <SelectItem value="sent">Terkirim</SelectItem>
                                <SelectItem value="failed">Gagal</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={typeFilter}
                            onValueChange={(value) => {
                                setTypeFilter(value);
                                setPage(1);
                            }}
                        >
                            <SelectTrigger className="w-full sm:w-44">
                                <SelectValue placeholder="Jenis Pesan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Jenis</SelectItem>
                                <SelectItem value="daily_summary">
                                    Ringkasan Pagi
                                </SelectItem>
                                <SelectItem value="test">Uji Coba</SelectItem>
                            </SelectContent>
                        </Select>

                        {displayStyle === 'grid' && (
                            <Select
                                value={`${sortBy}:${sortDir}`}
                                onValueChange={(value) => {
                                    const [col, dir] = value.split(':');
                                    setSortBy(col);
                                    setSortDir(dir === 'asc' ? 'asc' : 'desc');
                                    setPage(1);
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Urutkan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="created_at:desc">
                                        Terbaru
                                    </SelectItem>
                                    <SelectItem value="created_at:asc">
                                        Terlama
                                    </SelectItem>
                                    <SelectItem value="status:asc">
                                        Status (A–Z)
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

                    <div className="flex w-fit items-center justify-end gap-1 self-end rounded-full border p-1 sm:self-auto">
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                displayStyle === 'table' ? 'secondary' : 'ghost'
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
                                displayStyle === 'grid' ? 'secondary' : 'ghost'
                            }
                            className="h-7 rounded-full px-2.5 text-xs"
                            onClick={() => setDisplayStyle('grid')}
                        >
                            <LayoutGrid className="mr-1.5 size-3.5" />
                            Grid
                        </Button>
                    </div>
                </div>
            </div>

            {displayStyle === 'table' ? (
                <DataTable
                    columns={columns}
                    data={logs}
                    isLoading={isLoading}
                    emptyMessage="Belum ada riwayat pengiriman WhatsApp yang sesuai filter."
                />
            ) : isLoading ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, idx) => (
                        <div
                            key={`log-skeleton-${idx}`}
                            className="flex flex-col justify-between gap-3 rounded-lg border p-4"
                        >
                            <div className="space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <Skeleton className="h-5 w-16 rounded-full" />
                                        <Skeleton className="h-5 w-24 rounded-full" />
                                    </div>
                                    <Skeleton className="size-7 rounded-md" />
                                </div>
                                <div className="space-y-1.5">
                                    <Skeleton className="h-3.5 w-full" />
                                    <Skeleton className="h-3.5 w-full" />
                                    <Skeleton className="h-3.5 w-2/3" />
                                </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t pt-2.5">
                                <Skeleton className="h-3.5 w-28" />
                                <Skeleton className="h-3.5 w-24" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : logs.length === 0 ? (
                <div className="rounded-lg border py-12 text-center text-sm text-muted-foreground">
                    Belum ada riwayat pengiriman WhatsApp yang sesuai filter.
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {logs.map((log) => (
                        <div
                            key={log.id}
                            className="flex flex-col justify-between gap-3 rounded-lg border p-4"
                        >
                            <div className="space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {renderStatusBadge(log.status)}
                                        <Badge variant="outline">
                                            {log.message_type ===
                                            'daily_summary'
                                                ? 'Ringkasan Pagi'
                                                : 'Uji Coba'}
                                        </Badge>
                                    </div>
                                    {renderActionMenu(log)}
                                </div>
                                <p className="line-clamp-3 text-xs break-words whitespace-pre-line text-muted-foreground">
                                    {log.message_body}
                                </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t pt-2.5 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    {log.recipient_phone}
                                </span>
                                <span>{log.sent_at ?? log.created_at}</span>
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

            <Dialog
                open={selectedLog !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedLog(null);
                    }
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Detail Log Pengiriman WA</DialogTitle>
                        <DialogDescription>
                            {selectedLog?.sent_at ?? selectedLog?.created_at} ·{' '}
                            {selectedLog?.recipient_phone}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedLog && (
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                                {renderStatusBadge(selectedLog.status)}
                                <Badge variant="outline">
                                    {selectedLog.message_type ===
                                    'daily_summary'
                                        ? 'Ringkasan Pagi'
                                        : 'Uji Coba'}
                                </Badge>
                            </div>
                            <div className="rounded-lg border bg-muted/30 p-3.5 text-xs leading-relaxed break-words whitespace-pre-line">
                                {selectedLog.message_body}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
