import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { User, UserSession } from '@/types/models';

export const AUTH_QUERY_KEY = ['auth', 'user'] as const;
export const SESSIONS_QUERY_KEY = ['auth', 'sessions'] as const;

export function useAuthUser() {
    return useQuery({
        queryKey: AUTH_QUERY_KEY,
        queryFn: async () => {
            const response = await apiRequest<{ user: User }>('/api/user');
            return response.user;
        },
        staleTime: 30_000,
        retry: false,
    });
}

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: {
            username: string;
            password: string;
            remember?: boolean;
        }) => {
            return apiRequest<{ message: string; user: User }>('/api/login', {
                method: 'POST',
                body: payload,
            });
        },
        onSuccess: (data) => {
            queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
    });
}

export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            return apiRequest<{ message: string }>('/api/logout', {
                method: 'POST',
            });
        },
        onSuccess: () => {
            queryClient.clear();
        },
    });
}

export function useUpdatePassword() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: {
            current_password: string;
            password: string;
            password_confirmation: string;
        }) =>
            apiRequest<{ message: string }>('/api/settings/password', {
                method: 'PUT',
                body: payload,
            }),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SESSIONS_QUERY_KEY,
            });
        },
    });
}

export function useUserSessions() {
    return useQuery({
        queryKey: SESSIONS_QUERY_KEY,
        queryFn: async () => {
            const response = await apiRequest<{ data: UserSession[] }>(
                '/api/settings/sessions',
            );
            return response.data;
        },
    });
}

export function useRevokeSession() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (sessionId: string) =>
            apiRequest<{ message: string }>(
                `/api/settings/sessions/${encodeURIComponent(sessionId)}`,
                {
                    method: 'DELETE',
                },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SESSIONS_QUERY_KEY,
            });
        },
    });
}

export function useLogoutOtherSessions() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (password: string) =>
            apiRequest<{ message: string }>(
                '/api/settings/sessions/logout-others',
                {
                    method: 'POST',
                    body: { password },
                },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: SESSIONS_QUERY_KEY,
            });
        },
    });
}
