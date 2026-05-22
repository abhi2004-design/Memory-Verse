import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { User, Lock, Trash2, Camera, Check } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ username: user?.username || '', bio: user?.bio || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleAvatarChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setAvatar(f);
    setAvatarPreview(URL.createObjectURL(f));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('username', profileForm.username);
      formData.append('bio', profileForm.bio);
      if (avatar) formData.append('avatar', avatar);
      await axios.patch('/api/auth/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      showMsg('Profile updated successfully!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to update profile', 'error');
    }
    setSaving(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return showMsg('New passwords do not match', 'error');
    }
    setSaving(true);
    try {
      await axios.patch('/api/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showMsg('Password changed successfully!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to change password', 'error');
    }
    setSaving(false);
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This cannot be undone!')) return;
    if (!confirm('FINAL WARNING: All your memories, journals, and data will be permanently deleted!')) return;
    try {
      await axios.delete('/api/auth/delete-account');
      await logout();
    } catch {
      showMsg('Failed to delete account', 'error');
    }
  };

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'password', label: 'Password', icon: Lock },
    { key: 'danger', label: 'Danger Zone', icon: Trash2 },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
        <p className="text-gray-500 mt-1">Manage your profile and preferences</p>
      </div>

      {message.text && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {message.type !== 'error' && <Check className="w-4 h-4 inline mr-2" />}
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium flex-1 justify-center transition-all ${activeTab === key ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <form onSubmit={handleProfileSave} className="space-y-5">
            {/* Avatar */}
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-primary-400 to-blue-500 flex items-center justify-center">
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                    : <span className="text-white text-2xl font-bold">{user?.username?.[0]?.toUpperCase()}</span>
                  }
                </div>
                <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors shadow-md">
                  <Camera className="w-3.5 h-3.5 text-white" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{user?.username}</p>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <p className="text-xs text-gray-400 mt-1">Click the camera to change your photo</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
              <input
                type="text"
                value={profileForm.username}
                onChange={e => setProfileForm({ ...profileForm, username: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 bg-gray-50 focus:bg-white transition-colors"
                minLength={3} maxLength={30}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bio</label>
              <textarea
                value={profileForm.bio}
                onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 bg-gray-50 focus:bg-white transition-colors resize-none"
                rows={3}
                placeholder="Tell something about yourself..."
                maxLength={200}
              />
              <p className="text-xs text-gray-400 mt-1">{profileForm.bio.length}/200</p>
            </div>

            <button type="submit" disabled={saving} className="w-full py-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {/* Password tab */}
      {activeTab === 'password' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <form onSubmit={handlePasswordChange} className="space-y-5">
            {['currentPassword', 'newPassword', 'confirmPassword'].map((field, i) => (
              <div key={field}>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {['Current Password', 'New Password', 'Confirm New Password'][i]}
                </label>
                <input
                  type="password"
                  value={passwordForm[field]}
                  onChange={e => setPasswordForm({ ...passwordForm, [field]: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 bg-gray-50 focus:bg-white transition-colors"
                  placeholder="••••••••"
                  required minLength={field !== 'currentPassword' ? 6 : undefined}
                />
              </div>
            ))}
            <button type="submit" disabled={saving} className="w-full py-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60">
              {saving ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}

      {/* Danger zone tab */}
      {activeTab === 'danger' && (
        <div className="bg-white rounded-2xl border border-red-200 p-6">
          <h3 className="font-semibold text-red-700 mb-2">Delete Account</h3>
          <p className="text-sm text-gray-600 mb-4">Once you delete your account, all your memories, journals, moods, and data will be permanently removed. This action cannot be undone.</p>
          <button onClick={handleDeleteAccount} className="w-full py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors">
            🗑️ Delete My Account
          </button>
        </div>
      )}
    </div>
  );
}
