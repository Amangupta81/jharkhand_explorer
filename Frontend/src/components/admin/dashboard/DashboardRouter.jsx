import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AdminAuthContext } from '../../../context/AdminAuthContext';

const DashboardRouter = () => {
    const { admin, loading } = useContext(AdminAuthContext);

    if (loading) return null;

    if (!admin) return <Navigate to="/admin/login" />;

    // Redirect to their specific dashboard based on role
    return <Navigate to={`/admin/dashboard/${admin.role === 'superadmin' ? 'super' : admin.role}`} replace />;
};

export default DashboardRouter;
