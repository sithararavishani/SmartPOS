import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const emptyForm = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
};

const validateSupplierForm = (form) => {
  const errors = {};
  const name = (form.name || '').trim();
  if (!name) {
    errors.name = 'Supplier name is required';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters';
  } else if (!/^[A-Za-z0-9\s]+$/.test(name)) {
    errors.name = 'Letters, numbers, and spaces only';
  }

  const contact = (form.contactPerson || '').trim();
  if (!contact) {
    errors.contactPerson = 'Contact person is required';
  } else if (!/^[A-Za-z\s]+$/.test(contact)) {
    errors.contactPerson = 'Letters and spaces only';
  } else if (contact.length > 100) {
    errors.contactPerson = 'Contact person must be at most 100 characters';
  }

  const phone = (form.phone || '').trim();
  if (!phone) {
    errors.phone = 'Phone number is required';
  } else if (!/^[0-9]{10}$/.test(phone)) {
    errors.phone = 'Phone must be exactly 10 digits';
  }

  const email = (form.email || '').trim();
  if (!email) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email';
  }

  const address = (form.address || '').trim();
  if (!address) {
    errors.address = 'Address is required';
  } else if (address.length > 200) {
    errors.address = 'Address must be at most 200 characters';
  } else if (!/^[A-Za-z0-9\s,.\-]+$/.test(address)) {
    errors.address = 'Address contains invalid characters';
  }

  return errors;
};

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const fetchSuppliers = async () => {
    try {
      const { data } = await api.get('/suppliers');
      setSuppliers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load suppliers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalError('');
    setShowModal(true);
  };

  const openEditModal = (supplier) => {
    setEditingId(supplier._id);
    setForm({
      name: supplier.name || '',
      contactPerson: supplier.contactPerson || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      address: supplier.address || '',
    });
    setFormErrors({});
    setModalError('');
    setShowModal(true);
  };

  const handleFieldChange = (field, value) => {
    let cleaned = value;
    if (field === 'phone') {
      cleaned = value.replace(/[^0-9]/g, '').slice(0, 10);
    } else if (field === 'name') {
      cleaned = value.replace(/[^A-Za-z0-9\s]/g, '');
    } else if (field === 'contactPerson') {
      cleaned = value.replace(/[^A-Za-z\s]/g, '');
    }
    setForm((prev) => ({ ...prev, [field]: cleaned }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    setModalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    const errs = validateSupplierForm(form);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    try {
      if (editingId) {
        await api.put(`/suppliers/${editingId}`, form);
        toast.success('Supplier updated');
      } else {
        await api.post('/suppliers', form);
        toast.success('Supplier created');
      }
      setShowModal(false);
      await fetchSuppliers();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save supplier.';
      setModalError(msg);
      toast.error(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    setError('');
    try {
      await api.delete(`/suppliers/${id}`);
      toast.success('Supplier deleted');
      await fetchSuppliers();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete supplier.';
      setError(msg);
      toast.error(msg);
    }
  };

  const filtered = suppliers.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading suppliers...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers by name..."
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Supplier</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Contact Person</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center text-slate-500 dark:text-slate-400"
                  >
                    No suppliers found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr
                    key={s._id}
                    className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                      {s.name}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.contactPerson || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.phone || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.email || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {s.address || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(s)}
                          className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s._id)}
                          className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              {editingId ? 'Edit Supplier' : 'Add Supplier'}
            </h3>
            {modalError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                {modalError}
              </div>
            )}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 ${
                    formErrors.name
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-200'
                      : 'border-slate-200 focus:ring-indigo-500'
                  }`}
                />
                {formErrors.name && (
                  <p className="flex items-center gap-1 text-xs font-medium text-red-600 mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.name}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  value={form.contactPerson}
                  onChange={(e) =>
                    handleFieldChange('contactPerson', e.target.value)
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 ${
                    formErrors.contactPerson
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-200'
                      : 'border-slate-200 focus:ring-indigo-500'
                  }`}
                />
                {formErrors.contactPerson && (
                  <p className="flex items-center gap-1 text-xs font-medium text-red-600 mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.contactPerson}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone * (10 digits)
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="0771234567"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 ${
                    formErrors.phone
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-200'
                      : 'border-slate-200 focus:ring-indigo-500'
                  }`}
                />
                {formErrors.phone && (
                  <p className="flex items-center gap-1 text-xs font-medium text-red-600 mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.phone}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 ${
                    formErrors.email
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-200'
                      : 'border-slate-200 focus:ring-indigo-500'
                  }`}
                />
                {formErrors.email && (
                  <p className="flex items-center gap-1 text-xs font-medium text-red-600 mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.email}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Address *
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 ${
                    formErrors.address
                      ? 'border-red-400 bg-red-50/40 focus:ring-red-200'
                      : 'border-slate-200 focus:ring-indigo-500'
                  }`}
                />
                {formErrors.address && (
                  <p className="flex items-center gap-1 text-xs font-medium text-red-600 mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.address}</span>
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
