import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MillLayout from '../../components/MillLayout';
import { getAllBatches } from '../../services/batch.service';

const menuItems = [
  { label: 'Incoming Batches', path: '/mill/incoming', desc: 'Confirm batch arrival and gate weight', icon: '📦', color: '#1a1a2e' },
  { label: 'Processing Floor', path: '/mill/processing', desc: 'Record PULPING, DRYING, HULLING, SORTING stages', icon: '⚙️', color: '#0f3460' },
  { label: 'Grading & Certification', path: '/mill/grading', desc: 'Assign grade AA/AB/C and certify batch', icon: '⭐', color: '#e94560' },
];

function MillDashboard() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [stats, setStats] = useState({ inTransit: 0, arrived: 0, processing: 0, graded: 0, certified: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      // Assuming we can get all batches; in real app, filter by season or add mill-specific endpoint
      const res = await getAllBatches(token, ''); // Empty seasonID to get all, or adjust
      const batches = res.data.data || [];
      const statusCounts = batches.reduce((acc, b) => {
        acc[b.status] = (acc[b.status] || 0) + 1;
        return acc;
      }, {});
      setStats({
        inTransit: statusCounts.IN_TRANSIT || 0,
        arrived: statusCounts.ARRIVED || 0,
        processing: statusCounts.PROCESSING || 0,
        graded: statusCounts.GRADED || 0,
        certified: statusCounts.CERTIFIED || 0,
      });
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  }

  return (
    <MillLayout title="Dashboard">
      <div style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 50%, #e94560 100%)', borderRadius: '20px', padding: '30px', color: 'white', marginBottom: '30px', boxShadow: '0 10px 30px rgba(26, 26, 46, 0.3)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '80px', height: '80px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-15px', left: '-15px', width: '50px', height: '50px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
        <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>Mill Operator Dashboard</h2>
        <p style={{ margin: '8px 0 0', opacity: 0.9, fontSize: '16px' }}>Welcome, {user?.username}</p>
      </div>

      {/* Batch Status Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>{stats.inTransit}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>In Transit</div>
        </div>
        <div style={{ background: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#17a2b8' }}>{stats.arrived}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Arrived</div>
        </div>
        <div style={{ background: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>{stats.processing}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Processing</div>
        </div>
        <div style={{ background: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fd7e14' }}>{stats.graded}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Graded</div>
        </div>
        <div style={{ background: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#20c997' }}>{stats.certified}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Certified</div>
        </div>
      </div>

      {/* Menu Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        {menuItems.map((item) => (
          <div key={item.path} onClick={() => navigate(item.path)}
            style={{ background: 'white', borderRadius: '16px', padding: '24px', cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', borderTop: '3px solid #1a1a2e' }}
            onMouseOver={e => e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)'}
            onMouseOut={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'}
          >
            <div style={{ fontSize: '40px', marginBottom: '16px', textAlign: 'center' }}>{item.icon}</div>
            <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '15px', marginBottom: '8px', textAlign: 'center' }}>{item.label}</div>
            <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.4', textAlign: 'center' }}>{item.desc}</div>
          </div>
        ))}
      </div>
    </MillLayout>
  );
}

export default MillDashboard;
