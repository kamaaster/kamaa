import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { getFarmerEarningsStatement } from '../../services/settlement.service';

function Settlement() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [statement, setStatement] = useState(null);
  const [farmerID, setFarmerID] = useState('');
  const [seasonID, setSeasonID] = useState('SEASON-2024');

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleFetch(e) {
    e.preventDefault();
    try {
      const res = await getFarmerEarningsStatement(token, farmerID, seasonID);
      setStatement(res.data.data);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'No statement found', type: 'error' });
      setStatement(null);
    }
  }

  return (
    <CoopLayout title="Settlement">
      <Notification message={msg.text} type={msg.type} />

      <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '20px' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>View Farmer Earnings Statement</h3>
        <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Statement is generated when season is closed</p>
        <form onSubmit={handleFetch} style={{ display: 'flex', gap: '10px' }}>
          <input style={{ ...inputStyle, maxWidth: '180px' }} placeholder="Farmer ID" value={farmerID}
            onChange={e => setFarmerID(e.target.value)} required />
          <input style={{ ...inputStyle, maxWidth: '180px' }} placeholder="Season ID" value={seasonID}
            onChange={e => setSeasonID(e.target.value)} required />
          <button type="submit" style={btnStyle}>View Statement</button>
        </form>
      </div>

      {statement && (
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1b4332', fontSize: '16px' }}>
            Earnings Statement — {statement.farmerID} — {statement.seasonID}
          </h3>

          {/* Batch Breakdown */}
          {statement.batchBreakdown && statement.batchBreakdown.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '14px', color: '#444' }}>Batch Earnings</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    {['Batch ID', 'Cherry KG', 'Gross Amount'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', borderBottom: '2px solid #dee2e6', fontWeight: '600' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {statement.batchBreakdown.map((b, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '8px 12px', color: '#1b4332', fontWeight: '500' }}>{b.batchID}</td>
                      <td style={{ padding: '8px 12px' }}>{b.cherryKg} kg</td>
                      <td style={{ padding: '8px 12px', fontWeight: '600' }}>KES {b.grossAmount?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary */}
          <div style={{ borderTop: '2px solid #dee2e6', paddingTop: '16px' }}>
            {[
              { label: 'Gross Earnings', value: statement.grossEarnings, color: '#1b4332' },
              { label: 'SACCO Loans', value: -statement.totalLoans, color: '#dc3545' },
              { label: 'Milling Fee', value: -statement.millingFee, color: '#dc3545' },
              { label: 'Transport Fee', value: -statement.transportFee, color: '#dc3545' },
              { label: 'Coop Levy', value: -statement.levyFee, color: '#dc3545' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '14px' }}>
                <span style={{ color: '#555' }}>{r.label}</span>
                <span style={{ fontWeight: '600', color: r.color }}>KES {Math.abs(r.value)?.toLocaleString()}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: '16px', fontWeight: '700', borderTop: '2px solid #1b4332', marginTop: '4px' }}>
              <span>NET PAYOUT</span>
              <span style={{ color: statement.netPayout >= 0 ? '#1b4332' : '#dc3545' }}>
                KES {statement.netPayout?.toLocaleString()}
                {statement.netPayout < 0 && ' (Shortfall)'}
              </span>
            </div>
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <span style={{
                background: statement.status === 'PAID' ? '#d4edda' : '#f8d7da',
                color: statement.status === 'PAID' ? '#155724' : '#721c24',
                padding: '6px 20px', borderRadius: '20px', fontSize: '13px', fontWeight: '600'
              }}>{statement.status}</span>
            </div>
          </div>
        </div>
      )}
    </CoopLayout>
  );
}

export default Settlement;
