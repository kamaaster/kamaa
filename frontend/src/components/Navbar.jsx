import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabels = {
    clerk: 'Coop Clerk',
    operator: 'Mill Operator',
    agent: 'Buyer Agent',
    farmer: 'Farmer'
  };

  return (
    <nav style={{
      background: '#2d6a4f',
      color: 'white',
      padding: '12px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '20px' }}>☕</span>
        <strong style={{ fontSize: '16px' }}>Kirinyaga Coffee Chain</strong>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user && (
          <span style={{ fontSize: '14px', opacity: 0.9 }}>
            {user.username} • {roleLabels[user.role]}
          </span>
        )}
        <LanguageSwitcher />
        <button
          onClick={handleLogout}
          style={{
            background: 'rgba(255,255,255,0.2)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.4)',
            padding: '6px 14px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {t('logout')}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
