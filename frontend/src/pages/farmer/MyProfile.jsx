import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import FarmerLayout from '../../components/FarmerLayout';
import Notification from '../../components/Notification';
import { getFarmerByID, updateFarmDetails } from '../../services/farmer.service';

function MyProfile() {
  const { token, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [updateForm, setUpdateForm] = useState({ newAcreage: '', expansionDate: '' });

  useEffect(() => {
    if (user?.username) {
      fetchProfile();
    }
  }, [user]);

  async function fetchProfile() {
    try {
      const res = await getFarmerByID(token, user.username);
      setProfile(res.data.data);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to load profile', type: 'error' });
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await updateFarmDetails(token, { farmerID: user.username, ...updateForm, newAcreage: parseFloat(updateForm.newAcreage) });
      setMsg({ text: 'Profile updated successfully', type: 'success' });
      setUpdateForm({ newAcreage: '', expansionDate: '' });
      fetchProfile();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Update failed', type: 'error' });
    } finally { setLoading(false); }
  }

  if (!profile) return <FarmerLayout title="My Profile"><div>Loading...</div></FarmerLayout>;

  return (
    <FarmerLayout title="My Profile">
      <Notification msg={msg.text} type={msg.type} onClose={() => setMsg({ text: '', type: '' })} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Profile Info */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ marginTop: 0, color: '#2d6a4f' }}>Profile Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px 16px', alignItems: 'center' }}>
            <strong>Farmer ID:</strong> <span>{profile.farmerID}</span>
            <strong>Name:</strong> <span>{profile.name}</span>
            <strong>Location:</strong> <span>{profile.location}</span>
            <strong>Acreage:</strong> <span>{profile.acreage} acres</span>
            <strong>Cooperative:</strong> <span>{profile.cooperative}</span>
            <strong>Phone:</strong> <span>{profile.phone}</span>
            <strong>Language:</strong> <span>{profile.language}</span>
            <strong>Member Since:</strong> <span>{profile.memberSince}</span>
            <strong>Expansion Date:</strong> <span>{profile.expansionDate || 'N/A'}</span>
            <strong>Status:</strong> <span>{profile.status}</span>
            <strong>Seasons Count:</strong> <span>{profile.seasonsCount}</span>
          </div>
        </div>

        {/* Update Form */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ marginTop: 0, color: '#2d6a4f' }}>Update Farm Details</h3>
          <form onSubmit={handleUpdate}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>New Acreage</label>
              <input
                type="number"
                step="0.01"
                value={updateForm.newAcreage}
                onChange={e => setUpdateForm({ ...updateForm, newAcreage: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
                required
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Expansion Date</label>
              <input
                type="date"
                value={updateForm.expansionDate}
                onChange={e => setUpdateForm({ ...updateForm, expansionDate: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '10px 20px', background: '#2d6a4f', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              {loading ? 'Updating...' : 'Update'}
            </button>
          </form>
        </div>
      </div>
    </FarmerLayout>
  );
}

export default MyProfile;
