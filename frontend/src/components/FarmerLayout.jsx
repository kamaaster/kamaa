import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

const menuItems = [
  { label: 'My Profile', path: '/farmer/profile' },
  { label: 'Collection Schedule', path: '/farmer/schedule' },
  { label: 'My Deliveries', path: '/farmer/deliveries' },
  { label: 'Factory Stats', path: '/farmer/stats' },
  { label: 'My Earnings', path: '/farmer/earnings' },
];

function FarmerLayout({ children, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>

      {/* Sidebar */}
      <div style={{
        width: '240px',
        background: '#2d6a4f',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Kirinyaga Coffee</div>
          <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>Farmer Portal</div>
        </div>

        {/* User info */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>{user?.username}</div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>Farmer</div>
        </div>

        {/* Menu */}
        <nav style={{ flex: 1, padding: '16px 0' }}>
          {menuItems.map((item) => (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                padding: '12px 20px',
                cursor: 'pointer',
                background: location.pathname === item.path ? 'rgba(255,255,255,0.1)' : 'transparent',
                borderLeft: location.pathname === item.path ? '3px solid #52b788' : '3px solid transparent',
                transition: 'all 0.2s',
              }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              onMouseOut={e => e.currentTarget.style.background = location.pathname === item.path ? 'rgba(255,255,255,0.1)' : 'transparent'}
            >
              {item.label}
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '10px',
              background: 'transparent',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <header style={{
          background: 'white',
          borderBottom: '1px solid #e0e0e0',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <h1 style={{ margin: 0, fontSize: '20px', color: '#1b4332' }}>{title}</h1>
          <LanguageSwitcher />
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: '24px', background: '#f8f9fa' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default FarmerLayout;