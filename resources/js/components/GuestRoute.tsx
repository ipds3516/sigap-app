import { Navigate, Outlet } from 'react-router-dom';
import { SessionCheckLoader } from '@/components/SessionCheckLoader';
import { useAuthUser } from '@/hooks/useAuth';

export function GuestRoute() {
    const { data: user, isLoading } = useAuthUser();

    if (isLoading) {
        return <SessionCheckLoader />;
    }

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
