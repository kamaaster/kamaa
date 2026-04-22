import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CoopLayout from '../../components/CoopLayout';

const menuItems = [
  { label: 'Season Management', path: '/coop/seasons', desc: 'Start and close seasons, set floor prices', icon: '🌱', color: '#2d6a4f' },
  { label: 'Farmer Registry', path: '/coop/farmers', desc: 'Register farmers and update farm details', icon: '👥', color: '#52b788' },
  { label: 'Pricing', path: '/coop/pricing', desc: 'Set floor prices and deduction rates', icon: '💰', color: '#74c69d' },
  { label: 'Batch Management', path: '/coop/batches', desc: 'Open, close and dispatch batches', icon: '📦', color: '#2d6a4f' },
  { label: 'Collection Schedule', path: '/coop/schedule', desc: 'Post collection days for farmers', icon: '📅', color: '#52b788' },
  { label: 'Deliveries', path: '/coop/deliveries', desc: 'Record farmer cherry deliveries', icon: '🚚', color: '#74c69d' },
  { label: 'SACCO Loans', path: '/coop/loans', desc: 'Manage farmer loans and credit limits', icon: '💳', color: '#2d6a4f' },
  { label: 'Settlement', path: '/coop/settlement', desc: 'End of season farmer earnings', icon: '📊', color: '#52b788' },
];

function CoopDashboard() {
  const navigate = useNavigate();

  return (
    <CoopLayout title="Dashboard">
      <div style={{
        background: 'linear-gradient(135deg, #2d6a4f 0%, #52b788 50%, #74c69d 100%)',
        borderRadius: '20px',
        padding: '30px',
        color: 'white',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(45, 106, 79, 0.3)',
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
          Cooperative Dashboard
        </h2>
        <p style={{ margin: '8px 0 0', opacity: 0.9, fontSize: '16px' }}>
          Manage the coffee supply chain efficiently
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
              color: '#1b4332',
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
    </CoopLayout>
  );
}

export default CoopDashboard;
