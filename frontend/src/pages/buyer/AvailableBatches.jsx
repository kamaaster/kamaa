import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function AvailableBatches() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [season, setSeason] = useState(null);
  const [offerForm, setOfferForm] = useState({ batchID: '', aaPrice: '', abPrice: '', cPrice: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) {
        setSeason(open);
        const b = await api.get(`/api/purchases/available/${open.seasonID}`);
        setBatches(b || []);
      }
    }
    load();
  }, []);

  async function handleOffer(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/purchases/offer', offerForm);
      setMsg('Purchase offer submitted!');
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  async function handlePayment(batchID) {
    try {
      await api.post(`/api/purchases/payment/${batchID}`);
      setMsg(`Payment triggered for ${batchID}`);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  async function handleConfirm(batchID) {
    try {
      await api.post(`/api/purchases/confirm/${batchID}`);
      setMsg(`Delivery confirmed for ${batchID}`);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Available Batches</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      {season && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          Floor prices — AA: KES {season.aaPriceFloor} | AB: KES {season.abPriceFloor} | C: KES {season.cPriceFloor}
        </div>
      )}

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Submit Purchase Offer</h2>
        <form onSubmit={handleOffer} className="grid md:grid-cols-5 gap-4">
          <div>
            <label className="label">Batch ID</label>
            <select className="input" value={offerForm.batchID} onChange={e => setOfferForm({...offerForm, batchID: e.target.value})}>
              <option value="">Select batch</option>
              {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID}</option>)}
            </select>
          </div>
          <div><label className="label">AA Price (KES/kg)</label>
            <input className="input" type="number" step="0.01" value={offerForm.aaPrice}
              onChange={e => setOfferForm({...offerForm, aaPrice: e.target.value})} required /></div>
          <div><label className="label">AB Price (KES/kg)</label>
            <input className="input" type="number" step="0.01" value={offerForm.abPrice}
              onChange={e => setOfferForm({...offerForm, abPrice: e.target.value})} required /></div>
          <div><label className="label">C Price (KES/kg)</label>
            <input className="input" type="number" step="0.01" value={offerForm.cPrice}
              onChange={e => setOfferForm({...offerForm, cPrice: e.target.value})} required /></div>
          <div className="flex items-end">
            <button className="btn-primary w-full">Submit Offer</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Certified Batches</h2>
        <div className="table-container">
          <table>
            <thead><tr>
              <th>Batch</th><th>AA kg</th><th>AB kg</th><th>C kg</th>
              <th>Moisture</th><th>Outturn</th><th>Cert ID</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {batches.map(b => (
                <tr key={b.batchID}>
                  <td className="font-medium">{b.batchID}</td>
                  <td>{b.aaKg}</td><td>{b.abKg}</td><td>{b.cKg}</td>
                  <td>{b.moisture}%</td><td>{b.outturn}%</td>
                  <td className="text-xs text-gray-500">{b.certID}</td>
                  <td className="space-x-1">
                    <button onClick={() => handlePayment(b.batchID)} className="btn-secondary text-xs py-1 px-2">Pay</button>
                    <button onClick={() => handleConfirm(b.batchID)} className="btn-primary text-xs py-1 px-2">Confirm</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
