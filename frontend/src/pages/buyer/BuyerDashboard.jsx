import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerLayout from '../../components/BuyerLayout';

const menuItems = [
  { label: 'Available Batches', path: '/buyer/available', desc: 'Browse certified batches for purchase', icon: '📦', color: '#1a1a2e' },
  { label: 'My Offers', path: '/buyer/offers', desc: 'View submitted offers and status', icon: '💼', color: '#0f3460' },
  { label: 'Purchased', path: '/buyer/purchased', desc: 'History of completed purchases', icon: '✅', color: '#e94560' },
];

function BuyerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <BuyerLayout title="Dashboard">
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 50%, #e94560 100%)',
        borderRadius: '20px',
        padding: '30px',
        color: 'white',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(26, 26, 46, 0.3)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '80px',
          height: '80px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-15px',
          left: '-15px',
          width: '50px',
          height: '50px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%'
        }}></div>
        <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
          Buyer Dashboard
        </h2>
        <p style={{ margin: '8px 0 0', opacity: 0.9, fontSize: '16px' }}>
          Welcome, {user?.username}
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        {menuItems.map((item) => (
          <div
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: `2px solid ${item.color}20`,
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={e => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
              e.currentTarget.style.borderColor = item.color;
            }}
            onMouseOut={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
              e.currentTarget.style.borderColor = `${item.color}20`;
            }}
          >
            <div style={{
              fontSize: '40px',
              marginBottom: '16px',
              textAlign: 'center'
            }}>
              {item.icon}
            </div>
            <div style={{
              fontWeight: '700',
              color: '#1a1a2e',
              fontSize: '18px',
              marginBottom: '10px',
              textAlign: 'center'
            }}>
              {item.label}
            </div>
            <div style={{
              fontSize: '14px',
              color: '#666',
              lineHeight: '1.5',
              textAlign: 'center'
            }}>
              {item.desc}
            </div>
            <div style={{
              position: 'absolute',
              bottom: '0',
              left: '0',
              width: '100%',
              height: '4px',
              background: `linear-gradient(90deg, ${item.color}, ${item.color}80)`,
              transform: 'scaleX(0)',
              transition: 'transform 0.3s ease',
              transformOrigin: 'left'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scaleX(1)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scaleX(0)'}
            ></div>
          </div>
        ))}
      </div>
    </BuyerLayout>
  );
}

export default BuyerDashboard;
