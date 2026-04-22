import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

const menuItems = [
  { label: 'Season Management', path: '/coop/seasons' },
  { label: 'Farmer Registry', path: '/coop/farmers' },
  { label: 'Pricing', path: '/coop/pricing' },
  { label: 'Batch Management', path: '/coop/batches' },
  { label: 'Collection Schedule', path: '/coop/schedule' },
  { label: 'Deliveries', path: '/coop/deliveries' },
  { label: 'SACCO Loans', path: '/coop/loans' },
  { label: 'Settlement', path: '/coop/settlement' },
];

function CoopLayout({ children, title }) {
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
        background: '#1b4332',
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
          <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>Cooperative Clerk</div>
        </div>

        {/* User info */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          fontSize: '13px'
        }}>
          <div style={{ opacity: 0.7 }}>Logged in as</div>
          <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.username}</div>
          <div style={{ opacity: 0.6, fontSize: '11px', marginTop: '4px' }}>Org1MSP</div>
        </div>

        {/* Menu */}
        <nav style={{ flex: 1, padding: '12px 0' }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <div
                key={item.path}
                onClick={() => navigate(item.path)}
                style={{
                  padding: '11px 20px',
                  cursor: 'pointer',
                  background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  borderLeft: isActive ? '3px solid #95d5b2' : '3px solid transparent',
                  fontSize: '14px',
                  color: isActive ? 'white' : 'rgba(255,255,255,0.75)',
                  fontWeight: isActive ? '600' : '400',
                  transition: 'all 0.2s',
                }}
                onMouseOver={e => {
                  if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                }}
                onMouseOut={e => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                {item.label}
              </div>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ marginBottom: '12px' }}>
            <LanguageSwitcher />
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '10px',
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, background: '#f5f5f5', overflow: 'auto' }}>
        {/* Top bar */}
        <div style={{
          background: 'white',
          padding: '16px 24px',
          borderBottom: '1px solid #e0e0e0',
          fontWeight: '600',
          fontSize: '18px',
          color: '#1b4332'
        }}>
          {title}
        </div>

        {/* Page content */}
        <div style={{ padding: '24px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default CoopLayout;
