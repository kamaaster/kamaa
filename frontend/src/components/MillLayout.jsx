import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/mill',            label: '📊 Dashboard',    end: true },
  { to: '/mill/incoming',   label: '📥 Incoming Batches' },
  { to: '/mill/processing', label: '⚙️ Processing' },
  { to: '/mill/grading',    label: '🏆 Grading' },
];

export default function MillLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() { logout(); navigate('/login'); }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-coffee-800 text-white flex flex-col">
        <div className="p-5 border-b border-coffee-700">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏭</span>
            <div>
              <p className="font-bold text-sm">Kirinyaga Mill</p>
              <p className="text-coffee-300 text-xs">Processing Unit</p>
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
                    ? 'bg-coffee-600 text-white font-medium'
                    : 'text-coffee-200 hover:bg-coffee-700 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-coffee-700">
          <p className="text-coffee-300 text-xs mb-2">{auth?.username}</p>
          <button onClick={handleLogout} className="text-coffee-300 hover:text-white text-xs">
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
