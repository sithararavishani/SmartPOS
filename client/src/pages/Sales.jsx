import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, XCircle, RotateCcw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../utils/useDebounce';
import Pagination from '../components/Pagination';

const PAGE_SIZE = 10;

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const fetchSales = async () => {
    try {
      const endpoint = user?.role === 'cashier' ? '/sales/my' : '/sales';
      const { data } = await api.get(endpoint);
      setSales(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sales.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSales();
    }
  }, [user]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this sale?')) return;
    setError('');
    try {
      await api.put(`/sales/${id}/status`, { orderStatus: 'Cancelled' });
      await fetchSales();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel sale.');
    }
  };

  const handleRefund = async (id) => {
    if (!window.confirm('Refund this sale and restore product stock?')) return;
    setError('');
    try {
      await api.put(`/sales/${id}/refund`);
      await fetchSales();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to refund sale.');
    }
  };

  const filtered = sales.filter((s) =>
    s.invoiceNo?.toLowerCase().includes(debouncedSearch.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading sales...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by invoice number..."
          className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Cashier</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="py-8 text-center text-slate-500 dark:text-slate-400"
                  >
                    No sales found.
                  </td>
                </tr>
              ) : (
                paginated.map((s) => (
                  <tr
                    key={s._id}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                      {s.invoiceNo}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.cashier?.name || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.customer?.name || 'Walk-in'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.items?.length || 0}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-100">
                      ${Number(s.totalAmount).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          s.orderStatus === 'Completed'
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : s.orderStatus === 'Refunded'
                            ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300'
                        }`}
                      >
                        {s.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/invoice/${s._id}`}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 rounded-lg transition-colors"
                          title="View Invoice"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {['admin', 'manager'].includes(user?.role) &&
                          s.orderStatus === 'Completed' && (
                            <>
                              <button
                                onClick={() => handleRefund(s._id)}
                                className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 rounded-lg transition-colors"
                                title="Refund Sale"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleCancel(s._id)}
                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-lg transition-colors"
                                title="Cancel Sale"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default Sales;
