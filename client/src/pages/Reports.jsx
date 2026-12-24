import { useEffect, useState } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  Calendar,
  Download,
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
  const [allSales, setAllSales] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [cashierSummary, setCashierSummary] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [profitReport, setProfitReport] = useState({
    totalRevenue: 0,
    totalCost: 0,
    profit: 0,
    margin: 0,
    saleCount: 0,
  });
  const [profitByProduct, setProfitByProduct] = useState([]);
  const [profitByCategory, setProfitByCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const [statsRes, topRes, lowRes, salesListRes, pProdRes, pCatRes] =
          await Promise.all([
            api.get('/reports/stats'),
            api.get('/reports/top-products'),
            api.get('/reports/low-stock'),
            api.get('/sales'),
            api.get('/reports/profit-by-product'),
            api.get('/reports/profit-by-category'),
          ]);
        setStats(statsRes.data);
        setTopProducts(topRes.data);
        setLowStock(lowRes.data);
        setAllSales(salesListRes.data);
        setProfitByProduct(pProdRes.data);
        setProfitByCategory(pCatRes.data);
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
        const [salesRes, profitRes] = await Promise.all([
          api.get(`/reports/sales?period=${period}`),
          api.get(`/reports/profit?period=${period}`),
        ]);
        setSalesReport(salesRes.data);
        setProfitReport(profitRes.data);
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

  const handleDownloadCsv = async (endpoint, filename) => {
    setError('');
    try {
      const response = await api.get(endpoint, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to export ${filename}.`);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center gap-3 text-slate-500 dark:text-slate-400">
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
      label: 'Low Stock',
      value: stats?.lowStockCount ?? 0,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    },
  ];

  const hasCustomRange = Boolean(fromDate || toDate);
  const rangeFilteredSales = hasCustomRange
    ? allSales.filter((s) => {
        if (s.orderStatus !== 'Completed') return false;
        const saleDate = new Date(s.createdAt).toISOString().split('T')[0];
        if (fromDate && saleDate < fromDate) return false;
        if (toDate && saleDate > toDate) return false;
        return true;
      })
    : [];

  const displayedTotalSales = hasCustomRange
    ? rangeFilteredSales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0)
    : Number(salesReport.totalSales || 0);

  const displayedCount = hasCustomRange
    ? rangeFilteredSales.length
    : Number(salesReport.count || 0);

  const periodChartData = [
    {
      name: hasCustomRange
        ? 'Custom Range'
        : period.charAt(0).toUpperCase() + period.slice(1),
      Sales: displayedTotalSales,
      Orders: displayedCount,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() =>
            handleDownloadCsv(
              `/reports/export/sales?period=${period}`,
              `sales-${period}.csv`
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Sales CSV</span>
        </button>
        <button
          type="button"
          onClick={() =>
            handleDownloadCsv('/reports/export/products', 'products.csv')
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-xl text-sm font-medium hover:bg-slate-900 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Products CSV</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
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

      {/* Sales Report + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Sales Report
            </h3>
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {['daily', 'weekly', 'monthly', 'annually'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setFromDate('');
                    setToDate('');
                    setPeriod(p);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                    !hasCustomRange && period === p
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue
              </p>
              <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                ${displayedTotalSales.toFixed(2)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Orders Count
              </p>
              <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
                {displayedCount}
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
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Top Selling Products
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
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

      {/* Profit & Margin Summary */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Profit &amp; Margin ({period.charAt(0).toUpperCase() + period.slice(1)})
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Revenue</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">
              ${Number(profitReport.totalRevenue || 0).toFixed(2)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Cost</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">
              ${Number(profitReport.totalCost || 0).toFixed(2)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15">
            <p className="text-xs text-emerald-700 dark:text-emerald-300">Profit</p>
            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-1">
              ${Number(profitReport.profit || 0).toFixed(2)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/15">
            <p className="text-xs text-indigo-700 dark:text-indigo-300">Margin %</p>
            <p className="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-1">
              {Number(profitReport.margin || 0).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Profit by Product & Profit by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Profit by Product
            </h3>
          </div>
          {profitByProduct.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No product profit data available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Revenue</th>
                    <th className="py-3 px-4">Cost</th>
                    <th className="py-3 px-4">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {profitByProduct.map((p) => (
                    <tr
                      key={p._id}
                      className="border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                        {p.name}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        ${Number(p.revenue || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        ${Number(p.cost || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${Number(p.profit || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Profit by Category
            </h3>
          </div>
          {profitByCategory.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No category profit data available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Revenue</th>
                    <th className="py-3 px-4">Cost</th>
                    <th className="py-3 px-4">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {profitByCategory.map((c) => (
                    <tr
                      key={c.category}
                      className="border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                        {c.category}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        ${Number(c.revenue || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        ${Number(c.cost || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${Number(c.profit || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Cashier Sales Summary */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Cashier Sales Summary
          </h3>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        {cashierSummary.length === 0 ? (
          <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
            No cashier sales recorded for {date}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                  <th className="py-3 px-6">Cashier</th>
                  <th className="py-3 px-6">Sales Count</th>
                  <th className="py-3 px-6">Total Sales</th>
                </tr>
              </thead>
              <tbody>
                {cashierSummary.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-6 font-medium text-slate-800 dark:text-slate-100">
                      {c.name || 'Unknown'}
                    </td>
                    <td className="py-3 px-6 text-slate-600 dark:text-slate-300">
                      {c.saleCount}
                    </td>
                    <td className="py-3 px-6 font-semibold text-indigo-600 dark:text-indigo-400">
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
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Low Stock Report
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
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Stock</th>
                  <th className="py-3 px-6">Min Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-6 font-medium text-slate-800 dark:text-slate-100">
                      {item.name}
                    </td>
                    <td className="py-3 px-6 text-slate-500 dark:text-slate-400">
                      {item.sku}
                    </td>
                    <td className="py-3 px-6 text-slate-500 dark:text-slate-400">
                      {item.category?.name || '-'}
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

export default Reports;
