import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute } from '@/components/GuestRoute';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import { AppLayout } from '@/layouts/AppLayout';
import { queryClient } from '@/lib/queryClient';
import { DashboardPage } from '@/pages/DashboardPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotificationLogsPage } from '@/pages/NotificationLogsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { ScheduleDetailPage } from '@/pages/ScheduleDetailPage';
import { ScheduleFormPage } from '@/pages/ScheduleFormPage';
import { SchedulesPage } from '@/pages/SchedulesPage';
import { SecurityPage } from '@/pages/SecurityPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
    const [mounted, setMounted] = useState(false);
    const isMobile = useIsMobile();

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
                                <Route
                                    path="/forgot-password"
                                    element={<ForgotPasswordPage />}
                                />
                                <Route
                                    path="/reset-password"
                                    element={<ResetPasswordPage />}
                                />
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
                                        path="/profile"
                                        element={<ProfilePage />}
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
