import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import FarmerLayout from '../../components/FarmerLayout';
import Notification from '../../components/Notification';
import { getDeliveriesByFarmer } from '../../services/delivery.service';

function MyDeliveries() {
  const { token, user } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [seasonID, setSeasonID] = useState('');

  async function fetchDeliveries() {
    if (!seasonID) return;
    setLoading(true);
    try {
      const res = await getDeliveriesByFarmer(token, user.username, seasonID);
      setDeliveries(res.data.data || []);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load deliveries', type: 'error' });
    } finally { setLoading(false); }
  }

  useEffect(() => {
    fetchDeliveries();
  }, [seasonID]);

  return (
    <FarmerLayout title="My Deliveries">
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
          onClick={fetchDeliveries}
          disabled={loading}
          style={{ marginLeft: '12px', padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {loading ? 'Loading...' : 'Load Deliveries'}
        </button>
      </div>

      {deliveries.length > 0 ? (
        <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f8f9fa' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Batch ID</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Kg Delivered</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Delivery Date</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((d, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{d.batchID}</td>
                  <td style={{ padding: '12px' }}>{d.kg} kg</td>
                  <td style={{ padding: '12px' }}>{d.deliveryDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          {seasonID ? 'No deliveries found for this season.' : 'Select a season to view deliveries.'}
        </div>
      )}
    </FarmerLayout>
  );
}

export default MyDeliveries;
