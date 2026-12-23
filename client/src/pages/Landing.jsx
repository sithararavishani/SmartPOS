import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Store,
  ShoppingCart,
  Package,
  Truck,
  Users,
  BarChart3,
  AlertTriangle,
  ArrowRight,
  Mail,
  Sun,
  Moon,
  Zap,
  ShieldCheck,
  Activity,
} from 'lucide-react';

const features = [
  {
    title: 'POS Billing',
    desc: 'Fast checkout with barcode search, cart management, discounts, taxes, and printable invoices.',
    icon: ShoppingCart,
    color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  },
  {
    title: 'Inventory Management',
    desc: 'Track real-time stock levels, categories, SKUs, and automatic stock in/out logs.',
    icon: Package,
    color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  },
  {
    title: 'Supplier & Purchase',
    desc: 'Manage suppliers, record multi-item purchases, and auto-increment product stock.',
    icon: Truck,
    color: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
  },
  {
    title: 'Customer Management',
    desc: 'Maintain customer profiles, contact details, loyalty points, and purchase history.',
    icon: Users,
    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    title: 'Reports & Analytics',
    desc: 'Daily, weekly, and monthly sales reports, cashier summaries, and top-selling products.',
    icon: BarChart3,
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  {
    title: 'Low Stock Alerts',
    desc: 'Configurable minimum stock thresholds with instant alerts before items run out.',
    icon: AlertTriangle,
    color: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
  },
];

const steps = [
  {
    num: '01',
    title: 'Create Account',
    desc: 'Register your store admin or cashier account in seconds.',
  },
  {
    num: '02',
    title: 'Add Products',
    desc: 'Organize categories, SKUs, barcodes, and initial stock levels.',
  },
  {
    num: '03',
    title: 'Billing & Sales',
    desc: 'Process fast Cash or Card checkouts with automatic stock deduction.',
  },
  {
    num: '04',
    title: 'Track Reports',
    desc: 'Monitor daily revenue, top products, and low-stock alerts.',
  },
];

const highlights = [
  { icon: Zap, label: 'Fast Billing' },
  { icon: Activity, label: 'Real-time Stock' },
  { icon: ShieldCheck, label: 'Secure JWT Auth' },
];

const Landing = () => {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-x-hidden transition-colors duration-300">
      {/* Navbar */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
              <Store className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              SmartPOS
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#features"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              How it Works
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-sm hover:from-indigo-700 hover:to-purple-700 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-6">
        {/* Subtle Grid Overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #6366f1 1px, transparent 1px), linear-gradient(to bottom, #6366f1 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Floating Gradient Blobs */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.45, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-400 dark:bg-indigo-700 rounded-full blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.25, 0.4, 0.25] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 -right-24 w-96 h-96 bg-purple-400 dark:bg-purple-700 rounded-full blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-5 border border-indigo-100 dark:border-indigo-500/20">
              MERN Stack Business &amp; POS Platform
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight bg-gradient-to-r from-indigo-600 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Smart Point of Sale &amp; Business Management
            </h1>
            <p className="mt-5 text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Manage your retail POS billing, real-time inventory, suppliers,
              customers, and sales analytics from one fast, modern platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-2xl shadow-md hover:from-indigo-700 hover:to-purple-700 transition-all"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                View Demo
              </Link>
            </div>

            {/* Stats Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              {highlights.map((h) => {
                const Icon = h.icon;
                return (
                  <div
                    key={h.label}
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300"
                  >
                    <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>{h.label}</span>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Floating Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: [0, -8, 0] }}
            transition={{
              opacity: { duration: 0.7, delay: 0.15 },
              y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-medium text-slate-400">
                SmartPOS Live Preview
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10">
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                  Today Sales
                </p>
                <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                  $4,280
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10">
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  Orders
                </p>
                <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                  142
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10">
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                  Low Stock
                </p>
                <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                  3
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                'Wireless Barcode Scanner',
                'Thermal Receipt Paper',
                'USB-C POS Stand',
              ].map((item, idx) => (
                <div
                  key={item}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm"
                >
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {item}
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                    ${(49 + idx * 25).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="py-20 px-6 bg-white dark:bg-slate-900/40 transition-colors"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              Everything you need to run your store
            </h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">
              Built for speed, accuracy, and complete visibility across your
              retail operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="p-6 rounded-3xl bg-slate-50/80 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${f.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {f.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              How It Works
            </h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">
              Get your store up and running in four simple steps.
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 shadow-sm"
              >
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  Step {s.num}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-500 to-purple-600 p-10 text-center text-white shadow-xl"
        >
          <h2 className="text-3xl font-bold">
            Start Managing Your Business Smarter
          </h2>
          <p className="mt-3 text-indigo-100 max-w-xl mx-auto">
            Create your free SmartPOS account today and streamline your sales,
            inventory, and reporting.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 font-semibold rounded-2xl shadow hover:bg-indigo-50 transition-colors"
          >
            <span>Get Started Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 py-12 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-white">SmartPOS</span>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors"
            >
              How it Works
            </a>
            <Link to="/login" className="hover:text-white transition-colors">
              Login
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Register
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#"
              aria-label="GitHub"
              className="hover:text-white transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
            <a
              href="mailto:support@smartpos.com"
              aria-label="Email"
              className="hover:text-white transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SmartPOS. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
