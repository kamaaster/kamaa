import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { recordLoan, getFarmerLoans, getFarmerCreditLimit } from '../../services/loan.service';

function Loans() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [loans, setLoans] = useState([]);
  const [creditLimit, setCreditLimit] = useState(null);
  const [searchFarmerID, setSearchFarmerID] = useState('');
  const [searchSeasonID, setSearchSeasonID] = useState('SEASON-2024');
  const [form, setForm] = useState({ loanID: '', farmerID: '', seasonID: '', amount: '', timestamp: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleRecord(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await recordLoan(token, { ...form, amount: parseFloat(form.amount) });
      setMsg({ text: `Loan ${form.loanID} approved — SMS sent to farmer`, type: 'success' });
      setForm({ loanID: '', farmerID: '', seasonID: '', amount: '', timestamp: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Loan rejected', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const [loansRes, limitRes] = await Promise.all([
        getFarmerLoans(token, searchFarmerID, searchSeasonID),
        getFarmerCreditLimit(token, searchFarmerID)
      ]);
      const d = loansRes.data.data; setLoans(Array.isArray(d) ? d : []);
      setCreditLimit(limitRes.data.data?.creditLimit);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to fetch loans', type: 'error' });
    }
  }

  const totalLoans = loans.filter(l => l.status === 'APPROVED').reduce((sum, l) => sum + l.amount, 0);

  return (
    <CoopLayout title="SACCO Loans">
      <Notification message={msg.text} type={msg.type} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 4px', color: '#1b4332', fontSize: '16px' }}>Record Loan</h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Chaincode auto-checks credit limit from last 3 seasons</p>
          <form onSubmit={handleRecord}>
            {[
              { label: 'Loan ID', key: 'loanID', placeholder: 'L-001' },
              { label: 'Farmer ID', key: 'farmerID', placeholder: 'F-001' },
              { label: 'Season ID', key: 'seasonID', placeholder: 'SEASON-2024' },
              { label: 'Amount (KES)', key: 'amount', placeholder: '10000', type: 'number' },
              { label: 'Timestamp', key: 'timestamp', placeholder: '2024-01-15T10:00:00' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} type={f.type || 'text'} placeholder={f.placeholder}
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
              </div>
            ))}
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? 'Processing...' : 'Record Loan'}
            </button>
          </form>
        </div>

        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Farmer Loans</h3>
          <form onSubmit={handleSearch} style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input style={{ ...inputStyle, flex: 1 }} placeholder="Farmer ID" value={searchFarmerID}
                onChange={e => setSearchFarmerID(e.target.value)} required />
              <input style={{ ...inputStyle, width: '140px' }} placeholder="Season ID" value={searchSeasonID}
                onChange={e => setSearchSeasonID(e.target.value)} required />
            </div>
            <button type="submit" style={btnStyle}>View Loans</button>
          </form>

          {creditLimit !== null && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              {[
                { label: 'Credit Limit', value: `KES ${creditLimit?.toLocaleString()}`, color: '#1b4332' },
                { label: 'Loans Taken', value: `KES ${totalLoans.toLocaleString()}`, color: '#dc3545' },
                { label: 'Remaining', value: `KES ${(creditLimit - totalLoans).toLocaleString()}`, color: '#28a745' },
              ].map(s => (
                <div key={s.label} style={{ background: '#f8f9fa', padding: '12px', borderRadius: '6px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#888', marginBottom: '4px' }}>{s.label}</div>
                  <div style={{ fontWeight: '700', color: s.color, fontSize: '15px' }}>{s.value}</div>
                </div>
              ))}
            </div>
          )}

          {loans.length > 0 && (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f8f9fa' }}>
                  {['Loan ID', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '8px 10px', textAlign: 'left', borderBottom: '2px solid #dee2e6', fontWeight: '600' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loans.map((l, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '8px 10px', fontWeight: '500', color: '#1b4332' }}>{l.loanID}</td>
                    <td style={{ padding: '8px 10px', fontWeight: '600' }}>KES {l.amount?.toLocaleString()}</td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{
                        background: l.status === 'APPROVED' ? '#d4edda' : '#f8d7da',
                        color: l.status === 'APPROVED' ? '#155724' : '#721c24',
                        padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '600'
                      }}>{l.status}</span>
                    </td>
                    <td style={{ padding: '8px 10px', color: '#666' }}>{l.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </CoopLayout>
  );
}

export default Loans;
