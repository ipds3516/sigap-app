import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiRequest } from '@/lib/api';
import type { User, UserSession } from '@/types/models';

export const AUTH_QUERY_KEY = ['auth', 'user'] as const;
export const SESSIONS_QUERY_KEY = ['auth', 'sessions'] as const;

export function useAuthUser() {
    return useQuery({
        queryKey: AUTH_QUERY_KEY,
        queryFn: async () => {
            try {
                const response = await apiRequest<{ user: User }>('/api/user');
                return response.user;
            } catch (error) {
                if (error instanceof ApiError && error.status === 401) {
                    return null;
                }
                throw error;
            }
        },
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5,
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

export function useSendEmailVerificationOtp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () =>
            apiRequest<{ message: string; retry_after?: number }>(
                '/api/email/verification-otp',
                { method: 'POST' },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
        onError: () => {
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
    });
}

export function useVerifyEmailOtp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (code: string) =>
            apiRequest<{ message: string; user: User }>(
                '/api/email/verify-otp',
                {
                    method: 'POST',
                    body: { code },
                },
            ),
        onSuccess: (data) => {
            queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
    });
}

export function useRequestEmailChangeOtp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (email: string) =>
            apiRequest<{ message: string; retry_after?: number }>(
                '/api/settings/email/request-otp',
                {
                    method: 'POST',
                    body: { email },
                },
            ),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
        onError: () => {
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
    });
}

export function useVerifyEmailChangeOtp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: { email: string; code: string }) =>
            apiRequest<{ message: string; user: User }>(
                '/api/settings/email/verify-change',
                {
                    method: 'POST',
                    body: payload,
                },
            ),
        onSuccess: (data) => {
            queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
            void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
        },
    });
}

export function useForgotPassword() {
    return useMutation({
        mutationFn: (email: string) =>
            apiRequest<{ message: string; retry_after?: number }>(
                '/api/forgot-password',
                {
                    method: 'POST',
                    body: { email },
                },
            ),
    });
}

export function useResetPassword() {
    return useMutation({
        mutationFn: (payload: {
            email: string;
            token: string;
            password: string;
            password_confirmation: string;
        }) =>
            apiRequest<{ message: string }>('/api/reset-password', {
                method: 'POST',
                body: payload,
            }),
    });
}
