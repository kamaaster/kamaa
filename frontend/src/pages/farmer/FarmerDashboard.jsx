import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';

export default function FarmerDashboard() {
  const api = useApi();
  const { auth } = useAuth();
  const [farmer, setFarmer]       = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [statement, setStatement] = useState(null);
  const [loans, setLoans]         = useState([]);
  const [batches, setBatches]     = useState([]);
  const [season, setSeason]       = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [f, seasons] = await Promise.all([
          api.get(`/api/farmers/${auth.farmerID}`),
          api.get('/api/seasons'),
        ]);
        setFarmer(f);
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          setSeason(open);
          const [d, stmt, l, batchIDs] = await Promise.all([
            api.get(`/api/deliveries/farmer/${auth.farmerID}/${open.seasonID}`),
            api.get(`/api/settlement/${auth.farmerID}/${open.seasonID}`),
            api.get(`/api/loans/${auth.farmerID}/${open.seasonID}`),
            api.get(`/api/batches/farmer/${auth.farmerID}`),
          ]);
          setDeliveries(d || []);
          setStatement(stmt);
          setLoans(l || []);
          setBatches(batchIDs || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500 p-4">Loading...</div>;

  const totalKg       = deliveries.reduce((s, d) => s + d.kg, 0);
  const totalLoans    = loans.filter(l => l.status === 'APPROVED').reduce((s, l) => s + l.amount, 0);
  const confirmedGross = statement?.grossEarnings || 0;
  const latestDelivery = deliveries[deliveries.length - 1] || null;

  // Group deliveries by month for season tally
  const monthlyTotals = deliveries.reduce((acc, d) => {
    const date = new Date(d.timestamp * 1000);
    const key  = date.toLocaleDateString('en-KE', { month: 'long', year: 'numeric' });
    acc[key] = (acc[key] || 0) + d.kg;
    return acc;
  }, {});

  return (
    <div className="pb-20 md:pb-0">
      {/* Header Card */}
      <div className="bg-coop-700 rounded-xl text-white p-5 mb-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-coop-200 text-xs uppercase tracking-wide">Kirinyaga Coffee Cooperative · Season {season?.seasonID}</p>
            <h1 className="text-2xl font-bold mt-1">{farmer?.name}</h1>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-coop-200">
              <span>📋 Farmer ID: <strong className="text-white">{farmer?.farmerID}</strong></span>
              <span>📍 {farmer?.location}</span>
              <span>👥 Kirinyaga Coop</span>
            </div>
          </div>
          <div className="hidden md:flex w-12 h-12 bg-coop-600 rounded-full items-center justify-center text-xl font-bold">
            {farmer?.name?.charAt(0)}
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="stat-card border-l-4 border-coop-500">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Season Delivered</p>
          <p className="text-2xl font-bold text-coop-700">{totalKg.toFixed(0)} kg</p>
          <p className="text-xs text-gray-400">{deliveries.length} deliveries</p>
        </div>
        <div className="stat-card border-l-4 border-blue-400">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Active Batches</p>
          <p className="text-2xl font-bold text-blue-700">{batches.length}</p>
          <p className="text-xs text-gray-400">this season</p>
        </div>
        <div className="stat-card border-l-4 border-yellow-400">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Confirmed Gross</p>
          <p className="text-2xl font-bold text-yellow-700">KES {confirmedGross.toFixed(0)}</p>
          <p className="text-xs text-gray-400">from sold batches</p>
        </div>
        <div className="stat-card border-l-4 border-red-400">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Loans This Season</p>
          <p className="text-2xl font-bold text-red-700">KES {totalLoans.toFixed(0)}</p>
          <p className="text-xs text-gray-400">{loans.filter(l => l.status === 'APPROVED').length} disbursements</p>
        </div>
      </div>

      {/* Bottom Two Panels */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Latest Delivery */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Latest Delivery</h2>
            {latestDelivery && <span className="badge-open">Recent</span>}
          </div>
          {latestDelivery ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-xs text-gray-400 uppercase">Date</p>
                  <p className="font-medium text-sm">{new Date(latestDelivery.timestamp * 1000).toLocaleDateString('en-KE', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Batch</p>
                  <p className="font-medium text-sm">{latestDelivery.batchID}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Delivered</p>
                  <p className="text-2xl font-bold text-coop-700">{latestDelivery.kg} kg</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">No deliveries yet this season.</p>
          )}
        </div>

        {/* Season Tally */}
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Season Tally</h2>
          {Object.keys(monthlyTotals).length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No data yet.</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(monthlyTotals).map(([month, kg]) => (
                <div key={month} className="flex justify-between items-center py-1 border-b border-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{month}</p>
                    <p className="text-xs text-gray-400">{deliveries.filter(d => {
                      const date = new Date(d.timestamp * 1000);
                      return date.toLocaleDateString('en-KE', { month: 'long', year: 'numeric' }) === month;
                    }).length} batch{deliveries.length !== 1 ? 'es' : ''}</p>
                  </div>
                  <p className="font-bold text-gray-700">{kg.toFixed(0)} kg</p>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2">
                <p className="text-sm font-bold text-gray-700">Season total</p>
                <p className="font-bold text-coop-700 text-lg">{totalKg.toFixed(0)} kg</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-gray-400 mt-6">
        Powered by the Kirinyaga Coffee Cooperative Ledger · Records on-chain
      </p>
    </div>
  );
}
