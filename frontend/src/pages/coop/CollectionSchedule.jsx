import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { postCollectionSchedule, getAllSchedules } from '../../services/schedule.service';

function CollectionSchedule() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [seasonID, setSeasonID] = useState('SEASON-2024');
  const [form, setForm] = useState({ scheduleID: '', batchID: '', seasonID: '', dates: '', location: '', time: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  useEffect(() => { fetchSchedules(); }, []);

  async function fetchSchedules() {
    try {
      const res = await getAllSchedules(token, seasonID);
      const data = res.data.data;
      setSchedules(Array.isArray(data) ? data : []);
    } catch (err) {
      setSchedules([]);
    }
  }

  async function handlePost(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await postCollectionSchedule(token, form);
      setMsg({ text: `Schedule ${form.scheduleID} posted — SMS sent to all farmers`, type: 'success' });
      setForm({ scheduleID: '', batchID: '', seasonID: '', dates: '', location: '', time: '' });
      fetchSchedules();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to post schedule', type: 'error' });
    } finally { setLoading(false); }
  }

  return (
    <CoopLayout title="Collection Schedule">
      <Notification message={msg.text} type={msg.type} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Post Collection Schedule</h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Farmers will receive SMS notification</p>
          <form onSubmit={handlePost}>
            {[
              { label: 'Schedule ID', key: 'scheduleID', placeholder: 'SCH-001' },
              { label: 'Batch ID', key: 'batchID', placeholder: 'B-2024-001' },
              { label: 'Season ID', key: 'seasonID', placeholder: 'SEASON-2024' },
              { label: 'Collection Dates', key: 'dates', placeholder: '22 Jan, 23 Jan, 24 Jan' },
              { label: 'Location', key: 'location', placeholder: 'Mutira Collection Centre' },
              { label: 'Time', key: 'time', placeholder: '07:00-12:00' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} placeholder={f.placeholder} value={form[f.key]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
              </div>
            ))}
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? 'Posting...' : 'Post Schedule'}
            </button>
          </form>
        </div>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, color: '#1b4332', fontSize: '16px' }}>Posted Schedules</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input style={{ ...inputStyle, width: '140px' }} value={seasonID}
                onChange={e => setSeasonID(e.target.value)} />
              <button onClick={fetchSchedules} style={btnStyle}>Load</button>
            </div>
          </div>
          {schedules.length === 0 ? (
            <p style={{ color: '#666', fontSize: '14px' }}>No schedules found.</p>
          ) : (
            schedules.map((s, i) => (
              <div key={i} style={{ padding: '14px', border: '1px solid #e0e0e0', borderRadius: '6px', marginBottom: '10px' }}>
                <div style={{ fontWeight: '600', color: '#1b4332', marginBottom: '6px' }}>{s.scheduleID}</div>
                <div style={{ fontSize: '13px', color: '#555', lineHeight: '1.8' }}>
                  <div>Batch: {s.batchID}</div>
                  <div>Dates: {s.dates}</div>
                  <div>Location: {s.location}</div>
                  <div>Time: {s.time}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </CoopLayout>
  );
}

export default CollectionSchedule;
