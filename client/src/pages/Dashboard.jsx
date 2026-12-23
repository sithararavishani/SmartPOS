import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const isCashier = user?.role === 'cashier';

  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [monthlyProfit, setMonthlyProfit] = useState(null);
  const [mySales, setMySales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (isCashier) {
          const { data } = await api.get('/sales/my');
          setMySales(data);
        } else {
          const [statsRes, lowStockRes, trendRes, topRes, profitRes] = await Promise.all([
            api.get('/reports/stats'),
            api.get('/reports/low-stock'),
            api.get('/reports/sales-trend'),
            api.get('/reports/top-products'),
            api.get('/reports/profit?period=monthly'),
          ]);
          setStats(statsRes.data);
          setLowStock(lowStockRes.data);
          setSalesTrend(trendRes.data);
          setTopProducts(topRes.data);
          setMonthlyProfit(profitRes.data);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load dashboard data.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user, isCashier]);

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
        {error}
      </div>
    );
  }

  if (isCashier) {
    const todayStr = new Date().toDateString();
    const todaySales = mySales.filter(
      (s) =>
        new Date(s.createdAt).toDateString() === todayStr &&
        s.orderStatus === 'Completed'
    );
    const todayTotal = todaySales.reduce(
      (sum, s) => sum + Number(s.totalAmount || 0),
      0
    );

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                My Today&apos;s Sales
              </p>
              <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                ${todayTotal.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                My Today&apos;s Orders
              </p>
              <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                {todaySales.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Ready to ring up a sale?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Open the POS Billing terminal to process customer orders.
            </p>
          </div>
          <Link
            to="/pos"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Go to POS Billing</span>
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Sales',
      value: `$${Number(stats?.totalSales || 0).toFixed(2)}`,
      icon: DollarSign,
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    },
    {
      label: 'Total Customers',
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      iconBg: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
    },
    {
      label: 'Low Stock Items',
      value: stats?.lowStockCount ?? 0,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    },
    {
      label: 'This Month Profit',
      value: `$${Number(monthlyProfit?.profit || 0).toFixed(2)}`,
      icon: TrendingUp,
      iconBg: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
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
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {card.label}
                </p>
                <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5 truncate">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dashboard Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Sales Trend (Last 7 Days)
          </h3>
          {salesTrend.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
              No sales data in the last 7 days.
            </p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="totalSales"
                    name="Sales ($)"
                    stroke="#4f46e5"
                    fill="#6366f1"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Top Selling Products
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
              No product sales data yet.
            </p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="totalQuantity"
                    name="Qty Sold"
                    fill="#4f46e5"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Low Stock Products
          </h3>
        </div>
        {lowStock.length === 0 ? (
          <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
            No low-stock products.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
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
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-6 font-medium text-slate-800 dark:text-slate-100">
                      {item.name}
                    </td>
                    <td className="py-3 px-6 text-slate-500 dark:text-slate-400">
                      {item.sku}
                    </td>
                    <td className="py-3 px-6">
                      <span className="px-2.5 py-0.5 text-xs font-medium bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 rounded-full">
                        {item.stock} left
                      </span>
                    </td>
                    <td className="py-3 px-6 text-slate-500 dark:text-slate-400">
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
