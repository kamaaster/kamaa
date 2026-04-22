import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { startSeason, closeSeason, getAllSeasons } from '../../services/season.service';

function SeasonManagement() {
  const { token } = useAuth();
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [form, setForm] = useState({ seasonID: '', startDate: '' });
  const [closeForm, setCloseForm] = useState({ seasonID: '', endDate: '' });

  useEffect(() => { fetchSeasons(); }, []);

  async function fetchSeasons() {
    try {
      const res = await getAllSeasons(token);
      const d = res.data.data; setSeasons(Array.isArray(d) ? d : []);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load seasons', type: 'error' });
    }
  }

  async function handleStart(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await startSeason(token, form);
      setMsg({ text: `Season ${form.seasonID} started successfully`, type: 'success' });
      setForm({ seasonID: '', startDate: '' });
      fetchSeasons();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to start season', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleClose(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await closeSeason(token, closeForm.seasonID, { endDate: closeForm.endDate });
      setMsg({ text: `Season ${closeForm.seasonID} closed successfully`, type: 'success' });
      setCloseForm({ seasonID: '', endDate: '' });
      fetchSeasons();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to close season', type: 'error' });
    } finally { setLoading(false); }
  }

  const inputStyle = {
    width: '100%', padding: '9px 12px', border: '1px solid #ddd',
    borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box'
  };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = {
    padding: '10px 20px', background: '#2d6a4f', color: 'white',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px'
  };

  return (
    <CoopLayout title="Season Management">
      <Notification message={msg.text} type={msg.type} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>

        {/* Start Season */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1b4332', fontSize: '16px' }}>Start New Season</h3>
          <form onSubmit={handleStart}>
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Season ID</label>
              <input style={inputStyle} placeholder="e.g. SEASON-2024" value={form.seasonID}
                onChange={e => setForm({ ...form, seasonID: e.target.value })} required />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Start Date</label>
              <input style={inputStyle} type="date" value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })} required />
            </div>
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? 'Starting...' : 'Start Season'}
            </button>
          </form>
        </div>

        {/* Close Season */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1b4332', fontSize: '16px' }}>Close Season</h3>
          <form onSubmit={handleClose}>
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Season ID</label>
              <input style={inputStyle} placeholder="e.g. SEASON-2024" value={closeForm.seasonID}
                onChange={e => setCloseForm({ ...closeForm, seasonID: e.target.value })} required />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>End Date</label>
              <input style={inputStyle} type="date" value={closeForm.endDate}
                onChange={e => setCloseForm({ ...closeForm, endDate: e.target.value })} required />
            </div>
            <button type="submit" style={{ ...btnStyle, background: '#dc3545' }} disabled={loading}>
              {loading ? 'Closing...' : 'Close Season'}
            </button>
          </form>
        </div>
      </div>

      {/* Seasons List */}
      <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>All Seasons</h3>
        {seasons.length === 0 ? (
          <p style={{ color: '#666', fontSize: '14px' }}>No seasons found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                {['Season ID', 'Start Date', 'End Date', 'Status', 'Total KG', 'Revenue'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '2px solid #dee2e6', fontWeight: '600', color: '#444' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {seasons.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '10px 12px', fontWeight: '600', color: '#1b4332' }}>{s.seasonID}</td>
                  <td style={{ padding: '10px 12px' }}>{s.startDate}</td>
                  <td style={{ padding: '10px 12px' }}>{s.endDate || '-'}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      background: s.status === 'ACTIVE' ? '#d4edda' : '#f8d7da',
                      color: s.status === 'ACTIVE' ? '#155724' : '#721c24',
                      padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600'
                    }}>{s.status}</span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>{s.totalKg} kg</td>
                  <td style={{ padding: '10px 12px' }}>KES {s.totalRevenue?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </CoopLayout>
  );
}

export default SeasonManagement;
