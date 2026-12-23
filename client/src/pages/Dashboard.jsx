import { useEffect, useState } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, lowStockRes] = await Promise.all([
          api.get('/reports/stats'),
          api.get('/reports/low-stock'),
        ]);
        setStats(statsRes.data);
        setLowStock(lowStockRes.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load dashboard data.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="p-6 text-slate-500">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Sales',
      value: `$${Number(stats?.totalSales || 0).toFixed(2)}`,
      icon: DollarSign,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Customers',
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      iconBg: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Low Stock Items',
      value: stats?.lowStockCount ?? 0,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 text-red-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5 flex items-center gap-4">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">
                  {card.label}
                </p>
                <p className="text-xl font-bold text-slate-800 mt-0.5 truncate">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-800">
            Low Stock Products
          </h3>
        </div>
        {lowStock.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No low-stock products.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-medium">
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">SKU</th>
                  <th className="py-3 px-6">Stock</th>
                  <th className="py-3 px-6">Min Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3 px-6 font-medium text-slate-800">
                      {item.name}
                    </td>
                    <td className="py-3 px-6 text-slate-500">{item.sku}</td>
                    <td className="py-3 px-6">
                      <span className="px-2.5 py-0.5 text-xs font-medium bg-red-50 text-red-700 rounded-full">
                        {item.stock} left
                      </span>
                    </td>
                    <td className="py-3 px-6 text-slate-500">
                      {item.minStock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
