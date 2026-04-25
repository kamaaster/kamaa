import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';

export default function MyEarnings() {
  const api = useApi();
  const { auth } = useAuth();
  const [statement, setStatement] = useState(null);
  const [season, setSeason] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          setSeason(open);
          const stmt = await api.get(`/api/settlement/${auth.farmerID}/${open.seasonID}`);
          setStatement(stmt);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500 p-4">Loading...</div>;

  return (
    <div className="pb-20 md:pb-0">
      <h1 className="page-header">My Earnings</h1>

      {!statement ? (
        <div className="card text-center py-12">
          <p className="text-gray-400">No earnings data yet. Deliver cherry to start earning.</p>
        </div>
      ) : (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Season {season?.seasonID}</h2>
            {statement.settled
              ? <span className="badge-purchased">FINAL</span>
              : <span className="badge-open">PREVIEW</span>}
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-coop-50 rounded-lg">
              <p className="text-xs text-gray-500">Gross Earnings</p>
              <p className="text-3xl font-bold text-coop-700">KES {statement.grossEarnings?.toFixed(2)}</p>
            </div>
            <div className="space-y-2 px-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Milling Fee</span>
                <span className="text-red-500">— KES {statement.millingFee?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Levy</span>
                <span className="text-red-500">— KES {statement.levyFee?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Loan Deductions</span>
                <span className="text-red-500">— KES {statement.totalLoans?.toFixed(2)}</span>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border-t-2 border-coop-500">
              <p className="text-xs text-gray-500">Net Payout</p>
              <p className="text-3xl font-bold text-gray-900">KES {statement.netPayout?.toFixed(2)}</p>
            </div>
          </div>

          {!statement.settled && (
            <p className="text-xs text-gray-400 text-center mt-3">* Preview only — finalised when season closes</p>
          )}
        </div>
      )}
    </div>
  );
}
