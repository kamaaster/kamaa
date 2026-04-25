import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function Deliveries() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [season, setSeason] = useState(null);
  const [form, setForm] = useState({ batchID: '', farmerID: '', kg: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) {
        setSeason(open);
        const b = await api.get(`/api/batches/season/${open.seasonID}`);
        const openBatches = (b || []).filter(batch => batch.status === 'OPEN');
        setBatches(openBatches);
        if (openBatches.length > 0) {
          setForm(f => ({ ...f, batchID: openBatches[0].batchID }));
          const d = await api.get(`/api/deliveries/batch/${openBatches[0].batchID}`);
          setDeliveries(d || []);
        }
      }
    }
    load();
  }, []);

  async function handleBatchChange(batchID) {
    setForm(f => ({ ...f, batchID }));
    const d = await api.get(`/api/deliveries/batch/${batchID}`);
    setDeliveries(d || []);
  }

  async function handleRecord(e) {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await api.post('/api/deliveries', form);
      setMsg('Delivery recorded!');
      setForm(f => ({ ...f, farmerID: '', kg: '' }));
      const d = await api.get(`/api/deliveries/batch/${form.batchID}`);
      setDeliveries(d || []);
    } catch (err) { setMsg(`Error: ${err.message}`); }
    finally { setLoading(false); }
  }

  const totalKg = deliveries.reduce((s, d) => s + d.kg, 0);

  return (
    <div>
      <h1 className="page-header">Record Deliveries</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Record Cherry Delivery</h2>
        <form onSubmit={handleRecord} className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="label">Batch</label>
            <select className="input" value={form.batchID} onChange={e => handleBatchChange(e.target.value)}>
              {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Farmer ID</label>
            <input className="input" placeholder="e.g. F-001" value={form.farmerID}
              onChange={e => setForm({...form, farmerID: e.target.value})} required />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input className="input" type="number" step="0.1" placeholder="e.g. 25.5" value={form.kg}
              onChange={e => setForm({...form, kg: e.target.value})} required />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full" disabled={loading}>{loading ? 'Recording...' : 'Record Delivery'}</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-semibold text-gray-700">Deliveries — {form.batchID}</h2>
          <span className="text-sm font-bold text-coop-700">Total: {totalKg.toFixed(1)} kg</span>
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>Delivery ID</th><th>Farmer</th><th>Weight (kg)</th><th>Time</th></tr></thead>
            <tbody>
              {deliveries.map(d => (
                <tr key={d.deliveryID}>
                  <td className="font-mono text-xs">{d.deliveryID}</td>
                  <td>{d.farmerName} <span className="text-gray-400 text-xs">({d.farmerID})</span></td>
                  <td className="font-medium">{d.kg} kg</td>
                  <td className="text-xs text-gray-500">{new Date(d.timestamp * 1000).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
