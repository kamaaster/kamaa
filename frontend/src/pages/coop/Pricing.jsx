import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function Pricing() {
  const api = useApi();
  const [season, setSeason] = useState(null);
  const [priceForm, setPriceForm] = useState({ seasonID: '', aaPrice: '', abPrice: '', cPrice: '' });
  const [deductForm, setDeductForm] = useState({ seasonID: '', millingPct: '', levyPct: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) {
        setSeason(open);
        setPriceForm(f => ({ ...f, seasonID: open.seasonID }));
        setDeductForm(f => ({ ...f, seasonID: open.seasonID }));
      }
    }
    load();
  }, []);

  async function handlePrice(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/pricing/floor', priceForm);
      setMsg('Floor prices set successfully!');
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  async function handleDeduct(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/pricing/deductions', deductForm);
      setMsg('Deduction rates set successfully!');
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Pricing & Deductions</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      {season && (
        <div className="mb-4 p-3 bg-coop-50 border border-coop-200 rounded-lg text-sm text-coop-800">
          Active Season: <strong>{season.seasonID}</strong>
          {season.aaPriceFloor > 0 && <span className="ml-3">Floor prices already set — immutable on ledger</span>}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Set Floor Prices (KES/kg)</h2>
          <form onSubmit={handlePrice} className="space-y-3">
            <div><label className="label">AA Grade Price</label>
              <input className="input" type="number" step="0.01" placeholder="e.g. 60"
                value={priceForm.aaPrice} onChange={e => setPriceForm({...priceForm, aaPrice: e.target.value})} required /></div>
            <div><label className="label">AB Grade Price</label>
              <input className="input" type="number" step="0.01" placeholder="e.g. 55"
                value={priceForm.abPrice} onChange={e => setPriceForm({...priceForm, abPrice: e.target.value})} required /></div>
            <div><label className="label">C Grade Price</label>
              <input className="input" type="number" step="0.01" placeholder="e.g. 40"
                value={priceForm.cPrice} onChange={e => setPriceForm({...priceForm, cPrice: e.target.value})} required /></div>
            <button className="btn-primary w-full">Set Floor Prices</button>
          </form>
        </div>

        <div className="card">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Set Deduction Rates (%)</h2>
          <form onSubmit={handleDeduct} className="space-y-3">
            <div><label className="label">Milling Fee (%)</label>
              <input className="input" type="number" step="0.1" placeholder="e.g. 10"
                value={deductForm.millingPct} onChange={e => setDeductForm({...deductForm, millingPct: e.target.value})} required /></div>
            <div><label className="label">Levy (%)</label>
              <input className="input" type="number" step="0.1" placeholder="e.g. 2"
                value={deductForm.levyPct} onChange={e => setDeductForm({...deductForm, levyPct: e.target.value})} required /></div>
            <button className="btn-primary w-full">Set Deduction Rates</button>
          </form>
        </div>
      </div>
    </div>
  );
}
