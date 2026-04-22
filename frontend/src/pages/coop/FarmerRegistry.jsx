import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import CoopLayout from '../../components/CoopLayout';
import Notification from '../../components/Notification';
import { registerFarmer, getFarmerByID, updateFarmDetails } from '../../services/farmer.service';

function FarmerRegistry() {
  const { token } = useAuth();
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [searchID, setSearchID] = useState('');
  const [foundFarmer, setFoundFarmer] = useState(null);
  const [form, setForm] = useState({
    farmerID: '', name: '', location: '', acreage: '',
    cooperative: 'Mutira', phone: '', language: 'en', memberSince: ''
  });
  const [updateForm, setUpdateForm] = useState({ farmerID: '', newAcreage: '', expansionDate: '' });

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#333' };
  const btnStyle = { padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await registerFarmer(token, { ...form, acreage: parseFloat(form.acreage) });
      setMsg({ text: `Farmer ${form.farmerID} registered successfully`, type: 'success' });
      setForm({ farmerID: '', name: '', location: '', acreage: '', cooperative: 'Mutira', phone: '', language: 'en', memberSince: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Registration failed', type: 'error' });
    } finally { setLoading(false); }
  }

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const res = await getFarmerByID(token, searchID);
      setFoundFarmer(res.data.data);
      setMsg({ text: '', type: '' });
    } catch (err) {
      setFoundFarmer(null);
      setMsg({ text: err.response?.data?.error || 'Farmer not found', type: 'error' });
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await updateFarmDetails(token, updateForm.farmerID, {
        newAcreage: parseFloat(updateForm.newAcreage),
        expansionDate: updateForm.expansionDate
      });
      setMsg({ text: `Farm details updated for ${updateForm.farmerID}`, type: 'success' });
      setUpdateForm({ farmerID: '', newAcreage: '', expansionDate: '' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Update failed', type: 'error' });
    } finally { setLoading(false); }
  }

  return (
    <CoopLayout title="Farmer Registry">
      <Notification message={msg.text} type={msg.type} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

        {/* Register Farmer */}
        <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1b4332', fontSize: '16px' }}>Register New Farmer</h3>
          <form onSubmit={handleRegister}>
            {[
              { label: 'Farmer ID', key: 'farmerID', placeholder: 'F-001' },
              { label: 'Full Name', key: 'name', placeholder: 'John Kamau' },
              { label: 'Location', key: 'location', placeholder: 'Kerugoya' },
              { label: 'Acreage', key: 'acreage', placeholder: '2.5', type: 'number' },
              { label: 'Cooperative', key: 'cooperative', placeholder: 'Mutira' },
              { label: 'Phone', key: 'phone', placeholder: '+254712345678' },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>{field.label}</label>
                <input style={inputStyle} type={field.type || 'text'} placeholder={field.placeholder}
                  value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} required />
              </div>
            ))}
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Language</label>
              <select style={inputStyle} value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}>
                <option value="en">English</option>
                <option value="sw">Kiswahili</option>
              </select>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Member Since</label>
              <input style={inputStyle} type="date" value={form.memberSince}
                onChange={e => setForm({ ...form, memberSince: e.target.value })} required />
            </div>
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? 'Registering...' : 'Register Farmer'}
            </button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Search Farmer */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Search Farmer</h3>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <input style={{ ...inputStyle, flex: 1 }} placeholder="Enter Farmer ID e.g. F-001"
                value={searchID} onChange={e => setSearchID(e.target.value)} required />
              <button type="submit" style={btnStyle}>Search</button>
            </form>
            {foundFarmer && (
              <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
                {Object.entries(foundFarmer).filter(([k]) => k !== 'docType').map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', borderBottom: '1px solid #f0f0f0', padding: '4px 0' }}>
                    <span style={{ fontWeight: '600', color: '#444', width: '140px', flexShrink: 0 }}>{k}:</span>
                    <span style={{ color: '#666' }}>{String(v)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Update Farm Details */}
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1b4332', fontSize: '16px' }}>Update Farm Details</h3>
            <form onSubmit={handleUpdate}>
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>Farmer ID</label>
                <input style={inputStyle} placeholder="F-001" value={updateForm.farmerID}
                  onChange={e => setUpdateForm({ ...updateForm, farmerID: e.target.value })} required />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>New Acreage</label>
                <input style={inputStyle} type="number" step="0.1" placeholder="3.5" value={updateForm.newAcreage}
                  onChange={e => setUpdateForm({ ...updateForm, newAcreage: e.target.value })} required />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Expansion Date</label>
                <input style={inputStyle} type="date" value={updateForm.expansionDate}
                  onChange={e => setUpdateForm({ ...updateForm, expansionDate: e.target.value })} required />
              </div>
              <button type="submit" style={btnStyle} disabled={loading}>
                {loading ? 'Updating...' : 'Update Farm'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </CoopLayout>
  );
}

export default FarmerRegistry;
