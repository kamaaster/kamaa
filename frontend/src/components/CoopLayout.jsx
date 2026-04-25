import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/coop',           label: '📊 Dashboard',   end: true },
  { to: '/coop/seasons',   label: '📅 Seasons' },
  { to: '/coop/pricing',   label: '💰 Pricing' },
  { to: '/coop/farmers',   label: '👨‍🌾 Farmers' },
  { to: '/coop/schedules', label: '🗓️ Schedules' },
  { to: '/coop/batches',   label: '📦 Batches' },
  { to: '/coop/deliveries',label: '🚜 Deliveries' },
  { to: '/coop/loans',     label: '🏦 Loans' },
  { to: '/coop/settlement',label: '💳 Settlement' },
];

export default function CoopLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() { logout(); navigate('/login'); }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-coop-800 text-white flex flex-col">
        <div className="p-5 border-b border-coop-700">
          <div className="flex items-center gap-3">
            <span className="text-2xl">☕</span>
            <div>
              <p className="font-bold text-sm">Kirinyaga Coffee</p>
              <p className="text-coop-300 text-xs">Cooperative</p>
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
                    ? 'bg-coop-600 text-white font-medium'
                    : 'text-coop-200 hover:bg-coop-700 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-coop-700">
          <p className="text-coop-300 text-xs mb-2">{auth?.username}</p>
          <button onClick={handleLogout} className="text-coop-300 hover:text-white text-xs">
            Sign out →
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
