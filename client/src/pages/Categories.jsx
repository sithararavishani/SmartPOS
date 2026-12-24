import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setFieldErrors({});
  };

  const validate = () => {
    const errs = {};
    const trimmedName = name.trim();
    if (!trimmedName) {
      errs.name = 'Category name is required';
    } else if (trimmedName.length < 2 || trimmedName.length > 50) {
      errs.name = 'Name must be 2-50 characters';
    } else if (!/^[A-Za-z0-9\s-]+$/.test(trimmedName)) {
      errs.name = 'Letters, numbers, spaces, and hyphens only';
    }
    const trimmedDesc = description.trim();
    if (trimmedDesc.length > 200) {
      errs.description = 'Description must be at most 200 characters';
    } else if (trimmedDesc && !/^[A-Za-z0-9\s,.\-]+$/.test(trimmedDesc)) {
      errs.description = 'No special symbols allowed';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      toast.error(Object.values(errs)[0]);
      return;
    }
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, {
          name: name.trim(),
          description: description.trim(),
        });
        toast.success('Category updated');
      } else {
        await api.post('/categories', {
          name: name.trim(),
          description: description.trim(),
        });
        toast.success('Category created');
      }
      resetForm();
      await fetchCategories();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save category.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name || '');
    setDescription(cat.description || '');
    setFieldErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    setError('');
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      await fetchCategories();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete category.';
      setError(msg);
      toast.error(msg);
    }
  };

  if (loading) {
    return <div className="p-6 text-slate-500">Loading categories...</div>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="card p-5 flex flex-wrap gap-3 items-start"
      >
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value.replace(/[^A-Za-z0-9\s-]/g, ''));
              setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="Category name"
            className={`w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              fieldErrors.name
                ? 'border-red-500'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          {fieldErrors.name && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>
          )}
        </div>
        <div className="flex-1 min-w-[240px]">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value.replace(/[^A-Za-z0-9\s,.\-]/g, ''));
              setFieldErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="Optional description"
            className={`w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              fieldErrors.description
                ? 'border-red-500'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          {fieldErrors.description && (
            <p className="text-xs text-red-600 mt-1">
              {fieldErrors.description}
            </p>
          )}
        </div>
        <div className="flex gap-2 pt-6">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            {editingId ? 'Update' : 'Add Category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-8 text-center text-slate-500">
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat._id}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-100">
                      {cat.name}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {cat.description || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(cat)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat._id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
    </div>
  );
};

export default Categories;
