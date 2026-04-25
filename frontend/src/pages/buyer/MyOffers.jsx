import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function MyOffers() {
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
          setBatches((b || []).filter(batch => batch.aaPricePerKg > 0));
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="page-header">My Offers</h1>
      {batches.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400">No offers submitted yet.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead><tr>
                <th>Batch</th><th>AA Price</th><th>AB Price</th><th>C Price</th>
                <th>Total Payment</th><th>Status</th>
              </tr></thead>
              <tbody>
                {batches.map(b => (
                  <tr key={b.batchID}>
                    <td className="font-medium">{b.batchID}</td>
                    <td>KES {b.aaPricePerKg}</td>
                    <td>KES {b.abPricePerKg}</td>
                    <td>KES {b.cPricePerKg}</td>
                    <td className="font-medium">{b.totalPayment > 0 ? `KES ${b.totalPayment.toFixed(2)}` : '—'}</td>
                    <td><span className={`badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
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
