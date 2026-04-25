import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function SeasonManagement() {
  const api = useApi();
  const [seasons, setSeasons] = useState([]);
  const [form, setForm] = useState({ seasonID: '', startDate: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    const data = await api.get('/api/seasons');
    setSeasons(data || []);
  }

  useEffect(() => { load(); }, []);

  async function handleStart(e) {
    e.preventDefault();
    setLoading(true); setMsg('');
    try {
      await api.post('/api/seasons/start', form);
      setMsg('Season started successfully!');
      setForm({ seasonID: '', startDate: '' });
      load();
    } catch (err) { setMsg(`Error: ${err.message}`); }
    finally { setLoading(false); }
  }

  async function handleClose(seasonID) {
    const endDate = new Date().toISOString().split('T')[0];
    if (!window.confirm(`Close season ${seasonID}? This will trigger settlement.`)) return;
    try {
      await api.post('/api/seasons/close', { seasonID, endDate });
      setMsg(`Season ${seasonID} closed and settled.`);
      load();
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Season Management</h1>

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Start New Season</h2>
        {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}
        <form onSubmit={handleStart} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Season ID</label>
            <input className="input" placeholder="e.g. 2026" value={form.seasonID}
              onChange={e => setForm({...form, seasonID: e.target.value})} required />
          </div>
          <div>
            <label className="label">Start Date</label>
            <input className="input" type="date" value={form.startDate}
              onChange={e => setForm({...form, startDate: e.target.value})} required />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Starting...' : 'Start Season'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">All Seasons</h2>
        <div className="table-container">
          <table>
            <thead><tr>
              <th>Season ID</th><th>Start Date</th><th>End Date</th>
              <th>Cherry (kg)</th><th>Batches</th><th>Status</th><th>Action</th>
            </tr></thead>
            <tbody>
              {seasons.map(s => (
                <tr key={s.seasonID}>
                  <td className="font-medium">{s.seasonID}</td>
                  <td>{s.startDate}</td>
                  <td>{s.endDate || '—'}</td>
                  <td>{s.totalCherryKg.toLocaleString()}</td>
                  <td>{s.totalBatches}</td>
                  <td><span className={`badge-${s.status.toLowerCase()}`}>{s.status}</span></td>
                  <td>
                    {s.status === 'OPEN' && (
                      <button onClick={() => handleClose(s.seasonID)} className="btn-danger text-xs py-1 px-2">
                        Close Season
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
