import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/farmer',             label: '🏠 Overview',     end: true },
  { to: '/farmer/deliveries',  label: '🚜 My Deliveries' },
  { to: '/farmer/batches',     label: '📦 My Batches' },
  { to: '/farmer/track',       label: '🔍 Track Batch' },
  { to: '/farmer/earnings',    label: '💰 Earnings' },
  { to: '/farmer/schedule',    label: '📅 Schedule' },
];

export default function FarmerLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() { logout(); navigate('/login'); }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="bg-coop-700 text-white px-4 py-3 flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2">
          <span className="text-xl">☕</span>
          <span className="font-bold text-sm">Kirinyaga Farmer</span>
        </div>
        <button onClick={handleLogout} className="text-coop-200 text-xs">Sign out</button>
      </header>

      <div className="flex flex-1">
        <aside className="hidden md:flex w-64 bg-coop-700 text-white flex-col">
          <div className="p-5 border-b border-coop-600">
            <div className="flex items-center gap-3">
              <span className="text-2xl">☕</span>
              <div>
                <p className="font-bold text-sm">Kirinyaga Farmer</p>
                <p className="text-coop-300 text-xs">{auth?.username}</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {nav.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-coop-500 text-white font-medium' : 'text-coop-200 hover:bg-coop-600 hover:text-white'
                  }`}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-coop-600">
            <button onClick={handleLogout} className="text-coop-300 hover:text-white text-xs">Sign out →</button>
          </div>
        </aside>

        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-6"><Outlet /></div>
          <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex">
            {nav.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) =>
                  `flex-1 flex flex-col items-center py-2 text-xs ${isActive ? 'text-coop-600 font-medium' : 'text-gray-500'}`}>
                <span className="text-lg">{item.label.split(' ')[0]}</span>
                <span>{item.label.split(' ').slice(1).join(' ')}</span>
              </NavLink>
            ))}
          </nav>
        </main>
      </div>
    </div>
  );
}
