import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function Grading() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [form, setForm] = useState({ batchID: '', aaKg: '', abKg: '', cKg: '', defectKg: '', moisture: '', defectPct: '', certID: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) {
        const b = await api.get(`/api/batches/season/${open.seasonID}`);
        const eligible = (b || []).filter(batch => batch.status === 'PROCESSING' || batch.status === 'GRADED');
        setBatches(eligible);
        if (eligible.length > 0) setForm(f => ({ ...f, batchID: eligible[0].batchID }));
      }
    }
    load();
  }, []);

  async function handleGrade(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/grading/assign', form);
      setMsg('Grade assigned successfully!');
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  async function handleCertify() {
    setMsg('');
    try {
      await api.post('/api/grading/certify', { batchID: form.batchID, certID: form.certID });
      setMsg('Batch certified!');
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Grading & Certification</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Assign Grade</h2>
        <form onSubmit={handleGrade} className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label">Batch</label>
            <select className="input" value={form.batchID} onChange={e => setForm({...form, batchID: e.target.value})}>
              {batches.map(b => <option key={b.batchID} value={b.batchID}>{b.batchID}</option>)}
            </select>
          </div>
          <div><label className="label">AA (kg)</label>
            <input className="input" type="number" step="0.1" value={form.aaKg}
              onChange={e => setForm({...form, aaKg: e.target.value})} required /></div>
          <div><label className="label">AB (kg)</label>
            <input className="input" type="number" step="0.1" value={form.abKg}
              onChange={e => setForm({...form, abKg: e.target.value})} required /></div>
          <div><label className="label">C (kg)</label>
            <input className="input" type="number" step="0.1" value={form.cKg}
              onChange={e => setForm({...form, cKg: e.target.value})} required /></div>
          <div><label className="label">Defect (kg)</label>
            <input className="input" type="number" step="0.1" value={form.defectKg}
              onChange={e => setForm({...form, defectKg: e.target.value})} required /></div>
          <div><label className="label">Moisture (%)</label>
            <input className="input" type="number" step="0.1" placeholder="max 11.2 for AA" value={form.moisture}
              onChange={e => setForm({...form, moisture: e.target.value})} required /></div>
          <div><label className="label">Defect (%)</label>
            <input className="input" type="number" step="0.1" value={form.defectPct}
              onChange={e => setForm({...form, defectPct: e.target.value})} required /></div>
          <div><label className="label">Certificate ID</label>
            <input className="input" placeholder="e.g. CERT-KIR-2026-002" value={form.certID}
              onChange={e => setForm({...form, certID: e.target.value})} required /></div>
          <div className="flex items-end gap-2">
            <button className="btn-primary flex-1">Assign Grade</button>
            <button type="button" onClick={handleCertify} className="btn-secondary flex-1">Certify</button>
          </div>
        </form>
      </div>
    </div>
  );
}
