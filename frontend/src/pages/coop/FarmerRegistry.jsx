import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function FarmerRegistry() {
  const api = useApi();
  const [farmers, setFarmers] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', location: '', memberSince: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  async function load() {
    const data = await api.get('/api/farmers');
    setFarmers(data || []);
  }

  useEffect(() => { load(); }, []);

  async function handleRegister(e) {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      const result = await api.post('/api/farmers/register', form);
      setMsg(`Farmer registered! ID: ${result.farmerID}`);
      setForm({ name: '', phone: '', location: '', memberSince: '' });
      load();
    } catch (err) { setMsg(`Error: ${err.message}`); }
    finally { setLoading(false); }
  }

  const filtered = farmers.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.farmerID.toLowerCase().includes(search.toLowerCase()) ||
    f.phone.includes(search)
  );

  return (
    <div>
      <h1 className="page-header">Farmer Registry</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Register New Farmer</h2>
        <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="label">Full Name</label>
            <input className="input" placeholder="e.g. John Kamau" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})} required /></div>
          <div><label className="label">Phone Number</label>
            <input className="input" placeholder="e.g. 0712345678" value={form.phone}
              onChange={e => setForm({...form, phone: e.target.value})} required /></div>
          <div><label className="label">Location / Village</label>
            <input className="input" placeholder="e.g. Kerugoya" value={form.location}
              onChange={e => setForm({...form, location: e.target.value})} required /></div>
          <div><label className="label">Member Since</label>
            <input className="input" type="date" value={form.memberSince}
              onChange={e => setForm({...form, memberSince: e.target.value})} required /></div>
          <div className="md:col-span-2">
            <button className="btn-primary" disabled={loading}>{loading ? 'Registering...' : 'Register Farmer'}</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">All Farmers ({farmers.length})</h2>
          <input className="input w-48" placeholder="Search..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Location</th><th>Member Since</th></tr></thead>
            <tbody>
              {filtered.map(f => (
                <tr key={f.farmerID}>
                  <td className="font-mono font-medium text-coop-700">{f.farmerID}</td>
                  <td>{f.name}</td>
                  <td>{f.phone}</td>
                  <td>{f.location}</td>
                  <td>{f.memberSince}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
