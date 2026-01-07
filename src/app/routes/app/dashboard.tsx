import { ContentLayout } from '@/components/layouts';
import AdminDashboard from '@/features/auth/components/admin-components/admin-dashboard';
import { getUserAI } from '@/lib/auth';
import { ROLES } from '@/lib/authorization';
import { useLocation } from 'react-router-dom';

export const DashboardRoute = () => {
  const user = getUserAI();
  const location = useLocation();

  return (
    <ContentLayout title="Dashboard">
      {location.pathname === '/admin/dashboard' ? (
        <AdminDashboard />
      ) : (
        <div className="dashboardBox">Welcome {user?.firstName}</div>
      )}
    </ContentLayout>
  );
};
