import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

const Settings = () => {
  const [form, setForm] = useState({
    storeName: 'SmartPOS',
    currency: 'USD',
    currencySymbol: '$',
    taxRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await api.get('/settings');
        setForm({
          storeName: data.storeName || 'SmartPOS',
          currency: data.currency || 'USD',
          currencySymbol: data.currencySymbol || '$',
          taxRate: data.taxRate ?? 0,
        });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const taxNum = Number(form.taxRate);
    if (Number.isNaN(taxNum) || taxNum < 0 || taxNum > 100) {
      toast.error('Tax rate must be between 0 and 100');
      return;
    }
    const curr = form.currency.trim();
    if (curr.length < 2 || curr.length > 5) {
      toast.error('Currency code must be 2 to 5 characters');
      return;
    }
    setSaving(true);
    try {
      await api.put('/settings', {
        ...form,
        currency: curr,
        taxRate: taxNum,
      });
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <div className="card p-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-5">
          Store &amp; Tax Settings
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Store Name
            </label>
            <input
              type="text"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Currency Code
              </label>
              <select
                value={form.currency}
                onChange={(e) => {
                  const map = { USD: '$', LKR: 'Rs.', EUR: '€', GBP: '£' };
                  setForm({
                    ...form,
                    currency: e.target.value,
                    currencySymbol: map[e.target.value] || '$',
                  });
                }}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="USD">USD ($)</option>
                <option value="LKR">LKR (Rs.)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={form.currencySymbol}
                onChange={(e) =>
                  setForm({ ...form, currencySymbol: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Default Tax Rate (%)
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
