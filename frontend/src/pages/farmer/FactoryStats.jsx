import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function FactoryStats() {
  const api = useApi();
  const [stats, setStats] = useState(null);
  const [season, setSeason] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          setSeason(open);
          const s = await api.get(`/api/stats/${open.seasonID}`);
          setStats(s);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500 p-4">Loading...</div>;

  return (
    <div className="pb-20 md:pb-0">
      <h1 className="page-header">Factory Stats</h1>
      <p className="text-sm text-gray-500 mb-4">Current season overview — Season {season?.seasonID}</p>

      {stats && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="stat-card">
              <p className="text-xs text-gray-500">Total Cherry</p>
              <p className="text-xl font-bold text-coop-700">{stats.totalCherryKg?.toLocaleString()} kg</p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-gray-500">Farmers</p>
              <p className="text-xl font-bold text-gray-800">{stats.totalFarmers}</p>
            </div>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Batch Progress</h2>
            <div className="space-y-2">
              {[
                { label: 'Open', value: stats.openBatches, max: stats.totalBatches, color: 'bg-green-400' },
                { label: 'Processing', value: stats.processingBatches, max: stats.totalBatches, color: 'bg-blue-400' },
                { label: 'Certified', value: stats.certifiedBatches, max: stats.totalBatches, color: 'bg-yellow-400' },
                { label: 'Purchased', value: stats.purchasedBatches, max: stats.totalBatches, color: 'bg-coffee-400' },
              ].map(item => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{item.label}</span><span>{item.value || 0}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className={`${item.color} h-2 rounded-full`}
                      style={{ width: item.max ? `${((item.value || 0) / item.max) * 100}%` : '0%' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
