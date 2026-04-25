import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useSearchParams } from 'react-router-dom';

const PIPELINE = ['OPEN', 'CLOSED', 'PROCESSING', 'GRADED', 'CERTIFIED', 'PURCHASED'];

export default function TrackBatch() {
  const api = useApi();
  const [searchParams] = useSearchParams();
  const [batchID, setBatchID] = useState(searchParams.get('batch') || '');
  const [batch, setBatch] = useState(null);
  const [stages, setStages] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (searchParams.get('batch')) {
      fetchBatch(searchParams.get('batch'));
    }
  }, []);

  async function fetchBatch(id) {
    setMsg(''); setBatch(null); setStages([]);
    try {
      const [b, s] = await Promise.all([
        api.get(`/api/batches/${id}`),
        api.get(`/api/processing/${id}`),
      ]);
      setBatch(b);
      setStages(s || []);
    } catch (err) { setMsg('Batch not found.'); }
  }

  async function handleSearch(e) {
    e.preventDefault();
    fetchBatch(batchID);
  }

  const currentStep = batch ? PIPELINE.indexOf(batch.status) : -1;

  return (
    <div className="pb-20 md:pb-0">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Track Batch Journey</h1>
        <p className="text-sm text-gray-500 mt-1">Follow your cherry from collection to payment.</p>
      </div>

      <div className="card mb-5">
        <form onSubmit={handleSearch} className="flex gap-3">
          <input className="input flex-1" placeholder="Enter Batch ID e.g. 2026-001"
            value={batchID} onChange={e => setBatchID(e.target.value)} required />
          <button className="btn-primary">Track</button>
        </form>
        {msg && <p className="text-red-500 text-sm mt-2">{msg}</p>}
      </div>

      {batch && (
        <div className="space-y-4">
          {/* Status Header */}
          <div className="card">
            <div className="flex justify-between items-start mb-5">
              <div>
                <p className="text-lg font-bold text-gray-800">{batch.batchID}</p>
                <p className="text-sm text-gray-400">Season {batch.seasonID} · {batch.totalCherryKg} kg cherry collected</p>
              </div>
              <span className={`badge-${batch.status.toLowerCase()}`}>{batch.status}</span>
            </div>

            {/* Progress Pipeline */}
            <div className="overflow-x-auto">
              <div className="flex items-start min-w-max">
                {PIPELINE.map((step, i) => (
                  <div key={step} className="flex items-center">
                    <div className="flex flex-col items-center w-20">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2
                        ${i < currentStep  ? 'bg-coop-600 border-coop-600 text-white'
                        : i === currentStep ? 'bg-white border-coop-600 text-coop-600'
                        : 'bg-white border-gray-200 text-gray-300'}`}>
                        {i < currentStep ? '✓' : i + 1}
                      </div>
                      <p className={`text-xs mt-2 text-center leading-tight
                        ${i <= currentStep ? 'text-coop-700 font-semibold' : 'text-gray-300'}`}>
                        {step}
                      </p>
                    </div>
                    {i < PIPELINE.length - 1 && (
                      <div className={`w-8 h-0.5 mb-5 ${i < currentStep ? 'bg-coop-500' : 'bg-gray-200'}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Processing Stages */}
          {stages.length > 0 && (
            <div className="card">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Processing Stages</h2>
              <div className="space-y-2">
                {['PULPING', 'DRYING', 'HULLING', 'SORTING'].map(stageName => {
                  const done = stages.find(s => s.stage === stageName);
                  return (
                    <div key={stageName} className={`flex items-center justify-between p-3 rounded-lg border
                      ${done ? 'bg-coop-50 border-coop-200' : 'bg-gray-50 border-gray-100'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                          ${done ? 'bg-coop-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                          {done ? '✓' : '○'}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${done ? 'text-gray-800' : 'text-gray-400'}`}>{stageName}</p>
                          {done && <p className="text-xs text-gray-400">{new Date(done.recordedAt * 1000).toLocaleDateString('en-KE')}</p>}
                        </div>
                      </div>
                      {done ? (
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-700">{done.inputKg} → {done.outputKg} kg</p>
                          {stageName === 'SORTING' && done.aaKg > 0 && (
                            <p className="text-xs text-gray-400">AA:{done.aaKg} AB:{done.abKg} C:{done.cKg}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-300">Pending</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Grade & Certification */}
          {batch.aaKg > 0 && (
            <div className="card">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Grade & Certification</h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                  <p className="text-xs text-green-600 font-semibold">AA</p>
                  <p className="text-xl font-bold text-green-800">{batch.aaKg} kg</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                  <p className="text-xs text-blue-600 font-semibold">AB</p>
                  <p className="text-xl font-bold text-blue-800">{batch.abKg} kg</p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                  <p className="text-xs text-orange-600 font-semibold">C</p>
                  <p className="text-xl font-bold text-orange-800">{batch.cKg} kg</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm text-center text-gray-500">
                <div>Moisture: <strong>{batch.moisture}%</strong></div>
                <div>Defect: <strong>{batch.defectPct}%</strong></div>
                <div>Outturn: <strong>{batch.outturn}%</strong></div>
              </div>
              {batch.certID && (
                <div className="mt-3 p-2 bg-yellow-50 rounded-lg text-center">
                  <p className="text-xs text-yellow-700">Certificate: <strong>{batch.certID}</strong></p>
                </div>
              )}
            </div>
          )}

          {/* Payment */}
          {batch.totalPayment > 0 && (
            <div className="card border-coop-200 bg-coop-50">
              <h2 className="text-sm font-semibold text-coop-700 mb-2">Payment Confirmed</h2>
              <p className="text-3xl font-bold text-coop-700">KES {batch.totalPayment.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-1">Buyer: {batch.buyerMSP}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
