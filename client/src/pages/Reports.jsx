import { useEffect, useState } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('daily');
  const [salesReport, setSalesReport] = useState({ totalSales: 0, count: 0 });
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [cashierSummary, setCashierSummary] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const [statsRes, topRes, lowRes] = await Promise.all([
          api.get('/reports/stats'),
          api.get('/reports/top-products'),
          api.get('/reports/low-stock'),
        ]);
        setStats(statsRes.data);
        setTopProducts(topRes.data);
        setLowStock(lowRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchInitial();
  }, []);

  useEffect(() => {
    const fetchSalesReport = async () => {
      try {
        const { data } = await api.get(`/reports/sales?period=${period}`);
        setSalesReport(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load sales report.');
      }
    };
    fetchSalesReport();
  }, [period]);

  useEffect(() => {
    const fetchCashierSummary = async () => {
      try {
        const { data } = await api.get(`/reports/cashier-summary?date=${date}`);
        setCashierSummary(data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load cashier summary.'
        );
      }
    };
    fetchCashierSummary();
  }, [date]);

  if (loading) {
    return (
      <div className="p-6 flex items-center gap-3 text-slate-500">
        <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading reports...</span>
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
      label: 'Low Stock',
      value: stats?.lowStockCount ?? 0,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 text-red-600',
    },
  ];

  const periodChartData = [
    {
      name: period.charAt(0).toUpperCase() + period.slice(1),
      Sales: Number(salesReport.totalSales || 0),
      Orders: Number(salesReport.count || 0),
    },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Top Summary Cards */}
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

      {/* Sales Report + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-800">
              Sales Report
            </h3>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                    period === p
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Revenue</p>
              <p className="text-xl font-bold text-indigo-600 mt-1">
                ${Number(salesReport.totalSales || 0).toFixed(2)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Orders Count</p>
              <p className="text-xl font-bold text-slate-800 mt-1">
                {salesReport.count ?? 0}
              </p>
            </div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="Sales" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-800">
            Top Selling Products
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No product sales data available.
            </p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topProducts}
                  layout="vertical"
                  margin={{ left: 20, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="totalQuantity"
                    name="Qty Sold"
                    fill="#6366f1"
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Cashier Sales Summary */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-800">
            Cashier Sales Summary
          </h3>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        {cashierSummary.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No cashier sales recorded for {date}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-medium">
                  <th className="py-3 px-6">Cashier</th>
                  <th className="py-3 px-6">Sales Count</th>
                  <th className="py-3 px-6">Total Sales</th>
                </tr>
              </thead>
              <tbody>
                {cashierSummary.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="py-3 px-6 font-medium text-slate-800">
                      {c.name || 'Unknown'}
                    </td>
                    <td className="py-3 px-6 text-slate-600">{c.saleCount}</td>
                    <td className="py-3 px-6 font-semibold text-indigo-600">
                      ${Number(c.totalSales || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Low Stock Report */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-800">
            Low Stock Report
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
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Stock</th>
                  <th className="py-3 px-6">Min Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="py-3 px-6 font-medium text-slate-800">
                      {item.name}
                    </td>
                    <td className="py-3 px-6 text-slate-500">{item.sku}</td>
                    <td className="py-3 px-6 text-slate-500">
                      {item.category?.name || '-'}
                    </td>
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

export default Reports;
