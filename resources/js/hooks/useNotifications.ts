import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { DASHBOARD_QUERY_KEY } from '@/hooks/useSchedules';
import { apiRequest } from '@/lib/api';
import type { NotificationLogsResponse, User } from '@/types/models';

export const NOTIFICATION_LOGS_QUERY_KEY = ['notification-logs'] as const;

export interface NotificationLogFilters {
    status?: string;
    message_type?: string;
    search?: string;
    sort_by?: string;
    sort_dir?: 'asc' | 'desc';
    page?: number;
    per_page?: number;
}

export function useNotificationLogs(filters: NotificationLogFilters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') {
        params.set('status', filters.status);
    }
    if (filters.message_type && filters.message_type !== 'all') {
        params.set('message_type', filters.message_type);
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
        ? `/api/notifications/logs?${queryString}`
        : '/api/notifications/logs';

    return useQuery({
        queryKey: [...NOTIFICATION_LOGS_QUERY_KEY, filters],
        queryFn: () => apiRequest<NotificationLogsResponse>(url),
    });
}

export function useUpdateSettings() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: {
            name: string;
            title: string;
            phone_number: string | null;
            whatsapp_notifications_enabled: boolean;
            daily_summary_time: string;
        }) =>
            apiRequest<{ message: string; user: User }>(
                '/api/settings/profile',
                {
                    method: 'PUT',
                    body: payload,
                },
            ),
        onSuccess: (data) => {
            queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
            void queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
            });
        },
    });
}

export function useTestWhatsapp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () =>
            apiRequest<{ message: string; retry_after?: number }>(
                '/api/settings/test-whatsapp',
                {
                    method: 'POST',
                },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: NOTIFICATION_LOGS_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: DASHBOARD_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: AUTH_QUERY_KEY,
            });
        },
        onError: () => {
            void queryClient.invalidateQueries({
                queryKey: NOTIFICATION_LOGS_QUERY_KEY,
            });
            void queryClient.invalidateQueries({
                queryKey: AUTH_QUERY_KEY,
            });
        },
    });
}
