import { usePage } from '@inertiajs/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute } from '@/components/GuestRoute';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { AppLayout } from '@/layouts/AppLayout';
import { queryClient } from '@/lib/queryClient';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotificationLogsPage } from '@/pages/NotificationLogsPage';
import { ScheduleDetailPage } from '@/pages/ScheduleDetailPage';
import { ScheduleFormPage } from '@/pages/ScheduleFormPage';
import { SchedulesPage } from '@/pages/SchedulesPage';
import { SecurityPage } from '@/pages/SecurityPage';
import { SettingsPage } from '@/pages/SettingsPage';
import type { User } from '@/types/models';

export default function App() {
    const { props } = usePage<{ auth?: { user?: User | null } }>();
    const seededAuthRef = useRef(false);
    const [mounted, setMounted] = useState(false);
    const isMobile = useIsMobile();

    if (!seededAuthRef.current && props.auth !== undefined) {
        queryClient.setQueryData(AUTH_QUERY_KEY, props.auth.user ?? null);
        seededAuthRef.current = true;
    }

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    return (
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <TooltipProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route element={<GuestRoute />}>
                                <Route path="/login" element={<LoginPage />} />
                            </Route>

                            <Route element={<ProtectedRoute />}>
                                <Route element={<AppLayout />}>
                                    <Route
                                        path="/dashboard"
                                        element={<DashboardPage />}
                                    />
                                    <Route
                                        path="/schedules"
                                        element={<SchedulesPage />}
                                    />
                                    <Route
                                        path="/schedules/create"
                                        element={<ScheduleFormPage />}
                                    />
                                    <Route
                                        path="/schedules/:id"
                                        element={<ScheduleDetailPage />}
                                    />
                                    <Route
                                        path="/schedules/:id/edit"
                                        element={<ScheduleFormPage />}
                                    />
                                    <Route
                                        path="/logs"
                                        element={<NotificationLogsPage />}
                                    />
                                    <Route
                                        path="/settings"
                                        element={<SettingsPage />}
                                    />
                                    <Route
                                        path="/security"
                                        element={<SecurityPage />}
                                    />
                                </Route>
                            </Route>

                            <Route
                                path="*"
                                element={<Navigate to="/dashboard" replace />}
                            />
                        </Routes>
                    </BrowserRouter>
                    <Toaster
                        richColors
                        position={isMobile ? 'top-center' : 'bottom-right'}
                        closeButton
                    />
                </TooltipProvider>
            </QueryClientProvider>
        </ThemeProvider>
    );
}
