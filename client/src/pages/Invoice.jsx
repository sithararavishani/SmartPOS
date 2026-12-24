import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, Download } from 'lucide-react';
import api from '../services/api';

const Invoice = () => {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [thermal, setThermal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSale = async () => {
      try {
        const { data } = await api.get(`/sales/${id}`);
        setSale(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load invoice.');
      } finally {
        setLoading(false);
      }
    };
    fetchSale();
  }, [id]);

  const handleDownloadPdf = async () => {
    setError('');
    try {
      const response = await api.get(`/sales/${id}/invoice`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/pdf' })
      );
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `invoice-${sale?.invoiceNo || id}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download PDF.');
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading invoice...
      </div>
    );
  }

  if (error && !sale) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
        {error || 'Invoice not found.'}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <Link
            to="/pos"
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to POS</span>
          </Link>
          <Link
            to="/sales"
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Back to Sales
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setThermal((prev) => !prev)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {thermal ? 'Standard A4' : 'Thermal 80mm'}
          </button>
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg text-sm font-medium hover:bg-slate-900"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div
        id="invoice-print"
        className={`card space-y-6 ${
          thermal ? 'max-w-[320px] mx-auto p-4 text-xs font-mono' : 'p-8'
        }`}
      >
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              SmartPOS
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Business Management &amp; POS
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold text-slate-800 dark:text-slate-100">
              {sale.invoiceNo}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {new Date(sale.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Cashier</p>
            <p className="font-medium text-slate-800 dark:text-slate-100">
              {sale.cashier?.name || '-'}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Customer</p>
            <p className="font-medium text-slate-800 dark:text-slate-100">
              {sale.customer?.name || 'Walk-in Customer'}
            </p>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item, idx) => (
              <tr
                key={idx}
                className="border-b border-slate-100 dark:border-slate-800"
              >
                <td className="py-2.5 font-medium text-slate-800 dark:text-slate-100">
                  {item.name}
                </td>
                <td className="py-2.5 text-right text-slate-600 dark:text-slate-300">
                  ${Number(item.price).toFixed(2)}
                </td>
                <td className="py-2.5 text-right text-slate-600 dark:text-slate-300">
                  {item.quantity}
                </td>
                <td className="py-2.5 text-right font-medium text-slate-800 dark:text-slate-100">
                  ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="space-y-1.5 text-sm border-t border-slate-200 dark:border-slate-700 pt-4">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Subtotal</span>
            <span>${Number(sale.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Discount</span>
            <span>-${Number(sale.discount || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Tax</span>
            <span>+${Number(sale.tax || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Total ({sale.paymentMethod})</span>
            <span>${Number(sale.totalAmount).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
