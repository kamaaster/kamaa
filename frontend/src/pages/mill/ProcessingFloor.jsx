import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import MillLayout from '../../components/MillLayout';
import Notification from '../../components/Notification';
import { recordProcessingStage, getProcessingStages } from '../../services/processing.service';
import { getBatchByID } from '../../services/batch.service';

function ProcessingFloor() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [stages, setStages] = useState([]);
  const [batch, setBatch] = useState(null);
  const [searchID, setSearchID] = useState('');
  const [form, setForm] = useState({ stageID: '', batchID: '', stage: 'PULPING', inputKg: '', outputKg: '', timestamp: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  const stageOrder = ['PULPING', 'DRYING', 'HULLING', 'SORTING'];
  const stageColors = { PULPING: '#007bff', DRYING: '#fd7e14', HULLING: '#6f42c1', SORTING: '#20c997' };

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const [batchRes, stagesRes] = await Promise.all([
        getBatchByID(token, searchID),
        getProcessingStages(token, searchID)
      ]);
      setBatch(batchRes.data.data);
      const d = stagesRes.data.data;
      setStages(Array.isArray(d) ? d : []);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Batch not found', type: 'error' });
    }
  }

  async function handleRecord(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await recordProcessingStage(token, { ...form, inputKg: parseFloat(form.inputKg), outputKg: parseFloat(form.outputKg) });
      setMsg({ text: `${form.stage} stage recorded for ${form.batchID}`, type: 'success' });
      const stagesRes = await getProcessingStages(token, form.batchID);
      const d = stagesRes.data.data;
      setStages(Array.isArray(d) ? d : []);
      setForm({ stageID: '', batchID: form.batchID, stage: 'PULPING', inputKg: '', outputKg: '', timestamp: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to record stage', type: 'error' });
    } finally { setLoading(false); }
  }

  return (
    <MillLayout title="Processing Floor">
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
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

          {/* Record Stage */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 4px', color: '#1a1a2e', fontSize: '16px' }}>Record Processing Stage</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>After SORTING outturn is auto-calculated</p>
            <form onSubmit={handleRecord}>
              {[
                { label: 'Stage ID', key: 'stageID', placeholder: 'S-001' },
                { label: 'Batch ID', key: 'batchID', placeholder: 'B-2024-001' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: '12px' }}>
                  <label style={labelStyle}>{f.label}</label>
                  <input style={inputStyle} placeholder={f.placeholder} value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                </div>
              ))}
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>Stage</label>
                <select style={inputStyle} value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value })}>
                  {stageOrder.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {[
                { label: 'Input KG', key: 'inputKg', placeholder: '1120' },
                { label: 'Output KG', key: 'outputKg', placeholder: '980' },
                { label: 'Timestamp', key: 'timestamp', placeholder: '2024-01-23T09:00:00' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: '12px' }}>
                  <label style={labelStyle}>{f.label}</label>
                  <input style={inputStyle} type={f.key.includes('Kg') ? 'number' : 'text'}
                    placeholder={f.placeholder} value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                </div>
              ))}
              <button type="submit" style={btnStyle} disabled={loading}>
                {loading ? 'Recording...' : 'Record Stage'}
              </button>
            </form>
          </div>

          {/* Stages Progress */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1a1a2e', fontSize: '16px' }}>Processing Progress</h3>

            {/* Batch info */}
            <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#666' }}>Total Cherry KG</span>
                <span style={{ fontWeight: '600' }}>{batch.totalKg} kg</span>
              </div>
              {batch.outTurn > 0 && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#666' }}>Green Beans KG</span>
                    <span style={{ fontWeight: '600' }}>{batch.greenBeansKg} kg</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#666' }}>Outturn</span>
                    <span style={{ fontWeight: '600', color: batch.outTurnFlag ? '#dc3545' : '#28a745' }}>
                      {batch.outTurn?.toFixed(1)}% {batch.outTurnFlag ? '⚠ Below 18%' : '✓'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Stage steps */}
            {stageOrder.map((stageName) => {
              const done = stages.find(s => s.stage === stageName);
              return (
                <div key={stageName} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px', borderRadius: '6px', marginBottom: '8px',
                  background: done ? `${stageColors[stageName]}15` : '#f8f9fa',
                  border: `1px solid ${done ? stageColors[stageName] : '#e0e0e0'}`
                }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: done ? stageColors[stageName] : '#e0e0e0',
                    color: 'white', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '13px', fontWeight: '700', flexShrink: 0
                  }}>
                    {done ? '✓' : stageOrder.indexOf(stageName) + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '14px', color: done ? stageColors[stageName] : '#888' }}>{stageName}</div>
                    {done && (
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                        {done.inputKg} kg → {done.outputKg} kg
                      </div>
                    )}
                  </div>
                  {!done && <span style={{ fontSize: '12px', color: '#aaa' }}>Pending</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </MillLayout>
  );
}

export default ProcessingFloor;
