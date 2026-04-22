import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import MillLayout from '../../components/MillLayout';
import Notification from '../../components/Notification';
import { confirmBatchArrival, getProcessingStages } from '../../services/processing.service';
import { getBatchByID } from '../../services/batch.service';

function IncomingBatches() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [batch, setBatch] = useState(null);
  const [searchID, setSearchID] = useState('');
  const [form, setForm] = useState({ arrivalKg: '', timestamp: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const res = await getBatchByID(token, searchID);
      setBatch(res.data.data);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Batch not found', type: 'error' });
      setBatch(null);
    }
  }

  async function handleConfirm(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await confirmBatchArrival(token, searchID, { arrivalKg: parseFloat(form.arrivalKg), timestamp: form.timestamp });
      setMsg({ text: `Batch ${searchID} arrival confirmed`, type: 'success' });
      const res = await getBatchByID(token, searchID);
      setBatch(res.data.data);
      setForm({ arrivalKg: '', timestamp: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to confirm arrival', type: 'error' });
    } finally { setLoading(false); }
  }

  const statusColor = { IN_TRANSIT: '#007bff', ARRIVED: '#17a2b8', PROCESSING: '#ffc107', GRADED: '#fd7e14', CERTIFIED: '#20c997' };

  return (
    <MillLayout title="Incoming Batches">
      <Notification message={msg.text} type={msg.type} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1a1a2e', fontSize: '16px' }}>Search Batch</h3>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            <input style={{ ...inputStyle, flex: 1 }} placeholder="Enter Batch ID e.g. B-2024-001"
              value={searchID} onChange={e => setSearchID(e.target.value)} required />
            <button type="submit" style={btnStyle}>Search</button>
          </form>

          {batch && (
            <div style={{ fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontWeight: '700', fontSize: '16px', color: '#1a1a2e' }}>{batch.batchID}</span>
                <span style={{ background: `${statusColor[batch.status]}20`, color: statusColor[batch.status], padding: '3px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                  {batch.status}
                </span>
              </div>
              {[
                { label: 'Season', value: batch.seasonID },
                { label: 'Location', value: batch.location },
                { label: 'Total Cherry KG', value: `${batch.totalKg} kg` },
                { label: 'Departure KG', value: `${batch.departureKg} kg` },
                { label: 'Truck Reg', value: batch.truckReg || '-' },
                { label: 'Departure Date', value: batch.departureDate || '-' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ color: '#666' }}>{r.label}</span>
                  <span style={{ fontWeight: '600' }}>{r.value}</span>
                </div>
              ))}
              {batch.weightLossFlag && (
                <div style={{ background: '#fff3cd', border: '1px solid #ffc107', padding: '10px', borderRadius: '6px', marginTop: '12px', fontSize: '13px', color: '#856404' }}>
                  Warning: Weight loss exceeds 2% threshold
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 4px', color: '#1a1a2e', fontSize: '16px' }}>Confirm Batch Arrival</h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Records gate-in weight. Flags if weight loss exceeds 2%</p>
          <form onSubmit={handleConfirm}>
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Gate-In Weight (kg)</label>
              <input style={inputStyle} type="number" placeholder="1120" value={form.arrivalKg}
                onChange={e => setForm({ ...form, arrivalKg: e.target.value })} required />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Arrival Timestamp</label>
              <input style={inputStyle} placeholder="2024-01-23T07:00:00" value={form.timestamp}
                onChange={e => setForm({ ...form, timestamp: e.target.value })} required />
            </div>
            <button type="submit" style={btnStyle} disabled={loading || !batch}>
              {loading ? 'Confirming...' : 'Confirm Arrival'}
            </button>
            {!batch && <p style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>Search for a batch first</p>}
          </form>
        </div>
      </div>
    </MillLayout>
  );
}

export default IncomingBatches;
