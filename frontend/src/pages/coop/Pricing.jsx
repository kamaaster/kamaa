import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { setFloorPrice, setDeductionRates, getDeductionRates, getFloorPrice } from '../../services/pricing.service';

function Pricing() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [seasonID, setSeasonID] = useState('');
  const [currentRates, setCurrentRates] = useState(null);
  const [currentPrices, setCurrentPrices] = useState(null);
  const [priceForm, setPriceForm] = useState({ seasonID: '', aa: '', ab: '', c: '' });
  const [ratesForm, setRatesForm] = useState({ seasonID: '', millingPct: '', transportFlat: '', levyPct: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleSetPrice(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await setFloorPrice(token, { ...priceForm, aa: parseFloat(priceForm.aa), ab: parseFloat(priceForm.ab), c: parseFloat(priceForm.c) });
      setMsg({ text: `Floor prices set for ${priceForm.seasonID}`, type: 'success' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to set floor price', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleSetRates(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await setDeductionRates(token, {
        ...ratesForm,
        millingPct: parseFloat(ratesForm.millingPct),
        transportFlat: parseFloat(ratesForm.transportFlat),
        levyPct: parseFloat(ratesForm.levyPct)
      });
      setMsg({ text: `Deduction rates set for ${ratesForm.seasonID}`, type: 'success' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to set deduction rates', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleView(e) {
    e.preventDefault();
    try {
      const [ratesRes, pricesRes] = await Promise.all([
        getDeductionRates(token, seasonID),
        getFloorPrice(token, seasonID)
      ]);
      setCurrentRates(ratesRes.data.data);
      setCurrentPrices(pricesRes.data.data);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to fetch rates', type: 'error' });
    }
  }

  return (
    <CoopLayout title="Pricing">
      <Notification message={msg.text} type={msg.type} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

        {/* Set Floor Price */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 4px', color: '#1b4332', fontSize: '16px' }}>Set Floor Prices</h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Minimum prices per grade — immutable once set</p>
          <form onSubmit={handleSetPrice}>
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Season ID</label>
              <input style={inputStyle} placeholder="SEASON-2024" value={priceForm.seasonID}
                onChange={e => setPriceForm({ ...priceForm, seasonID: e.target.value })} required />
            </div>
            {[
              { label: 'Grade AA (KES/kg)', key: 'aa', placeholder: '130' },
              { label: 'Grade AB (KES/kg)', key: 'ab', placeholder: '95' },
              { label: 'Grade C (KES/kg)', key: 'c', placeholder: '65' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} type="number" placeholder={f.placeholder}
                  value={priceForm[f.key]} onChange={e => setPriceForm({ ...priceForm, [f.key]: e.target.value })} required />
              </div>
            ))}
            <button type="submit" style={btnStyle} disabled={loading}>Set Floor Prices</button>
          </form>
        </div>

        {/* Set Deduction Rates */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 4px', color: '#1b4332', fontSize: '16px' }}>Set Deduction Rates</h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#888' }}>Deductions applied at season close — immutable once set</p>
          <form onSubmit={handleSetRates}>
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Season ID</label>
              <input style={inputStyle} placeholder="SEASON-2024" value={ratesForm.seasonID}
                onChange={e => setRatesForm({ ...ratesForm, seasonID: e.target.value })} required />
            </div>
            {[
              { label: 'Milling % (e.g. 2)', key: 'millingPct', placeholder: '2' },
              { label: 'Transport Flat (KES)', key: 'transportFlat', placeholder: '200' },
              { label: 'Coop Levy % (e.g. 2)', key: 'levyPct', placeholder: '2' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{f.label}</label>
                <input style={inputStyle} type="number" step="0.1" placeholder={f.placeholder}
                  value={ratesForm[f.key]} onChange={e => setRatesForm({ ...ratesForm, [f.key]: e.target.value })} required />
              </div>
            ))}
            <button type="submit" style={btnStyle} disabled={loading}>Set Deduction Rates</button>
          </form>
        </div>
      </div>

      {/* View Current Rates */}
      <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>View Current Rates</h3>
        <form onSubmit={handleView} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input style={{ ...inputStyle, maxWidth: '300px' }} placeholder="Enter Season ID"
            value={seasonID} onChange={e => setSeasonID(e.target.value)} required />
          <button type="submit" style={btnStyle}>View</button>
        </form>

        {currentPrices && currentRates && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <h4 style={{ margin: '0 0 12px', color: '#444', fontSize: '14px' }}>Floor Prices</h4>
              {[
                { label: 'Grade AA', value: `KES ${currentPrices.aa}/kg` },
                { label: 'Grade AB', value: `KES ${currentPrices.ab}/kg` },
                { label: 'Grade C', value: `KES ${currentPrices.c}/kg` },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '14px' }}>
                  <span style={{ color: '#666' }}>{r.label}</span>
                  <span style={{ fontWeight: '600', color: '#1b4332' }}>{r.value}</span>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ margin: '0 0 12px', color: '#444', fontSize: '14px' }}>Deduction Rates</h4>
              {[
                { label: 'Milling Fee', value: `${currentRates.millingPct}%` },
                { label: 'Transport Flat', value: `KES ${currentRates.transportFlat}` },
                { label: 'Coop Levy', value: `${currentRates.levyPct}%` },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '14px' }}>
                  <span style={{ color: '#666' }}>{r.label}</span>
                  <span style={{ fontWeight: '600', color: '#1b4332' }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </CoopLayout>
  );
}

export default Pricing;
