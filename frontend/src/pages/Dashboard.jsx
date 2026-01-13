import { useAuth } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import StaffDashboard from './StaffDashboard';

const Dashboard = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (user?.role === 'Admin') {
    return <AdminDashboard />;
  }

  return <StaffDashboard />;
};

export default Dashboard;

