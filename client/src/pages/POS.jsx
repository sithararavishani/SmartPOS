import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  ScanBarcode,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';

const POS = () => {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [barcode, setBarcode] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [tax, setTax] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [currencySymbol, setCurrencySymbol] = useState('$');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const barcodeRef = useRef(null);
  const searchRef = useRef(null);

  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, total } =
    useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const [prodRes, custRes, setRes] = await Promise.all([
          api.get('/products'),
          api.get('/customers'),
          api.get('/settings').catch(() => ({ data: { taxRate: 0, currencySymbol: '$' } })),
        ]);
        setProducts(prodRes.data);
        setCustomers(custRes.data);
        setTaxRate(Number(setRes.data?.taxRate || 0));
        setCurrencySymbol(setRes.data?.currencySymbol || '$');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load POS data.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (taxRate > 0) {
      setTax(Number(((total * taxRate) / 100).toFixed(2)));
    }
  }, [total, taxRate]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'F1') {
        e.preventDefault();
        barcodeRef.current?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'F9') {
        e.preventDefault();
        handleCompleteSale();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleBarcodeScan = async (e) => {
    e.preventDefault();
    const code = barcode.trim();
    if (!code) return;
    setError('');
    try {
      const { data } = await api.get(
        `/products?barcode=${encodeURIComponent(code)}`
      );
      if (!data || data.length === 0) {
        setError(`No product found with barcode "${code}".`);
        return;
      }
      const match = data[0];
      if (match.stock <= 0) {
        setError(`"${match.name}" is out of stock.`);
        return;
      }
      addToCart(match);
      setBarcode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Barcode lookup failed.');
    }
  };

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

  const selectedCustomer = customers.find((c) => c._id === customerId);

  const finalTotal = Math.max(
    0,
    total - Number(discount || 0) - Number(redeemPoints || 0) + Number(tax || 0)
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
        redeemPoints: Number(redeemPoints || 0),
        tax: Number(tax || 0),
        paymentMethod,
      });
      clearCart();
      toast.success(`Sale ${data.invoiceNo} completed!`);
      navigate(`/invoice/${data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to complete sale.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-slate-500 dark:text-slate-400">
        Loading POS...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Panel: Products */}
      <div className="lg:col-span-7 space-y-4">
        {/* Barcode Scanner Input */}
        <form onSubmit={handleBarcodeScan} className="flex gap-2">
          <div className="relative flex-1">
            <ScanBarcode className="w-4 h-4 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={barcodeRef}
              type="text"
              autoFocus
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="[F1] Scan or enter barcode and press Enter..."
              className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Scan
          </button>
        </form>

        {/* Name Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="[F2] Search product by name..."
              className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-slate-800 dark:bg-slate-700 text-white rounded-xl text-sm font-medium hover:bg-slate-900"
          >
            Search
          </button>
        </form>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm">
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
              className="card p-4 text-left hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md transition-all disabled:opacity-50"
            >
              <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                {p.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {p.sku}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  ${Number(p.price).toFixed(2)}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    p.stock <= p.minStock
                      ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300'
                      : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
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
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100">
              Current Cart
            </h3>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-red-600 dark:text-red-400 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            Cart is empty. Click a product or scan a barcode.
          </p>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800 dark:text-slate-100 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ${Number(item.price).toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item._id)}
                  className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div className="relative">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Customer (Optional)
            </label>
            {selectedCustomer ? (
              <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-500/15 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 dark:text-slate-100 truncate">
                    {selectedCustomer.name}{' '}
                    <span className="text-xs font-normal text-indigo-600 dark:text-indigo-300">
                      ({selectedCustomer.loyaltyPoints ?? 0} pts)
                    </span>
                  </p>
                  {selectedCustomer.phone && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedCustomer.phone}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCustomerId('');
                    setCustomerQuery('');
                    setRedeemPoints(0);
                  }}
                  aria-label="Clear customer"
                  className="p-1 text-slate-500 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              (() => {
                const q = customerQuery.trim().toLowerCase();
                const matchingCustomers = customers.filter(
                  (c) =>
                    c.name?.toLowerCase().includes(q) ||
                    c.phone?.toLowerCase().includes(q)
                );
                const options = [
                  { _id: '', name: 'Walk-in Customer', isWalkIn: true },
                  ...matchingCustomers,
                ];

                const selectOption = (opt) => {
                  setCustomerId(opt._id);
                  setRedeemPoints(0);
                  setCustomerQuery('');
                  setCustomerDropdownOpen(false);
                  setHighlightedIdx(0);
                };

                return (
                  <div className="relative">
                    <input
                      type="text"
                      value={customerQuery}
                      onFocus={() => setCustomerDropdownOpen(true)}
                      onBlur={() =>
                        setTimeout(() => setCustomerDropdownOpen(false), 150)
                      }
                      onChange={(e) => {
                        setCustomerQuery(e.target.value);
                        setCustomerDropdownOpen(true);
                        setHighlightedIdx(0);
                      }}
                      onKeyDown={(e) => {
                        if (!customerDropdownOpen) {
                          if (e.key === 'ArrowDown') {
                            setCustomerDropdownOpen(true);
                          }
                          return;
                        }
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setHighlightedIdx((prev) =>
                            Math.min(prev + 1, options.length - 1)
                          );
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setHighlightedIdx((prev) => Math.max(prev - 1, 0));
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          if (options[highlightedIdx]) {
                            selectOption(options[highlightedIdx]);
                          }
                        } else if (e.key === 'Escape') {
                          setCustomerDropdownOpen(false);
                        }
                      }}
                      placeholder="Search customer by name or phone..."
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {customerDropdownOpen && (
                      <div className="absolute z-20 mt-1 w-full max-h-52 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg">
                        {options.map((opt, idx) => (
                          <button
                            key={opt._id || 'walk-in'}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selectOption(opt)}
                            className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                              idx === highlightedIdx
                                ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                                : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {opt.isWalkIn ? (
                              <span className="font-medium">
                                Walk-in Customer
                              </span>
                            ) : (
                              <div>
                                <p className="font-medium">
                                  {opt.name} ({opt.loyaltyPoints ?? 0} pts)
                                </p>
                                {opt.phone && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {opt.phone}
                                  </p>
                                )}
                              </div>
                            )}
                          </button>
                        ))}
                        {matchingCustomers.length === 0 && q && (
                          <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                            No customer found
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>

          {selectedCustomer && (selectedCustomer.loyaltyPoints || 0) > 0 && (
            <div>
              <label className="block text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                Redeem Loyalty Points (Available: {selectedCustomer.loyaltyPoints}, 1 pt = {currencySymbol}1)
              </label>
              <input
                type="number"
                min="0"
                max={selectedCustomer.loyaltyPoints}
                value={redeemPoints}
                onChange={(e) => setRedeemPoints(e.target.value)}
                className="w-full px-3 py-2 border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Discount ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Tax ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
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

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-800 dark:text-slate-100">
            <span>Total</span>
            <span className="text-indigo-600 dark:text-indigo-400">
              ${finalTotal.toFixed(2)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCompleteSale}
          disabled={cart.length === 0 || submitting}
          className="w-full py-2.5 px-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Processing...' : 'Complete Sale [F9]'}
        </button>
      </div>
    </div>
  );
};

export default POS;
