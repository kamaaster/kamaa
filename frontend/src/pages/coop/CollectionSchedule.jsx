import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function CollectionSchedule() {
  const api = useApi();
  const [schedules, setSchedules] = useState([]);
  const [season, setSeason] = useState(null);
  const [form, setForm] = useState({ dates: '', time: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) {
        setSeason(open);
        const data = await api.get(`/api/schedules/${open.seasonID}`);
        setSchedules(data || []);
      }
    }
    load();
  }, []);

  async function handlePost(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/schedules', { seasonID: season.seasonID, dates: form.dates.split(',').map(d => d.trim()), time: form.time });
      setMsg('Schedule posted!');
      setForm({ dates: '', time: '' });
      const data = await api.get(`/api/schedules/${season.seasonID}`);
      setSchedules(data || []);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Collection Schedule</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Post New Schedule</h2>
        <form onSubmit={handlePost} className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="label">Collection Dates (comma separated)</label>
            <input className="input" placeholder="2026-05-01, 2026-05-03, 2026-05-05"
              value={form.dates} onChange={e => setForm({...form, dates: e.target.value})} required />
          </div>
          <div>
            <label className="label">Collection Time</label>
            <input className="input" placeholder="e.g. 7:00 AM - 10:00 AM"
              value={form.time} onChange={e => setForm({...form, time: e.target.value})} required />
          </div>
          <div><button className="btn-primary">Post Schedule</button></div>
        </form>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Posted Schedules</h2>
        {schedules.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No schedules posted yet.</p>
        ) : (
          <div className="space-y-3">
            {schedules.map(s => (
              <div key={s.scheduleID} className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">Time: {s.time}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {s.dates.map(d => (
                    <span key={d} className="px-2 py-1 bg-coop-100 text-coop-800 rounded text-xs font-medium">{d}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
