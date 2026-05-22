import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Lock, Unlock, Plus, Trash2, Clock } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MemoryCapsule() {
  const [capsules, setCapsules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', openDate: '' });
  const [saving, setSaving] = useState(false);
  const [opening, setOpening] = useState(null);
  const [openedCapsule, setOpenedCapsule] = useState(null);

  useEffect(() => { fetchCapsules(); }, []);

  const fetchCapsules = async () => {
    try {
      const { data } = await axios.get('/api/capsules');
      setCapsules(data.capsules);
    } catch {}
    setLoading(false);
  };

  const handleCreate = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/capsules', form);
      setForm({ title: '', message: '', openDate: '' });
      setShowForm(false);
      fetchCapsules();
    } catch {}
    setSaving(false);
  };

  const handleOpen = async (capsule) => {
    setOpening(capsule._id);
    try {
      const { data } = await axios.post(`/api/capsules/${capsule._id}/open`);
      setOpenedCapsule(data.capsule);
      fetchCapsules();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot open yet!');
    }
    setOpening(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this capsule?')) return;
    await axios.delete(`/api/capsules/${id}`);
    fetchCapsules();
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Memory Capsules</h1>
          <p className="text-gray-500 mt-1">Lock memories and open them in the future</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4 mr-1" />
          New Capsule
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card p-6 border-2 border-primary-200 animate-slide-up">
          <h2 className="font-semibold text-gray-800 mb-4">🔒 Create a Memory Capsule</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capsule Title</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="input"
                placeholder="e.g. 'To my future self in 2026'"
                required
                maxLength={100}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message to your future self</label>
              <textarea
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                className="input resize-none"
                rows={4}
                placeholder="Write something for your future self to read..."
                maxLength={2000}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Open Date</label>
              <input
                type="date"
                value={form.openDate}
                onChange={e => setForm({ ...form, openDate: e.target.value })}
                className="input"
                min={minDate.toISOString().split('T')[0]}
                required
              />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Creating...' : '🔒 Lock Capsule'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Opened capsule modal */}
      {openedCapsule && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setOpenedCapsule(null)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-6">
              <div className="text-6xl mb-3">🎉</div>
              <h2 className="text-2xl font-bold text-gray-900">{openedCapsule.title}</h2>
              <p className="text-sm text-gray-500 mt-1">Capsule from {format(new Date(openedCapsule.createdAt), 'MMMM d, yyyy')}</p>
            </div>
            {openedCapsule.message && (
              <div className="bg-gradient-to-br from-primary-50 to-purple-50 rounded-xl p-5 mb-4">
                <p className="text-gray-700 leading-relaxed">{openedCapsule.message}</p>
              </div>
            )}
            <button onClick={() => setOpenedCapsule(null)} className="btn-primary w-full">Close</button>
          </div>
        </div>
      )}

      {/* Capsule list */}
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : capsules.length === 0 ? (
        <div className="card p-12 text-center">
          <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-700">No capsules yet</h3>
          <p className="text-gray-500 text-sm mt-1">Create your first memory capsule to send to your future self!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {capsules.map(capsule => (
            <div key={capsule._id} className={`card p-5 ${capsule.canOpen ? 'border-2 border-green-200' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                    capsule.canOpen ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {capsule.canOpen ? '🔓' : '🔒'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{capsule.title}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Opens: {format(new Date(capsule.openDate), 'MMMM d, yyyy')}
                    </p>
                    {!capsule.canOpen && (
                      <p className="text-sm text-primary-600 font-medium mt-1">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {capsule.daysLeft} days remaining
                      </p>
                    )}
                    {capsule.canOpen && !capsule.isOpened && (
                      <p className="text-sm text-green-600 font-medium mt-1">✨ Ready to open!</p>
                    )}
                    {capsule.isOpened && (
                      <p className="text-sm text-gray-400 mt-1">✅ Already opened</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {capsule.canOpen && !capsule.isOpened && (
                    <button
                      onClick={() => handleOpen(capsule)}
                      disabled={opening === capsule._id}
                      className="btn-primary text-sm px-3 py-1.5"
                    >
                      {opening === capsule._id ? <LoadingSpinner size="sm" /> : '🎉 Open'}
                    </button>
                  )}
                  <button onClick={() => handleDelete(capsule._id)} className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
