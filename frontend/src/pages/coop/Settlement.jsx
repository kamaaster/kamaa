import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function Settlement() {
  const api = useApi();
  const [farmerID, setFarmerID] = useState('');
  const [season, setSeason] = useState(null);
  const [statement, setStatement] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) setSeason(open);
    }
    load();
  }, []);

  async function handleLookup(e) {
    e.preventDefault(); setMsg(''); setStatement(null);
    try {
      const data = await api.get(`/api/settlement/${farmerID}/${season.seasonID}`);
      setStatement(data);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Settlement</h1>
      {msg && <div className="mb-4 p-3 rounded-lg text-sm bg-red-50 text-red-700">{msg}</div>}

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Lookup Farmer Earnings</h2>
        <form onSubmit={handleLookup} className="flex gap-4">
          <input className="input w-48" placeholder="Farmer ID e.g. F-001"
            value={farmerID} onChange={e => setFarmerID(e.target.value)} required />
          <button className="btn-primary">Lookup</button>
        </form>
      </div>

      {statement && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Earnings Statement — {farmerID} / Season {season?.seasonID}</h2>
            {statement.settled
              ? <span className="badge-purchased">SETTLED</span>
              : <span className="badge-open">PREVIEW</span>}
          </div>
          <div className="space-y-3 max-w-sm">
            {[
              { label: 'Gross Earnings', value: statement.grossEarnings, color: 'text-gray-800' },
              { label: `Milling Fee (${season?.millingPct || '?'}%)`, value: -statement.millingFee, color: 'text-red-600' },
              { label: `Levy (${season?.levyPct || '?'}%)`, value: -statement.levyFee, color: 'text-red-600' },
              { label: 'Loans Deducted', value: -statement.totalLoans, color: 'text-red-600' },
            ].map(item => (
              <div key={item.label} className="flex justify-between text-sm border-b pb-2">
                <span className="text-gray-500">{item.label}</span>
                <span className={`font-medium ${item.color}`}>KES {Math.abs(item.value).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between text-base font-bold pt-1">
              <span>Net Payout</span>
              <span className="text-coop-700">KES {statement.netPayout?.toFixed(2)}</span>
            </div>
          </div>
          {!statement.settled && (
            <p className="text-xs text-gray-400 mt-4">* This is a live preview. Final settlement happens when the season is closed.</p>
          )}
        </div>
      )}
    </div>
  );
}
