import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import FarmerLayout from '../../components/FarmerLayout';
import Notification from '../../components/Notification';
import { getCoopDailyStats } from '../../services/stats.service';

function FactoryStats() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [seasonID, setSeasonID] = useState('');

  async function fetchStats() {
    if (!seasonID) return;
    setLoading(true);
    try {
      const res = await getCoopDailyStats(token, seasonID);
      setStats(res.data.data);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load stats', type: 'error' });
      setStats(null);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    fetchStats();
  }, [seasonID]);

  return (
    <FarmerLayout title="Factory Stats">
      <Notification msg={msg.text} type={msg.type} onClose={() => setMsg({ text: '', type: '' })} />

      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Select Season</label>
        <input
          type="text"
          placeholder="Enter Season ID (e.g., S-2024)"
          value={seasonID}
          onChange={e => setSeasonID(e.target.value)}
          style={{ padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', width: '300px' }}
        />
        <button
          onClick={fetchStats}
          disabled={loading}
          style={{ marginLeft: '12px', padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {loading ? 'Loading...' : 'Load Stats'}
        </button>
      </div>

      {stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 8px', color: '#2d6a4f' }}>Total Kg Collected</h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{stats.totalKg?.toFixed(2)} kg</p>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 8px', color: '#2d6a4f' }}>Active Farmers</h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{stats.activeFarmers}</p>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 8px', color: '#2d6a4f' }}>Active Batches</h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{stats.activeBatches}</p>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 8px', color: '#2d6a4f' }}>Total Revenue</h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>KES {stats.totalRevenue?.toFixed(2)}</p>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          {seasonID ? 'No stats available for this season.' : 'Select a season to view factory stats.'}
        </div>
      )}
    </FarmerLayout>
  );
}

export default FactoryStats;
