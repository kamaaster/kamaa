import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import BuyerLayout from '../../components/BuyerLayout';
import Notification from '../../components/Notification';
import { getAvailableBatches } from '../../services/batch.service';

function AvailableBatches() {
  const { token } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [seasonID, setSeasonID] = useState('');

  async function fetchBatches() {
    if (!seasonID) return;
    setLoading(true);
    try {
      const res = await getAvailableBatches(token, seasonID);
      setBatches(res.data.data || []);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load batches', type: 'error' });
    } finally { setLoading(false); }
  }

  useEffect(() => {
    fetchBatches();
  }, [seasonID]);

  return (
    <BuyerLayout title="Available Batches">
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
          onClick={fetchBatches}
          disabled={loading}
          style={{ marginLeft: '12px', padding: '10px 20px', background: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {loading ? 'Loading...' : 'Load Batches'}
        </button>
      </div>

      {batches.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {batches.map((b) => (
            <div key={b.batchID} style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <h4 style={{ marginTop: 0, color: '#1a1a2e' }}>Batch {b.batchID}</h4>
              <p><strong>Grade:</strong> {b.grade}</p>
              <p><strong>Green Beans:</strong> {b.greenBeansKg?.toFixed(2)} kg</p>
              <p><strong>Moisture:</strong> {b.moisture}%</p>
              <p><strong>Outturn:</strong> {b.outTurn}%</p>
              <p><strong>Offer Price:</strong> KES {b.offerPrice?.toFixed(2)}/kg</p>
              <button style={{ width: '100%', padding: '10px', background: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                Make Offer
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          {seasonID ? 'No available batches for this season.' : 'Select a season to view available batches.'}
        </div>
      )}
    </BuyerLayout>
  );
}

export default AvailableBatches;
