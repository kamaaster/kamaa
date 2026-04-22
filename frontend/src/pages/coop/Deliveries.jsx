import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { recordDelivery, getDeliveriesByBatch } from '../../services/delivery.service';

function Deliveries() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [deliveries, setDeliveries] = useState([]);
  const [searchBatchID, setSearchBatchID] = useState('');
  const [form, setForm] = useState({ deliveryID: '', batchID: '', farmerID: '', seasonID: '', kg: '', timestamp: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleRecord(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await recordDelivery(token, { ...form, kg: parseFloat(form.kg) });
      setMsg({ text: `Delivery ${form.deliveryID} recorded — SMS sent to farmer`, type: 'success' });
      setForm({ deliveryID: '', batchID: '', farmerID: '', seasonID: '', kg: '', timestamp: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to record delivery', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const res = await getDeliveriesByBatch(token, searchBatchID);
      const d = res.data.data; setDeliveries(Array.isArray(d) ? d : []);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to fetch deliveries', type: 'error' });
    }
  }

  const totalKg = deliveries.reduce((sum, d) => sum + d.kg, 0);

  return (
    <CoopLayout title="Deliveries">
      <Notification message={msg.text} type={msg.type} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Record Delivery</h3>
          <form onSubmit={handleRecord}>
            {[
              { label: 'Delivery ID', key: 'deliveryID', placeholder: 'D-001' },
              { label: 'Batch ID', key: 'batchID', placeholder: 'B-2024-001' },
              { label: 'Farmer ID', key: 'farmerID', placeholder: 'F-001' },
              { label: 'Season ID', key: 'seasonID', placeholder: 'SEASON-2024' },
              { label: 'Weight (kg)', key: 'kg', placeholder: '200', type: 'number' },
              { label: 'Timestamp', key: 'timestamp', placeholder: '2024-01-22T08:30:00' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} type={f.type || 'text'} placeholder={f.placeholder}
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
              </div>
            ))}
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? 'Recording...' : 'Record Delivery'}
            </button>
          </form>
        </div>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>View Deliveries by Batch</h3>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input style={{ ...inputStyle, flex: 1 }} placeholder="Enter Batch ID" value={searchBatchID}
              onChange={e => setSearchBatchID(e.target.value)} required />
            <button type="submit" style={btnStyle}>Search</button>
          </form>

          {deliveries.length > 0 && (
            <>
              <div style={{ background: '#f0fdf4', padding: '10px 14px', borderRadius: '6px', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1b4332' }}>
                Total: {deliveries.length} deliveries — {totalKg} kg pooled
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    {['Delivery ID', 'Farmer', 'KG', 'Time'].map(h => (
                      <th key={h} style={{ padding: '8px 10px', textAlign: 'left', borderBottom: '2px solid #dee2e6', fontWeight: '600' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((d, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '8px 10px', color: '#1b4332', fontWeight: '500' }}>{d.deliveryID}</td>
                      <td style={{ padding: '8px 10px' }}>{d.farmerID}</td>
                      <td style={{ padding: '8px 10px', fontWeight: '600' }}>{d.kg} kg</td>
                      <td style={{ padding: '8px 10px', color: '#666' }}>{d.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {deliveries.length === 0 && searchBatchID && (
            <p style={{ color: '#666', fontSize: '14px' }}>No deliveries found.</p>
          )}
        </div>
      </div>
    </CoopLayout>
  );
}

export default Deliveries;
