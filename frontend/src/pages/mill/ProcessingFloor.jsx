import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

const STAGES = ['PULPING', 'DRYING', 'HULLING', 'SORTING'];

export default function ProcessingFloor() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [selected, setSelected] = useState('');
  const [stages, setStages] = useState([]);
  const [form, setForm] = useState({ stage: 'PULPING', inputKg: '', outputKg: '', aaKg: '0', abKg: '0', cKg: '0', defectKg: '0' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) {
        const b = await api.get(`/api/batches/season/${open.seasonID}`);
        const eligible = (b || []).filter(batch => batch.status === 'CLOSED' || batch.status === 'PROCESSING');
        setBatches(eligible);
        if (eligible.length > 0) {
          setSelected(eligible[0].batchID);
          loadStages(eligible[0].batchID);
        }
      }
    }
    load();
  }, []);

  async function loadStages(batchID) {
    const data = await api.get(`/api/processing/${batchID}`);
    setStages(data || []);
  }

  async function handleSubmit(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/processing', { ...form, batchID: selected });
      setMsg(`${form.stage} stage recorded!`);
      loadStages(selected);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Processing Floor</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="card mb-6">
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className="label">Select Batch</label>
            <select className="input" value={selected} onChange={e => { setSelected(e.target.value); loadStages(e.target.value); }}>
              {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID} — {b.totalCherryKg}kg cherry</option>)}
            </select>
          </div>
        </div>

        <h2 className="text-sm font-semibold text-gray-700 mb-4">Record Processing Stage</h2>
        <form onSubmit={handleSubmit} className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="label">Stage</label>
            <select className="input" value={form.stage} onChange={e => setForm({...form, stage: e.target.value})}>
              {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Input (kg)</label>
            <input className="input" type="number" step="0.1" value={form.inputKg}
              onChange={e => setForm({...form, inputKg: e.target.value})} required />
          </div>
          <div>
            <label className="label">Output (kg)</label>
            <input className="input" type="number" step="0.1" value={form.outputKg}
              onChange={e => setForm({...form, outputKg: e.target.value})} required />
          </div>
          {form.stage === 'SORTING' && <>
            <div><label className="label">AA (kg)</label>
              <input className="input" type="number" step="0.1" value={form.aaKg}
                onChange={e => setForm({...form, aaKg: e.target.value})} /></div>
            <div><label className="label">AB (kg)</label>
              <input className="input" type="number" step="0.1" value={form.abKg}
                onChange={e => setForm({...form, abKg: e.target.value})} /></div>
            <div><label className="label">C (kg)</label>
              <input className="input" type="number" step="0.1" value={form.cKg}
                onChange={e => setForm({...form, cKg: e.target.value})} /></div>
            <div><label className="label">Defect (kg)</label>
              <input className="input" type="number" step="0.1" value={form.defectKg}
                onChange={e => setForm({...form, defectKg: e.target.value})} /></div>
          </>}
          <div className="flex items-end">
            <button className="btn-primary w-full">Record Stage</button>
          </div>
        </form>
      </div>

      {stages.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Processing Stages — {selected}</h2>
          <div className="flex gap-3">
            {STAGES.map(s => {
              const done = stages.find(ps => ps.stage === s);
              return (
                <div key={s} className={`flex-1 p-3 rounded-lg border-2 text-center ${done ? 'border-coop-500 bg-coop-50' : 'border-gray-200 bg-gray-50'}`}>
                  <p className="text-xs font-semibold">{s}</p>
                  {done ? (
                    <><p className="text-sm font-bold text-coop-700 mt-1">{done.outputKg}kg</p>
                    <p className="text-xs text-gray-500">✓ Done</p></>
                  ) : <p className="text-xs text-gray-400 mt-1">Pending</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
