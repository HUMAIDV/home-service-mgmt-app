import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore';

function PublicRoute() {
    
    const user = useAuthStore((state) => state.user);

    if (user) {
        if (user.role === 'customer') {
            return <Navigate to="/services" replace />;
        }

        if (user.role === 'partner') {
            return <Navigate to="/pending-requests" replace />;
        }

        if (user.role === 'admin') {
            return <Navigate to="/dashboard" replace />;
        }
    }

    return <Outlet />;
}

export default PublicRoute;