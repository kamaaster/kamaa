import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function Loans() {
  const api = useApi();
  const [season, setSeason] = useState(null);
  const [form, setForm] = useState({ farmerID: '', amount: '' });
  const [loans, setLoans] = useState([]);
  const [creditLimit, setCreditLimit] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) setSeason(open);
    }
    load();
  }, []);

  async function checkCredit() {
    if (!form.farmerID) return;
    try {
      const data = await api.get(`/api/loans/limit/${form.farmerID}`);
      setCreditLimit(data.creditLimit);
    } catch (err) { setCreditLimit(null); }
  }

  async function loadLoans() {
    if (!form.farmerID || !season) return;
    const data = await api.get(`/api/loans/${form.farmerID}/${season.seasonID}`);
    setLoans(data || []);
  }

  async function handleRecord(e) {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/loans', { ...form, seasonID: season.seasonID });
      setMsg('Loan recorded successfully!');
      setForm(f => ({ ...f, amount: '' }));
      loadLoans();
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Loans</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Record Loan</h2>
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="label">Farmer ID</label>
            <input className="input" placeholder="e.g. F-001" value={form.farmerID}
              onChange={e => setForm({...form, farmerID: e.target.value})}
              onBlur={() => { checkCredit(); loadLoans(); }} />
          </div>
          {creditLimit !== null && (
            <div className="flex items-end">
              <div className="p-3 bg-blue-50 rounded-lg text-sm w-full">
                <p className="text-gray-500 text-xs">Credit Limit</p>
                <p className="font-bold text-blue-700">KES {creditLimit.toFixed(0)}</p>
              </div>
            </div>
          )}
        </div>
        <form onSubmit={handleRecord} className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label">Loan Amount (KES)</label>
            <input className="input" type="number" placeholder="e.g. 2000" value={form.amount}
              onChange={e => setForm({...form, amount: e.target.value})} required />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full">Record Loan</button>
          </div>
        </form>
      </div>

      {loans.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Loans for {form.farmerID}</h2>
          <div className="table-container">
            <table>
              <thead><tr><th>Loan ID</th><th>Amount</th><th>Status</th><th>Issued At</th></tr></thead>
              <tbody>
                {loans.map(l => (
                  <tr key={l.loanID}>
                    <td className="font-mono text-xs">{l.loanID}</td>
                    <td>KES {l.amount}</td>
                    <td><span className={l.status === 'APPROVED' ? 'badge-open' : 'badge-closed'}>{l.status}</span></td>
                    <td className="text-xs text-gray-500">{new Date(l.issuedAt * 1000).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
