import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function CoopDashboard() {
  const api = useApi();
  const [stats, setStats]   = useState(null);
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
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500">Loading dashboard...</div>;
  if (!season) return (
    <div className="card text-center py-12">
      <p className="text-gray-500 text-lg">No active season.</p>
      <p className="text-gray-400 text-sm mt-1">Go to Seasons to start a new season.</p>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-header mb-0">Cooperative Dashboard</h1>
        <span className="badge-open">Season {season.seasonID} — OPEN</span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="stat-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Cherry</p>
          <p className="text-2xl font-bold text-coop-700">{season.totalCherryKg.toLocaleString()} kg</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Farmers</p>
          <p className="text-2xl font-bold text-gray-800">{stats?.totalFarmers || 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Batches</p>
          <p className="text-2xl font-bold text-gray-800">{stats?.totalBatches || 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Purchased</p>
          <p className="text-2xl font-bold text-coffee-700">{stats?.purchasedBatches || 0}</p>
        </div>
      </div>

      {/* Batch Status */}
      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Batch Pipeline</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { label: 'Open',       value: stats?.openBatches,       cls: 'badge-open' },
            { label: 'Closed',     value: stats?.closedBatches,     cls: 'badge-closed' },
            { label: 'Processing', value: stats?.processingBatches, cls: 'badge-processing' },
            { label: 'Graded',     value: stats?.gradedBatches,     cls: 'badge-graded' },
            { label: 'Certified',  value: stats?.certifiedBatches,  cls: 'badge-certified' },
            { label: 'Purchased',  value: stats?.purchasedBatches,  cls: 'badge-purchased' },
          ].map(item => (
            <div key={item.label} className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-800">{item.value || 0}</p>
              <span className={item.cls}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing Info */}
      {season.aaPriceFloor > 0 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Floor Prices — Season {season.seasonID}</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <p className="text-xs text-gray-500">AA Grade</p>
              <p className="text-xl font-bold text-yellow-700">KES {season.aaPriceFloor}</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <p className="text-xs text-gray-500">AB Grade</p>
              <p className="text-xl font-bold text-orange-700">KES {season.abPriceFloor}</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">C Grade</p>
              <p className="text-xl font-bold text-gray-700">KES {season.cPriceFloor}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
