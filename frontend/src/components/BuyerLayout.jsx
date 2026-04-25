import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/buyer',           label: '📊 Dashboard',   end: true },
  { to: '/buyer/available', label: '📦 Available Batches' },
  { to: '/buyer/offers',    label: '🤝 My Offers' },
];

export default function BuyerLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() { logout(); navigate('/login'); }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌍</span>
            <div>
              <p className="font-bold text-sm">Kirinyaga Buyer</p>
              <p className="text-gray-400 text-xs">Export Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-gray-700 text-white font-medium'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <p className="text-gray-400 text-xs mb-2">{auth?.username}</p>
          <button onClick={handleLogout} className="text-gray-400 hover:text-white text-xs">
            Sign out →
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-6"><Outlet /></div>
      </main>
    </div>
  );
}
