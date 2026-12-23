import { useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const routeTitles = {
  '/dashboard': 'Dashboard',
  '/pos': 'POS Billing',
  '/products': 'Products',
  '/categories': 'Categories',
  '/suppliers': 'Suppliers',
  '/purchases': 'Purchases',
  '/customers': 'Customers',
  '/sales': 'Sales',
  '/reports': 'Reports',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const pageTitle = routeTitles[pathname] || 'SmartPOS';

  return (
    <header className="h-16 bg-white border-b border-slate-100 shadow-sm px-6 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-slate-800">{pageTitle}</h1>

      <div className="flex items-center gap-4">
        {user && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-700">
                {user.name}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-indigo-50 text-indigo-700 capitalize">
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
