import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { ChartBarIcon, CubeIcon, QueueListIcon, ArrowLeftOnRectangleIcon, UsersIcon, ArchiveBoxIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminAuth, logoutAdmin } = useAuth();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: ChartBarIcon },
    { name: 'Products Management', path: '/admin/products', icon: CubeIcon },
    { name: 'Customer Management', path: '/admin/customers', icon: UsersIcon },
    { name: 'Order Management', path: '/admin/orders', icon: QueueListIcon },
    { name: 'Stock & Inventory', path: '/admin/inventory', icon: ArchiveBoxIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white flex flex-col fixed inset-y-0 shadow-2xl z-10 transition-transform duration-300">
        <div className="h-16 flex items-center px-6 bg-gray-950 font-bold text-xl tracking-wider">
          <span className="text-primary-500 mr-2">Admin</span> Panel
        </div>
        <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </div>
        <div className="p-4 bg-gray-950">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 text-gray-400 hover:text-white w-full px-4 py-2 transition-colors rounded-lg hover:bg-gray-800"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col overflow-hidden min-h-screen">
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold leading-tight text-gray-900">
              {navItems.find(item => location.pathname.startsWith(item.path))?.name || 'Admin Dashboard'}
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">{adminAuth?.username}</span>
              <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">System Online</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-8 pt-6">
           <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
