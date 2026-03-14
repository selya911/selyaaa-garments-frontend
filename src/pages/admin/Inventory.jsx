import { useEffect, useState } from 'react';
import axios from 'axios';
import { ArchiveBoxIcon, ExclamationTriangleIcon, NoSymbolIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/currency';

const badgeForStock = (stock) => {
  if (stock === 0) return 'bg-red-100 text-red-700';
  if (stock < 10) return 'bg-amber-100 text-amber-700';
  return 'bg-green-100 text-green-700';
};

const Inventory = () => {
  const { API_BASE_URL, adminAuth } = useAuth();
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInventory = async () => {
      if (!adminAuth?.token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`${API_BASE_URL}/reports/inventory`, {
          headers: { Authorization: `Bearer ${adminAuth.token}` },
        });
        setInventory(data);
      } catch (fetchError) {
        setError('Failed to load inventory report');
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [API_BASE_URL, adminAuth]);

  if (loading) return <div className="text-center py-10">Loading inventory...</div>;
  if (error) return <div className="text-center py-10 text-red-600">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Units</p>
            <ArchiveBoxIcon className="h-6 w-6 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{inventory?.totalUnits || 0}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Low Stock Variants</p>
            <ExclamationTriangleIcon className="h-6 w-6 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{inventory?.lowStockCount || 0}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Out of Stock</p>
            <NoSymbolIcon className="h-6 w-6 text-red-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{inventory?.outOfStockCount || 0}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">Stock and Inventory Management</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory?.variants?.length ? (
                inventory.variants.map((variant) => (
                  <tr key={variant._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{variant.product?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{variant.product?.category}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{variant.size} / {variant.color}</td>
                    <td className="px-6 py-4 text-sm font-mono text-gray-600">{variant.sku}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatINR(variant.price)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badgeForStock(variant.stock)}`}>
                        {variant.stock === 0 ? 'Out of stock' : variant.stock < 10 ? 'Limited stock' : 'In stock'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">No inventory records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
