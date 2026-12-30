import {
    type ColumnDef,
    flexRender,
    getCoreRowModel,
    type SortingState,
    useReactTable,
} from '@tanstack/react-table';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types/models';

interface DataTableColumnHeaderProps {
    title: string;
    columnId: string;
    sortBy: string;
    sortDir: 'asc' | 'desc';
    onSortChange: (columnId: string) => void;
    className?: string;
}

export function DataTableColumnHeader({
    title,
    columnId,
    sortBy,
    sortDir,
    onSortChange,
    className,
}: DataTableColumnHeaderProps) {
    const isActive = sortBy === columnId;

    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
                '-ml-2.5 h-8 gap-1.5 font-medium text-muted-foreground hover:text-foreground',
                isActive && 'text-foreground',
                className,
            )}
            onClick={() => onSortChange(columnId)}
        >
            <span>{title}</span>
            {isActive ? (
                sortDir === 'asc' ? (
                    <ArrowUp className="size-3.5" />
                ) : (
                    <ArrowDown className="size-3.5" />
                )
            ) : (
                <ArrowUpDown className="size-3.5 opacity-60" />
            )}
        </Button>
    );
}

interface DataTablePaginationProps {
    meta: PaginationMeta;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
}

export function DataTablePagination({
    meta,
    onPageChange,
    onPerPageChange,
}: DataTablePaginationProps) {
    if (meta.last_page <= 1) {
        return null;
    }

    const from = meta.from ?? 0;
    const to = meta.to ?? 0;

    return (
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>
                    {meta.total > 0
                        ? `Menampilkan ${from}–${to} dari ${meta.total} data`
                        : 'Tidak ada data'}
                </span>
                <div className="flex items-center gap-2">
                    <span>Baris:</span>
                    <Select
                        value={String(meta.per_page)}
                        onValueChange={(value) =>
                            onPerPageChange(Number(value))
                        }
                    >
                        <SelectTrigger className="h-8 w-[72px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="15">15</SelectItem>
                            <SelectItem value="25">25</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
                <span className="text-xs text-muted-foreground">
                    Hal {meta.current_page} / {Math.max(1, meta.last_page)}
                </span>
                <div className="flex items-center gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={meta.current_page <= 1}
                        onClick={() =>
                            onPageChange(Math.max(1, meta.current_page - 1))
                        }
                    >
                        <ChevronLeft className="mr-1 size-4" />
                        Sebelumnya
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={meta.current_page >= meta.last_page}
                        onClick={() => onPageChange(meta.current_page + 1)}
                    >
                        Berikutnya
                        <ChevronRight className="ml-1 size-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    sorting?: SortingState;
    isLoading?: boolean;
    emptyMessage?: string;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    sorting = [],
    isLoading = false,
    emptyMessage = 'Tidak ada data yang sesuai filter.',
}: DataTableProps<TData, TValue>) {
    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
        },
        manualSorting: true,
        manualPagination: true,
        manualFiltering: true,
        getCoreRowModel: getCoreRowModel(),
    });

    if (isLoading) {
        return (
            <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {Array.from({ length: 5 }).map((_, rowIndex) => (
                            <TableRow key={`skeleton-row-${rowIndex}`}>
                                {columns.map((_, colIndex) => (
                                    <TableCell
                                        key={`skeleton-cell-${rowIndex}-${colIndex}`}
                                        className="align-top"
                                    >
                                        <Skeleton className="h-5 w-full max-w-[180px]" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="rounded-lg border py-12 text-center text-sm text-muted-foreground">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="rounded-lg border">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <TableHead key={header.id}>
                                    {header.isPlaceholder
                                        ? null
                                        : flexRender(
                                              header.column.columnDef.header,
                                              header.getContext(),
                                          )}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id} className="align-top">
                                    {flexRender(
                                        cell.column.columnDef.cell,
                                        cell.getContext(),
                                    )}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
