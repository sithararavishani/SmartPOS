import { Link, useLocation } from 'react-router-dom';
import {
  Store,
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Truck,
  ShoppingBag,
  Users,
  Receipt,
  BarChart3,
  History,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pos', label: 'POS Billing', icon: ShoppingCart },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/purchases', label: 'Purchases', icon: ShoppingBag },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/sales', label: 'Sales', icon: Receipt },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/audit-logs', label: 'Audit Logs', icon: History },
];

const managerLinks = adminLinks.filter((l) => l.to !== '/audit-logs');

const cashierLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pos', label: 'POS Billing', icon: ShoppingCart },
  { to: '/sales', label: 'Sales', icon: Receipt },
  { to: '/customers', label: 'Customers', icon: Users },
];

const Sidebar = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const links =
    user?.role === 'cashier'
      ? cashierLinks
      : user?.role === 'manager'
      ? managerLinks
      : adminLinks;

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 min-h-screen flex flex-col shrink-0 border-r border-slate-800">
      <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
          <Store className="w-5 h-5" />
        </div>
        <span className="text-lg font-bold tracking-tight text-white">
          SmartPOS
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
