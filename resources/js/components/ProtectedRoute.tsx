import { Navigate, Outlet } from 'react-router-dom';
import { SessionCheckLoader } from '@/components/SessionCheckLoader';
import { useAuthUser } from '@/hooks/useAuth';

export function ProtectedRoute() {
    const { data: user, isLoading, isError } = useAuthUser();

    if (isLoading) {
        return <SessionCheckLoader />;
    }

    if (isError || !user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
