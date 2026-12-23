import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/pos', label: 'POS Billing' },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/suppliers', label: 'Suppliers' },
  { to: '/purchases', label: 'Purchases' },
  { to: '/customers', label: 'Customers' },
  { to: '/sales', label: 'Sales' },
  { to: '/reports', label: 'Reports' },
];

const Sidebar = () => {
  const { pathname } = useLocation();

  return (
    <aside className="w-60 bg-gray-900 text-gray-100 min-h-screen p-4">
      <div className="text-lg font-bold mb-6 px-2">SmartPOS Menu</div>
      <nav className="flex flex-col gap-1">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`px-3 py-2 rounded text-sm ${
              pathname === link.to
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
