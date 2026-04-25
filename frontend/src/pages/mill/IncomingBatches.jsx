import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function IncomingBatches() {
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
          setBatches((b || []).filter(batch => batch.status === 'CLOSED'));
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="page-header">Incoming Batches</h1>
      <p className="text-sm text-gray-500 mb-4">Batches closed by the cooperative and ready for processing.</p>
      {batches.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400">No batches awaiting processing.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead><tr>
                <th>Batch ID</th><th>Season</th><th>Cherry (kg)</th><th>Closed At</th><th>Status</th>
              </tr></thead>
              <tbody>
                {batches.map(b => (
                  <tr key={b.batchID}>
                    <td className="font-medium">{b.batchID}</td>
                    <td>{b.seasonID}</td>
                    <td>{b.totalCherryKg} kg</td>
                    <td className="text-xs text-gray-500">{new Date(b.closedAt * 1000).toLocaleString()}</td>
                    <td><span className="badge-closed">{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
