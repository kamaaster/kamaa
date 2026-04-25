import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function MyBatches() {
  const api = useApi();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [batchData, setBatchData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const seasons = await api.get('/api/seasons');
        const open = seasons?.find(s => s.status === 'OPEN');
        if (!open) return;

        const batchIDs = await api.get(`/api/batches/farmer/${auth.farmerID}`);
        if (!batchIDs || batchIDs.length === 0) return;

        // Load batch details + my deliveries per batch in parallel
        const results = await Promise.all(
          batchIDs.map(async (id) => {
            const [batch, deliveries] = await Promise.all([
              api.get(`/api/batches/${id}`),
              api.get(`/api/deliveries/batch/${id}`),
            ]);
            // My deliveries only
            const mine = (deliveries || []).filter(d => d.farmerID === auth.farmerID);
            const myKg = mine.reduce((s, d) => s + d.kg, 0);
            const shareRatio = batch.totalCherryKg > 0 ? myKg / batch.totalCherryKg : 0;
            const sharePercent = (shareRatio * 100).toFixed(1);

            // My earnings per grade
            const myAA = shareRatio * batch.aaKg * batch.aaPricePerKg;
            const myAB = shareRatio * batch.abKg * batch.abPricePerKg;
            const myC  = shareRatio * batch.cKg  * batch.cPricePerKg;
            const myGross = myAA + myAB + myC;

            return { batch, myKg, myVisits: mine.length, sharePercent, myAA, myAB, myC, myGross };
          })
        );
        setBatchData(results.filter(Boolean));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="text-gray-500 p-4">Loading...</div>;

  function statusColor(status) {
    if (status === 'PURCHASED') return 'bg-coffee-100 text-coffee-800';
    if (status === 'CERTIFIED') return 'bg-yellow-100 text-yellow-800';
    if (status === 'GRADED')    return 'bg-purple-100 text-purple-800';
    if (status === 'PROCESSING') return 'bg-blue-100 text-blue-800';
    if (status === 'CLOSED')    return 'bg-gray-100 text-gray-700';
    return 'bg-green-100 text-green-800';
  }

  function statusLabel(status) {
    if (status === 'PURCHASED') return 'Purchased';
    if (status === 'CERTIFIED') return 'Certified';
    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  return (
    <div className="pb-20 md:pb-0">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">My Batches</h1>
        <p className="text-sm text-gray-500 mt-1">Every batch you contributed cherry to this season, with grade split and earnings.</p>
      </div>

      {batchData.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl">📦</span>
          <p className="text-gray-400 mt-3">No batches yet this season.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {batchData.map(({ batch, myKg, myVisits, sharePercent, myAA, myAB, myC, myGross }) => (
            <div key={batch.batchID} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Batch Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-800">{batch.batchID}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(batch.status)}`}>
                    {statusLabel(batch.status)}
                  </span>
                  <span className="text-xs text-gray-400">📍 Kirinyaga Coop</span>
                  {batch.closedAt && (
                    <span className="text-xs text-gray-400">
                      Closed {new Date(batch.closedAt * 1000).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => navigate(`/farmer/track?batch=${batch.batchID}`)}
                  className="text-xs text-coop-600 hover:text-coop-800 font-medium border border-coop-200 hover:border-coop-400 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Track journey →
                </button>
              </div>

              <div className="p-5">
                <div className="grid md:grid-cols-2 gap-5">
                  {/* Left — Contribution */}
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Your Contribution</p>
                    <p className="text-3xl font-bold text-gray-900">{myKg.toFixed(0)} kg</p>
                    <p className="text-xs text-gray-400 mt-1">{myVisits} visit{myVisits !== 1 ? 's' : ''}</p>

                    <div className="mt-4 space-y-1">
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Total Batch Cherry</span>
                        <span className="font-medium text-gray-700">{batch.totalCherryKg.toFixed(0)} kg</span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Pool Share</span>
                        <span className="font-medium text-gray-700">{sharePercent}%</span>
                      </div>
                      {/* Progress bar */}
                      <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                        <div className="bg-coop-500 h-2 rounded-full" style={{ width: `${sharePercent}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Right — Grade Split */}
                  {batch.aaKg > 0 ? (
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Grade Split</p>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                          <p className="text-xs text-green-600 font-semibold uppercase">Grade AA</p>
                          <p className="text-xl font-bold text-green-800 mt-1">
                            {(parseFloat(sharePercent) / 100 * batch.aaKg).toFixed(0)} kg
                          </p>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                          <p className="text-xs text-blue-600 font-semibold uppercase">Grade AB</p>
                          <p className="text-xl font-bold text-blue-800 mt-1">
                            {(parseFloat(sharePercent) / 100 * batch.abKg).toFixed(0)} kg
                          </p>
                        </div>
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                          <p className="text-xs text-orange-600 font-semibold uppercase">Grade C</p>
                          <p className="text-xl font-bold text-orange-800 mt-1">
                            {(parseFloat(sharePercent) / 100 * batch.cKg).toFixed(0)} kg
                          </p>
                        </div>
                      </div>

                      {/* Earnings breakdown */}
                      {batch.aaPricePerKg > 0 && (
                        <div className="border border-gray-100 rounded-lg overflow-hidden">
                          <table className="w-full text-xs">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left text-gray-500">Grade</th>
                                <th className="px-3 py-2 text-right text-gray-500">Price/kg</th>
                                <th className="px-3 py-2 text-right text-gray-500">Batch Total</th>
                                <th className="px-3 py-2 text-right text-gray-500">Your Share</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                              <tr>
                                <td className="px-3 py-2 font-medium">AA</td>
                                <td className="px-3 py-2 text-right">KES {batch.aaPricePerKg}</td>
                                <td className="px-3 py-2 text-right">KES {(batch.aaKg * batch.aaPricePerKg).toFixed(0)}</td>
                                <td className="px-3 py-2 text-right font-semibold text-coop-700">KES {myAA.toFixed(0)}</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 font-medium">AB</td>
                                <td className="px-3 py-2 text-right">KES {batch.abPricePerKg}</td>
                                <td className="px-3 py-2 text-right">KES {(batch.abKg * batch.abPricePerKg).toFixed(0)}</td>
                                <td className="px-3 py-2 text-right font-semibold text-coop-700">KES {myAB.toFixed(0)}</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 font-medium">C</td>
                                <td className="px-3 py-2 text-right">KES {batch.cPricePerKg}</td>
                                <td className="px-3 py-2 text-right">KES {(batch.cKg * batch.cPricePerKg).toFixed(0)}</td>
                                <td className="px-3 py-2 text-right font-semibold text-coop-700">KES {myC.toFixed(0)}</td>
                              </tr>
                            </tbody>
                          </table>
                          <div className="flex justify-between items-center px-3 py-2 bg-coop-50 border-t border-coop-100">
                            <span className="text-xs text-gray-500">Combined gross from this batch</span>
                            <span className="text-sm font-bold text-coop-700">KES {myGross.toFixed(0)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center bg-gray-50 rounded-xl">
                      <div className="text-center py-6">
                        <span className="text-2xl">⏳</span>
                        <p className="text-sm text-gray-400 mt-2">Awaiting grading</p>
                        <p className="text-xs text-gray-300">Grade split will appear after processing</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
