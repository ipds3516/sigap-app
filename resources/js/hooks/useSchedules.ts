import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type {
    DashboardSummary,
    PaginatedResponse,
    Schedule,
    SchedulePayload,
} from '@/types/models';

export const DASHBOARD_QUERY_KEY = ['dashboard', 'summary'] as const;
export const SCHEDULES_QUERY_KEY = ['schedules'] as const;

export function useDashboardSummary() {
    return useQuery({
        queryKey: DASHBOARD_QUERY_KEY,
        queryFn: () => apiRequest<DashboardSummary>('/api/dashboard/summary'),
    });
}

export interface ScheduleFilters {
    schedule_type?: string;
    category?: string;
    is_active?: string;
    search?: string;
    sort_by?: string;
    sort_dir?: 'asc' | 'desc';
    page?: number;
    per_page?: number;
}

export function useSchedules(filters: ScheduleFilters = {}) {
    const params = new URLSearchParams();
    if (filters.schedule_type && filters.schedule_type !== 'all') {
        params.set('schedule_type', filters.schedule_type);
    }
    if (filters.category && filters.category !== 'all') {
        params.set('category', filters.category);
    }
    if (filters.is_active && filters.is_active !== 'all') {
        params.set('is_active', filters.is_active);
    }
    if (filters.search && filters.search.trim() !== '') {
        params.set('search', filters.search.trim());
    }
    if (filters.sort_by) {
        params.set('sort_by', filters.sort_by);
    }
    if (filters.sort_dir) {
        params.set('sort_dir', filters.sort_dir);
    }
    if (filters.page && filters.page > 1) {
        params.set('page', String(filters.page));
    }
    if (filters.per_page) {
        params.set('per_page', String(filters.per_page));
    }

    const queryString = params.toString();
    const url = queryString
        ? `/api/schedules?${queryString}`
        : '/api/schedules';

    return useQuery({
        queryKey: [...SCHEDULES_QUERY_KEY, filters],
        queryFn: () => apiRequest<PaginatedResponse<Schedule>>(url),
    });
}

export function useSchedule(id: string | undefined) {
    return useQuery({
        queryKey: [...SCHEDULES_QUERY_KEY, id],
        queryFn: async () => {
            const response = await apiRequest<{ data: Schedule }>(
                `/api/schedules/${id}`,
            );
            return response.data;
        },
        enabled: Boolean(id),
    });
}

export interface CalendarSchedulesResponse {
    month: string;
    days: Record<string, Schedule[]>;
}

export function useCalendarSchedules(month: string) {
    return useQuery({
        queryKey: [...SCHEDULES_QUERY_KEY, 'calendar', month],
        queryFn: () =>
            apiRequest<CalendarSchedulesResponse>(
                `/api/schedules/calendar?month=${encodeURIComponent(month)}`,
            ),
    });
}

export function useCreateSchedule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: SchedulePayload) =>
            apiRequest<{ message: string; data: Schedule }>('/api/schedules', {
                method: 'POST',
                body: payload,
            }),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SCHEDULES_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
            });
        },
    });
}

export function useUpdateSchedule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: SchedulePayload;
        }) =>
            apiRequest<{ message: string; data: Schedule }>(
                `/api/schedules/${id}`,
                {
                    method: 'PUT',
                    body: payload,
                },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SCHEDULES_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
            });
        },
    });
}

export function useToggleSchedule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) =>
            apiRequest<{ message: string; data: Schedule }>(
                `/api/schedules/${id}/toggle`,
                {
                    method: 'PATCH',
                },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SCHEDULES_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
            });
        },
    });
}

export function useDeleteSchedule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) =>
            apiRequest<{ message: string }>(`/api/schedules/${id}`, {
                method: 'DELETE',
            }),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SCHEDULES_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
            });
        },
    });
}
