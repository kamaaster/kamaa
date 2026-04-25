import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { Link } from 'react-router-dom';

export default function BuyerDashboard() {
  const api = useApi();
  const [available, setAvailable] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          const b = await api.get(`/api/purchases/available/${open.seasonID}`);
          setAvailable(b || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="page-header">Buyer Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="stat-card border-l-4 border-yellow-400">
          <p className="text-xs text-gray-500">Available Batches</p>
          <p className="text-3xl font-bold text-yellow-700">{available.length}</p>
          <Link to="/buyer/available" className="text-xs text-coop-600 hover:underline mt-1">
            View all →
          </Link>
        </div>
        <div className="stat-card border-l-4 border-coop-400">
          <p className="text-xs text-gray-500">Total AA kg Available</p>
          <p className="text-3xl font-bold text-coop-700">
            {available.reduce((s, b) => s + b.aaKg, 0).toFixed(1)}
          </p>
        </div>
        <div className="stat-card border-l-4 border-coffee-400">
          <p className="text-xs text-gray-500">Total AB kg Available</p>
          <p className="text-3xl font-bold text-coffee-700">
            {available.reduce((s, b) => s + b.abKg, 0).toFixed(1)}
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Certified Batches Available</h2>
        {available.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No certified batches available yet.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>AA kg</th>
                  <th>AB kg</th>
                  <th>C kg</th>
                  <th>Moisture</th>
                  <th>Outturn</th>
                  <th>Cert ID</th>
                </tr>
              </thead>
              <tbody>
                {available.map(b => (
                  <tr key={b.batchID}>
                    <td className="font-medium">{b.batchID}</td>
                    <td>{b.aaKg}</td>
                    <td>{b.abKg}</td>
                    <td>{b.cKg}</td>
                    <td>{b.moisture}%</td>
                    <td>{b.outturn}%</td>
                    <td className="text-xs text-gray-500">{b.certID}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
