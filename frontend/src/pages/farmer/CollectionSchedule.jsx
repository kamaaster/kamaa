import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function CollectionSchedule() {
  const api = useApi();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          const data = await api.get(`/api/schedules/${open.seasonID}`);
          setSchedules(data || []);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500 p-4">Loading...</div>;

  return (
    <div className="pb-20 md:pb-0">
      <h1 className="page-header">Collection Schedule</h1>
      <p className="text-sm text-gray-500 mb-4">Days when the cooperative collects cherry from farmers.</p>

      {schedules.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl">📅</span>
          <p className="text-gray-400 mt-3">No collection dates posted yet.</p>
          <p className="text-gray-400 text-sm">Check back soon.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {schedules.map(s => (
            <div key={s.scheduleID} className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">🕐</span>
                <p className="font-medium text-gray-700">{s.time}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {s.dates.map(d => (
                  <span key={d} className="px-3 py-2 bg-coop-100 text-coop-800 rounded-lg text-sm font-medium">
                    📅 {d}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
