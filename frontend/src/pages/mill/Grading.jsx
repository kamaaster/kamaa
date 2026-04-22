import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import MillLayout from '../../components/MillLayout';
import Notification from '../../components/Notification';
import { assignGrade, certifyBatch } from '../../services/grading.service';
import { getBatchByID } from '../../services/batch.service';

function Grading() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [batch, setBatch] = useState(null);
  const [searchID, setSearchID] = useState('');
  const [gradeForm, setGradeForm] = useState({ grade: 'AA', moisture: '', defects: '' });
  const [certForm, setCertForm] = useState({ certID: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const res = await getBatchByID(token, searchID);
      setBatch(res.data.data);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Batch not found', type: 'error' });
      setBatch(null);
    }
  }

  async function handleGrade(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await assignGrade(token, searchID, { grade: gradeForm.grade, moisture: parseFloat(gradeForm.moisture), defects: parseFloat(gradeForm.defects) });
      setMsg({ text: `Grade ${gradeForm.grade} assigned to batch ${searchID}`, type: 'success' });
      const res = await getBatchByID(token, searchID);
      setBatch(res.data.data);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to assign grade', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleCertify(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await certifyBatch(token, searchID, { certID: certForm.certID });
      setMsg({ text: `Batch ${searchID} certified — now visible to buyer`, type: 'success' });
      const res = await getBatchByID(token, searchID);
      setBatch(res.data.data);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to certify batch', type: 'error' });
    } finally { setLoading(false); }
  }

  const gradeColors = { AA: '#20c997', AB: '#007bff', C: '#fd7e14' };
  const statusColor = { PROCESSING: '#ffc107', GRADED: '#fd7e14', CERTIFIED: '#20c997' };

  return (
    <MillLayout title="Grading & Certification">
      <Notification message={msg.text} type={msg.type} />

      {/* Search */}
      <div style={{ background: 'white', borderRadius: '8px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '20px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Batch ID</label>
            <input style={inputStyle} placeholder="B-2024-001" value={searchID} onChange={e => setSearchID(e.target.value)} required />
          </div>
          <button type="submit" style={btnStyle}>Load Batch</button>
        </form>
      </div>

      {batch && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>

          {/* Batch Status */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1a1a2e', fontSize: '16px' }}>Batch Info</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontWeight: '700', fontSize: '18px' }}>{batch.batchID}</span>
              <span style={{ background: `${statusColor[batch.status]}20`, color: statusColor[batch.status], padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                {batch.status}
              </span>
            </div>
            {[
              { label: 'Cherry KG', value: `${batch.totalKg} kg` },
              { label: 'Green Beans KG', value: `${batch.greenBeansKg || 0} kg` },
              { label: 'Outturn', value: `${batch.outTurn?.toFixed(1) || 0}%` },
              { label: 'Grade', value: batch.grade || 'Not graded' },
              { label: 'Moisture', value: batch.moisture ? `${batch.moisture}%` : '-' },
              { label: 'Certificate', value: batch.certID || '-' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f0f0f0', fontSize: '13px' }}>
                <span style={{ color: '#666' }}>{r.label}</span>
                <span style={{ fontWeight: '600', color: r.label === 'Grade' && batch.grade ? gradeColors[batch.grade] : '#333' }}>{r.value}</span>
              </div>
            ))}
            {batch.outTurnFlag && (
              <div style={{ background: '#fff3cd', padding: '8px', borderRadius: '4px', marginTop: '10px', fontSize: '12px', color: '#856404' }}>
                Outturn below 18% threshold
              </div>
            )}
          </div>

          {/* Assign Grade */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 4px', color: '#1a1a2e', fontSize: '16px' }}>Assign Grade</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Moisture must be 12.5% or below</p>
            <form onSubmit={handleGrade}>
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>Grade</label>
                <select style={inputStyle} value={gradeForm.grade} onChange={e => setGradeForm({ ...gradeForm, grade: e.target.value })}>
                  <option value="AA">AA — Premium</option>
                  <option value="AB">AB — Standard</option>
                  <option value="C">C — Basic</option>
                </select>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>Moisture % (max 12.5)</label>
                <input style={inputStyle} type="number" step="0.1" placeholder="11.2" value={gradeForm.moisture}
                  onChange={e => setGradeForm({ ...gradeForm, moisture: e.target.value })} required />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Defects %</label>
                <input style={inputStyle} type="number" step="0.1" placeholder="0.8" value={gradeForm.defects}
                  onChange={e => setGradeForm({ ...gradeForm, defects: e.target.value })} required />
              </div>
              <button type="submit" style={btnStyle} disabled={loading || batch.status !== 'PROCESSING'}>
                {loading ? 'Assigning...' : 'Assign Grade'}
              </button>
              {batch.status !== 'PROCESSING' && (
                <p style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>Batch must be in PROCESSING status</p>
              )}
            </form>
          </div>

          {/* Certify Batch */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 4px', color: '#1a1a2e', fontSize: '16px' }}>Certify Batch</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Makes batch visible to buyer after certification</p>
            <form onSubmit={handleCertify}>
              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Certificate ID</label>
                <input style={inputStyle} placeholder="CERT-001" value={certForm.certID}
                  onChange={e => setCertForm({ certID: e.target.value })} required />
              </div>
              <button type="submit"
                style={{ ...btnStyle, background: batch.status === 'GRADED' ? '#20c997' : '#ccc' }}
                disabled={loading || batch.status !== 'GRADED'}>
                {loading ? 'Certifying...' : 'Issue Certificate'}
              </button>
              {batch.status !== 'GRADED' && (
                <p style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>Batch must be GRADED first</p>
              )}
            </form>

            {batch.status === 'CERTIFIED' && (
              <div style={{ background: '#d4edda', border: '1px solid #c3e6cb', padding: '12px', borderRadius: '6px', marginTop: '16px', fontSize: '13px', color: '#155724' }}>
                Batch certified with {batch.certID} — visible to buyer
              </div>
            )}
          </div>
        </div>
      )}
    </MillLayout>
  );
}

export default Grading;
