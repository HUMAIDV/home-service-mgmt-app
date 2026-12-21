import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import Loader from '../components/common/Loader';

function ProtectedRoute({ allowedRoles }) {
    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);

    if (loading) {
        return (<Loader />);
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;