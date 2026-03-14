import { useState, useEffect } from 'react';
import axios from 'axios';
import { CurrencyDollarIcon, ShoppingBagIcon, ExclamationTriangleIcon, CubeIcon, UsersIcon, ArchiveBoxIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/currency';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { API_BASE_URL, adminAuth } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      if (!adminAuth?.token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`${API_BASE_URL}/reports/dashboard`, {
          headers: { Authorization: `Bearer ${adminAuth.token}` }
        });
        setStats(data);
      } catch (err) {
        setError('Failed to fetch dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [API_BASE_URL, adminAuth]);

  if (loading) return <div className="text-center py-10">Loading dashboard...</div>;
  if (error) return <div className="text-red-500 text-center py-10">{error}</div>;

  const statCards = [
    { name: 'Total Revenue', value: formatINR(stats?.totalRevenue || 0), icon: CurrencyDollarIcon, color: 'text-green-600', bg: 'bg-green-100' },
    { name: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingBagIcon, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Customer Accounts', value: stats?.customersCount || 0, icon: UsersIcon, color: 'text-cyan-600', bg: 'bg-cyan-100' },
    { name: 'Products in Catalog', value: stats?.catalogCount || 0, icon: CubeIcon, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { name: 'Tracked Variants', value: stats?.productsCount || 0, icon: ArchiveBoxIcon, color: 'text-violet-600', bg: 'bg-violet-100' },
    { name: 'Low Stock Alerts', value: stats?.lowStockVariants?.length || 0, icon: ExclamationTriangleIcon, color: 'text-red-600', bg: 'bg-red-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((item) => (
          <div key={item.name} className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`rounded-xl p-3 ${item.bg}`}>
                    <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                    <dd>
                      <div className="text-2xl font-bold text-gray-900">{item.value}</div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center gap-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-amber-500" /> Low Stock Alerts
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alert</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats?.lowStockVariants?.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-8 text-center text-gray-500">No low stock items</td>
                </tr>
              ) : (
                stats?.lowStockVariants?.map((variant) => (
                  <tr key={variant._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {variant.product?.name || 'Unknown Product'} <span className="text-gray-500 font-normal">({variant.size}, {variant.color})</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{variant.sku}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        Limited stock
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
