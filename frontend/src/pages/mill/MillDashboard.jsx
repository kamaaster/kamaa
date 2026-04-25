import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function MillDashboard() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          const b = await api.get(`/api/batches/season/${open.seasonID}`);
          setBatches(b || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const closed      = batches.filter(b => b.status === 'CLOSED');
  const processing  = batches.filter(b => b.status === 'PROCESSING');
  const graded      = batches.filter(b => b.status === 'GRADED');
  const certified   = batches.filter(b => b.status === 'CERTIFIED');

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="page-header">Mill Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="stat-card border-l-4 border-gray-400">
          <p className="text-xs text-gray-500">Awaiting Processing</p>
          <p className="text-2xl font-bold text-gray-800">{closed.length}</p>
        </div>
        <div className="stat-card border-l-4 border-blue-400">
          <p className="text-xs text-gray-500">In Processing</p>
          <p className="text-2xl font-bold text-blue-700">{processing.length}</p>
        </div>
        <div className="stat-card border-l-4 border-purple-400">
          <p className="text-xs text-gray-500">Graded</p>
          <p className="text-2xl font-bold text-purple-700">{graded.length}</p>
        </div>
        <div className="stat-card border-l-4 border-yellow-400">
          <p className="text-xs text-gray-500">Certified</p>
          <p className="text-2xl font-bold text-yellow-700">{certified.length}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Recent Batches</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Cherry (kg)</th>
                <th>AA kg</th>
                <th>AB kg</th>
                <th>Outturn %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {batches.slice(0, 10).map(b => (
                <tr key={b.batchID}>
                  <td className="font-medium">{b.batchID}</td>
                  <td>{b.totalCherryKg}</td>
                  <td>{b.aaKg || '—'}</td>
                  <td>{b.abKg || '—'}</td>
                  <td>{b.outturn ? `${b.outturn}%` : '—'}</td>
                  <td><span className={`badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
