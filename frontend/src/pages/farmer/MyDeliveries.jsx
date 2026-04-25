import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';

export default function MyDeliveries() {
  const api = useApi();
  const { auth } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (open) {
          const d = await api.get(`/api/deliveries/farmer/${auth.farmerID}/${open.seasonID}`);
          setDeliveries(d || []);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500 p-4">Loading...</div>;

  const totalKg = deliveries.reduce((s, d) => s + d.kg, 0);

  // Get current month total
  const now = new Date();
  const currentMonthKg = deliveries
    .filter(d => {
      const date = new Date(d.timestamp * 1000);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    })
    .reduce((s, d) => s + d.kg, 0);

  // Group deliveries by month, sorted chronologically
  const grouped = deliveries.reduce((acc, d) => {
    const date = new Date(d.timestamp * 1000);
    const key  = date.toLocaleDateString('en-KE', { month: 'long', year: 'numeric' });
    if (!acc[key]) acc[key] = [];
    acc[key].push(d);
    return acc;
  }, {});

  return (
    <div className="pb-20 md:pb-0">
      {/* Page Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">My Deliveries</h1>
        <p className="text-sm text-gray-500 mt-1">Every cherry delivery, recorded on the cooperative ledger.</p>
      </div>

      {/* Season Total + Current Month */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-coop-700 text-white rounded-xl p-5">
          <p className="text-coop-300 text-xs uppercase tracking-wide">Season Total</p>
          <p className="text-4xl font-bold mt-1">{totalKg.toFixed(0)} kg</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-gray-400 text-xs uppercase tracking-wide">Current Month</p>
          <p className="text-4xl font-bold text-gray-800 mt-1">{currentMonthKg.toFixed(0)} kg</p>
        </div>
      </div>

      {deliveries.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl">🚜</span>
          <p className="text-gray-400 mt-3">No deliveries recorded yet this season.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([month, monthDeliveries]) => {
            const monthTotal = monthDeliveries.reduce((s, d) => s + d.kg, 0);
            let runningTally = 0;

            return (
              <div key={month} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Month Header */}
                <div className="flex justify-between items-center px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <div>
                    <p className="font-semibold text-gray-800">{month}</p>
                    <p className="text-xs text-gray-400">
                      {monthDeliveries.length} {monthDeliveries.length === 1 ? 'delivery' : 'deliveries'} ·{' '}
                      {[...new Set(monthDeliveries.map(d => d.batchID))].length} batch
                    </p>
                  </div>
                  <p className="text-lg font-bold text-gray-800">{monthTotal.toFixed(0)} kg</p>
                </div>

                {/* Deliveries */}
                <div className="divide-y divide-gray-50">
                  {monthDeliveries.map(d => {
                    runningTally += d.kg;
                    return (
                      <div key={d.deliveryID} className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors">
                        {/* Date */}
                        <div className="w-28 flex-shrink-0">
                          <p className="text-sm font-medium text-gray-700">
                            {new Date(d.timestamp * 1000).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </p>
                        </div>

                        {/* Batch Info */}
                        <div className="flex-1 mx-4">
                          <p className="text-sm font-medium text-gray-700">{d.batchID}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className="text-xs text-gray-400">📍 Kirinyaga Coop</span>
                          </div>
                        </div>

                        {/* Weight */}
                        <div className="text-right mr-6">
                          <p className="text-sm font-bold text-gray-800">{d.kg} kg</p>
                        </div>

                        {/* Arrow */}
                        <div className="text-gray-300 mr-4">→</div>

                        {/* Running Tally */}
                        <div className="text-right w-20 flex-shrink-0">
                          <p className="text-xs text-gray-400 uppercase tracking-wide">Tally</p>
                          <p className="text-sm font-bold text-coop-700">{runningTally.toFixed(0)} kg</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
