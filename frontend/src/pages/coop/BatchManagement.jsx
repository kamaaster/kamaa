import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { openBatch, closeBatch, recordTransport, getAllBatches } from '../../services/batch.service';

function BatchManagement() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState([]);
  const [seasonID, setSeasonID] = useState('SEASON-2024');
  const [openForm, setOpenForm] = useState({ batchID: '', seasonID: '', location: '' });
  const [transportForm, setTransportForm] = useState({ batchID: '', truckReg: '', departureKg: '', departureDate: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  useEffect(() => { fetchBatches(); }, [seasonID]);

  async function fetchBatches() {
    try {
      const res = await getAllBatches(token, seasonID);
      const d = res.data.data; setBatches(Array.isArray(d) ? d : []);
    } catch (err) { setBatches([]); }
  }

  async function handleOpen(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await openBatch(token, openForm);
      setMsg({ text: `Batch ${openForm.batchID} opened`, type: 'success' });
      setOpenForm({ batchID: '', seasonID: '', location: '' });
      fetchBatches();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to open batch', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleClose(batchID) {
    if (!window.confirm(`Close batch ${batchID}?`)) return;
    try {
      await closeBatch(token, batchID);
      setMsg({ text: `Batch ${batchID} closed`, type: 'success' });
      fetchBatches();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to close batch', type: 'error' });
    }
  }

  async function handleTransport(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await recordTransport(token, transportForm.batchID, {
        truckReg: transportForm.truckReg,
        departureKg: parseFloat(transportForm.departureKg),
        departureDate: transportForm.departureDate
      });
      setMsg({ text: `Transport recorded for ${transportForm.batchID}`, type: 'success' });
      setTransportForm({ batchID: '', truckReg: '', departureKg: '', departureDate: '' });
      fetchBatches();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to record transport', type: 'error' });
    } finally { setLoading(false); }
  }

  const statusColor = { OPEN: '#28a745', CLOSED: '#6c757d', IN_TRANSIT: '#007bff', ARRIVED: '#17a2b8', PROCESSING: '#ffc107', GRADED: '#fd7e14', CERTIFIED: '#20c997', PURCHASED: '#6f42c1' };

  return (
    <CoopLayout title="Batch Management">
      <Notification message={msg.text} type={msg.type} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

        {/* Open Batch */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Open New Batch</h3>
          <form onSubmit={handleOpen}>
            {[
              { label: 'Batch ID', key: 'batchID', placeholder: 'B-2024-001' },
              { label: 'Season ID', key: 'seasonID', placeholder: 'SEASON-2024' },
              { label: 'Collection Location', key: 'location', placeholder: 'Mutira Centre' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} placeholder={f.placeholder} value={openForm[f.key]}
                  onChange={e => setOpenForm({ ...openForm, [f.key]: e.target.value })} required />
              </div>
            ))}
            <button type="submit" style={btnStyle} disabled={loading}>Open Batch</button>
          </form>
        </div>

        {/* Record Transport */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Record Transport</h3>
          <form onSubmit={handleTransport}>
            {[
              { label: 'Batch ID', key: 'batchID', placeholder: 'B-2024-001' },
              { label: 'Truck Reg', key: 'truckReg', placeholder: 'KBX-123Y' },
              { label: 'Departure Weight (kg)', key: 'departureKg', placeholder: '1150', type: 'number' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} type={f.type || 'text'} placeholder={f.placeholder}
                  value={transportForm[f.key]} onChange={e => setTransportForm({ ...transportForm, [f.key]: e.target.value })} required />
              </div>
            ))}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Departure Date</label>
              <input style={inputStyle} type="date" value={transportForm.departureDate}
                onChange={e => setTransportForm({ ...transportForm, departureDate: e.target.value })} required />
            </div>
            <button type="submit" style={btnStyle} disabled={loading}>Record Transport</button>
          </form>
        </div>
      </div>

      {/* Batches Table */}
      <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, color: '#1b4332', fontSize: '16px' }}>All Batches</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input style={{ ...inputStyle, width: '160px' }} placeholder="Season ID" value={seasonID}
              onChange={e => setSeasonID(e.target.value)} />
            <button onClick={fetchBatches} style={btnStyle}>Refresh</button>
          </div>
        </div>
        {batches.length === 0 ? (
          <p style={{ color: '#666', fontSize: '14px' }}>No batches found for {seasonID}.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                {['Batch ID', 'Location', 'Status', 'Total KG', 'Truck', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '2px solid #dee2e6', fontWeight: '600', color: '#444' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {batches.map((b, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '10px 12px', fontWeight: '600', color: '#1b4332' }}>{b.batchID}</td>
                  <td style={{ padding: '10px 12px' }}>{b.location}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ background: `${statusColor[b.status]}20`, color: statusColor[b.status], padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                      {b.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>{b.totalKg} kg</td>
                  <td style={{ padding: '10px 12px' }}>{b.truckReg || '-'}</td>
                  <td style={{ padding: '10px 12px' }}>
                    {b.status === 'OPEN' && (
                      <button onClick={() => handleClose(b.batchID)}
                        style={{ padding: '4px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                        Close
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </CoopLayout>
  );
}

export default BatchManagement;
