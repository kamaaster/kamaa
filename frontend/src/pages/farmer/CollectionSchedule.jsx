import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import FarmerLayout from '../../components/FarmerLayout';
import Notification from '../../components/Notification';
import { getAllSchedules } from '../../services/schedule.service';

function CollectionSchedule() {
  const { token } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [seasonID, setSeasonID] = useState('');

  async function fetchSchedules() {
    if (!seasonID) return;
    setLoading(true);
    try {
      const res = await getAllSchedules(token, seasonID);
      setSchedules(res.data.data || []);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load schedules', type: 'error' });
    } finally { setLoading(false); }
  }

  useEffect(() => {
    fetchSchedules();
  }, [seasonID]);

  return (
    <FarmerLayout title="Collection Schedule">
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
          onClick={fetchSchedules}
          disabled={loading}
          style={{ marginLeft: '12px', padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {loading ? 'Loading...' : 'Load Schedule'}
        </button>
      </div>

      {schedules.length > 0 ? (
        <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f8f9fa' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Batch ID</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Location</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Date</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Time</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{s.batchID}</td>
                  <td style={{ padding: '12px' }}>{s.location}</td>
                  <td style={{ padding: '12px' }}>{s.collectionDate}</td>
                  <td style={{ padding: '12px' }}>{s.collectionTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          {seasonID ? 'No collection schedules found for this season.' : 'Select a season to view schedules.'}
        </div>
      )}
    </FarmerLayout>
  );
}

export default CollectionSchedule;
