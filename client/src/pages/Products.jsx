import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import useDebounce from '../utils/useDebounce';
import Pagination from '../components/Pagination';

const emptyForm = {
  name: '',
  sku: '',
  barcode: '',
  price: '',
  costPrice: '',
  stock: '',
  minStock: '5',
  category: '',
};

const PAGE_SIZE = 10;

const validateProductForm = (form) => {
  const errors = {};
  const name = (form.name || '').trim();
  if (!name) {
    errors.name = 'Product name is required';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters';
  } else if (!/^[A-Za-z0-9 ]+$/.test(name)) {
    errors.name = 'Name can only contain letters, numbers, and spaces';
  }

  const sku = (form.sku || '').trim().toUpperCase();
  if (!sku) {
    errors.sku = 'SKU is required';
  } else if (sku.length < 3 || sku.length > 20) {
    errors.sku = 'SKU must be between 3 and 20 characters';
  } else if (!/^[A-Z0-9-]+$/.test(sku)) {
    errors.sku = 'SKU can only contain uppercase letters, numbers, and hyphens';
  }

  const barcode = (form.barcode || '').trim();
  if (barcode && !/^[0-9]{6,20}$/.test(barcode)) {
    errors.barcode = 'Barcode must be 6 to 20 digits only';
  }

  const price = Number(form.price);
  if (form.price === '' || Number.isNaN(price) || price <= 0) {
    errors.price = 'Price must be a number greater than 0';
  }

  const costPrice = Number(form.costPrice);
  if (form.costPrice === '' || Number.isNaN(costPrice) || costPrice <= 0) {
    errors.costPrice = 'Cost price must be a number greater than 0';
  }

  const stock = Number(form.stock);
  if (
    form.stock === '' ||
    Number.isNaN(stock) ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    errors.stock = 'Stock must be an integer >= 0';
  }

  const minStock = Number(form.minStock);
  if (
    form.minStock === '' ||
    Number.isNaN(minStock) ||
    !Number.isInteger(minStock) ||
    minStock < 0
  ) {
    errors.minStock = 'Min stock must be an integer >= 0';
  }

  if (!form.category) {
    errors.category = 'Category is required';
  }

  return errors;
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const [adjustProduct, setAdjustProduct] = useState(null);
  const [adjustType, setAdjustType] = useState('IN');
  const [adjustQty, setAdjustQty] = useState(1);

  const fetchProducts = async (query = '') => {
    try {
      const url = query
        ? `/products?search=${encodeURIComponent(query)}`
        : '/products';
      const { data } = await api.get(url);
      setProducts(data);
      setPage(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load data.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchProducts(debouncedSearch);
    }
  }, [debouncedSearch]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      barcode: product.barcode || '',
      price: product.price ?? '',
      costPrice: product.costPrice ?? '',
      stock: product.stock ?? '',
      minStock: product.minStock ?? '5',
      category: product.category?._id || product.category || '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleFieldChange = (field, value) => {
    let cleaned = value;
    if (field === 'name') {
      cleaned = value.replace(/[^A-Za-z0-9 ]/g, '');
    } else if (field === 'sku') {
      cleaned = value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    } else if (field === 'barcode') {
      cleaned = value.replace(/[^0-9]/g, '');
    }

    const updated = { ...form, [field]: cleaned };
    setForm(updated);
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationErrors = validateProductForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      toast.error(Object.values(validationErrors)[0]);
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      barcode: form.barcode.trim() || undefined,
      price: Number(form.price),
      costPrice: Number(form.costPrice),
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      category: form.category,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setShowModal(false);
      await fetchProducts(debouncedSearch);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save product.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    setError('');
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      await fetchProducts(debouncedSearch);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete product.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!adjustProduct) return;
    setError('');
    try {
      await api.post(`/products/${adjustProduct._id}/adjust-stock`, {
        type: adjustType,
        quantity: Number(adjustQty),
      });
      toast.success('Stock adjusted');
      setAdjustProduct(null);
      await fetchProducts(debouncedSearch);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to adjust stock.';
      setError(msg);
      toast.error(msg);
    }
  };

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const paginated = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading products...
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
            placeholder="Search products by name..."
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
          />
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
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
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Barcode</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Min Stock</th>
                <th className="py-3 px-4">Category</th>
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
                    No products found.
                  </td>
                </tr>
              ) : (
                paginated.map((p) => {
                  const isLow = p.stock <= p.minStock;
                  return (
                    <tr
                      key={p._id}
                      className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                        {p.name}
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {p.sku}
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {p.barcode || '-'}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                        ${Number(p.price).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                            isLow
                              ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300'
                              : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {p.stock} {isLow ? '(Low)' : 'In Stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {p.minStock}
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {p.category?.name || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setAdjustProduct(p);
                              setAdjustType('IN');
                              setAdjustQty(1);
                            }}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 rounded-lg transition-colors"
                            title="Adjust Stock"
                          >
                            <SlidersHorizontal className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p._id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 w-full max-w-lg p-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">
              {editingId ? 'Edit Product' : 'Add Product'}
            </h3>
            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.name && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  SKU *
                </label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => handleFieldChange('sku', e.target.value)}
                  placeholder="e.g. WM-100"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.sku && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.sku}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Barcode (optional)
                </label>
                <input
                  type="text"
                  value={form.barcode}
                  onChange={(e) => handleFieldChange('barcode', e.target.value)}
                  placeholder="6-20 digits"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.barcode && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.barcode}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => handleFieldChange('price', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.price && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.price}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Cost Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.costPrice}
                  onChange={(e) => handleFieldChange('costPrice', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.costPrice && (
                  <p className="text-xs text-red-600 mt-1">
                    {formErrors.costPrice}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Stock *
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => handleFieldChange('stock', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.stock && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.stock}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Min Stock *
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.minStock}
                  onChange={(e) => handleFieldChange('minStock', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.minStock && (
                  <p className="text-xs text-red-600 mt-1">
                    {formErrors.minStock}
                  </p>
                )}
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => handleFieldChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {formErrors.category && (
                  <p className="text-xs text-red-600 mt-1">
                    {formErrors.category}
                  </p>
                )}
              </div>
              <div className="col-span-2 flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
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

      {/* Stock Adjustment Modal */}
      {adjustProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">
              Adjust Stock
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {adjustProduct.name} (Current: {adjustProduct.stock})
            </p>
            <form onSubmit={handleAdjustStock} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Adjustment Type
                </label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="IN">Stock IN (+)</option>
                  <option value="OUT">Stock OUT (-)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustProduct(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                  Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
