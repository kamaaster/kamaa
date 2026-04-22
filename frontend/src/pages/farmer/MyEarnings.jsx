import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import FarmerLayout from '../../components/FarmerLayout';
import Notification from '../../components/Notification';
import { getFarmerEarningsStatement } from '../../services/settlement.service';

function MyEarnings() {
  const { token, user } = useAuth();
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [seasonID, setSeasonID] = useState('');

  async function fetchEarnings() {
    if (!seasonID) return;
    setLoading(true);
    try {
      const res = await getFarmerEarningsStatement(token, user.username, seasonID);
      setStatement(res.data.data);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load earnings', type: 'error' });
      setStatement(null);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    fetchEarnings();
  }, [seasonID]);

  return (
    <FarmerLayout title="My Earnings">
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
          onClick={fetchEarnings}
          disabled={loading}
          style={{ marginLeft: '12px', padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {loading ? 'Loading...' : 'Load Earnings'}
        </button>
      </div>

      {statement ? (
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ marginTop: 0, color: '#2d6a4f' }}>Earnings Statement - {seasonID}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <strong>Gross Earnings:</strong> KES {statement.grossEarnings?.toFixed(2)}
            </div>
            <div>
              <strong>Milling Fee:</strong> KES {statement.millingFee?.toFixed(2)}
            </div>
            <div>
              <strong>Transport Fee:</strong> KES {statement.transportFee?.toFixed(2)}
            </div>
            <div>
              <strong>Levy:</strong> KES {statement.levy?.toFixed(2)}
            </div>
            <div>
              <strong>Loans Deducted:</strong> KES {statement.loansDeducted?.toFixed(2)}
            </div>
            <div style={{ fontWeight: 'bold', color: statement.netEarnings >= 0 ? 'green' : 'red' }}>
              <strong>Net Earnings:</strong> KES {statement.netEarnings?.toFixed(2)}
            </div>
            <div>
              <strong>Status:</strong> {statement.status}
            </div>
            <div>
              <strong>Settlement Date:</strong> {statement.settlementDate}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          {seasonID ? 'No earnings statement found for this season.' : 'Select a season to view earnings.'}
        </div>
      )}
    </FarmerLayout>
  );
}

export default MyEarnings;
