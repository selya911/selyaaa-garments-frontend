import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CustomerRoute = () => {
  const { authReady, customerAuth } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-10 w-10 rounded-full border-2 border-slate-300 border-t-slate-900 animate-spin" />
      </div>
    );
  }

  return customerAuth?.token ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
};

export default CustomerRoute;
