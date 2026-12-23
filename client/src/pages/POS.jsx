import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';

const POS = () => {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, total } =
    useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const [prodRes, custRes] = await Promise.all([
          api.get('/products'),
          api.get('/customers'),
        ]);
        setProducts(prodRes.data);
        setCustomers(custRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load POS data.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const url = search
        ? `/products?search=${encodeURIComponent(search)}`
        : '/products';
      const { data } = await api.get(url);
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed.');
    }
  };

  const finalTotal = Math.max(
    0,
    total - Number(discount || 0) + Number(tax || 0)
  );

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/sales', {
        items: cart.map((item) => ({
          product: item._id,
          quantity: item.quantity,
          price: item.price,
        })),
        customer: customerId || undefined,
        discount: Number(discount || 0),
        tax: Number(tax || 0),
        paymentMethod,
      });
      clearCart();
      navigate(`/invoice/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete sale.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-slate-500">Loading POS...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Panel: Products */}
      <div className="lg:col-span-7 space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product by name..."
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-medium hover:bg-slate-900"
          >
            Search
          </button>
        </form>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {products.map((p) => (
            <button
              key={p._id}
              type="button"
              onClick={() => addToCart(p)}
              disabled={p.stock <= 0}
              className="card p-4 text-left hover:border-indigo-300 hover:shadow-md transition-all disabled:opacity-50"
            >
              <p className="font-semibold text-slate-800 truncate">{p.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{p.sku}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-bold text-indigo-600">
                  ${Number(p.price).toFixed(2)}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    p.stock <= p.minStock
                      ? 'bg-red-50 text-red-700'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {p.stock} left
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel: Sticky Cart */}
      <div className="lg:col-span-5 card p-5 sticky top-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800">Current Cart</h3>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-red-600 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Cart is empty. Click a product to add.
          </p>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    ${Number(item.price).toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item._id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3 pt-3 border-t border-slate-100 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Customer (Optional)
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Discount ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tax ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Payment Method
            </label>
            <div className="flex gap-4">
              {['Cash', 'Card'].map((method) => (
                <label
                  key={method}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-indigo-600"
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-800">
            <span>Total</span>
            <span className="text-indigo-600">${finalTotal.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCompleteSale}
          disabled={cart.length === 0 || submitting}
          className="w-full py-2.5 px-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Processing...' : 'Complete Sale'}
        </button>
      </div>
    </div>
  );
};

export default POS;
