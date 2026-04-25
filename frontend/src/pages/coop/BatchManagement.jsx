import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

export default function BatchManagement() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [season, setSeason] = useState(null);
  const [msg, setMsg] = useState('');

  async function load(open) {
    const data = await api.get(`/api/batches/season/${open.seasonID}`);
    setBatches(data || []);
  }

  useEffect(() => {
    async function init() {
      const seasons = await api.get('/api/seasons');
      const open = seasons?.find(s => s.status === 'OPEN');
      if (open) { setSeason(open); load(open); }
    }
    init();
  }, []);

  async function handleOpen() {
    setMsg('');
    try {
      await api.post('/api/batches/open', { seasonID: season.seasonID });
      setMsg('New batch opened!');
      load(season);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  async function handleClose(batchID) {
    if (!window.confirm(`Close batch ${batchID}?`)) return;
    try {
      await api.post(`/api/batches/close/${batchID}`);
      setMsg(`Batch ${batchID} closed.`);
      load(season);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  }

  return (
    <div>
      <h1 className="page-header">Batch Management</h1>
      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}

      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-500">{batches.length} batches in season {season?.seasonID}</p>
        <button onClick={handleOpen} className="btn-primary">+ Open New Batch</button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead><tr>
              <th>Batch ID</th><th>Cherry (kg)</th><th>AA kg</th><th>AB kg</th>
              <th>C kg</th><th>Outturn</th><th>Status</th><th>Action</th>
            </tr></thead>
            <tbody>
              {batches.map(b => (
                <tr key={b.batchID}>
                  <td className="font-medium">{b.batchID}</td>
                  <td>{b.totalCherryKg}</td>
                  <td>{b.aaKg || '—'}</td>
                  <td>{b.abKg || '—'}</td>
                  <td>{b.cKg || '—'}</td>
                  <td>{b.outturn ? `${b.outturn}%` : '—'}</td>
                  <td><span className={`badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
                  <td>
                    {b.status === 'OPEN' && (
                      <button onClick={() => handleClose(b.batchID)} className="btn-secondary text-xs py-1 px-2">
                        Close
                      </button>
                    )}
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
