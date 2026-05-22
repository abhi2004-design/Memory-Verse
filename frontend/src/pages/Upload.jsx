import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload as UploadIcon, Image, Video, FileText, X } from 'lucide-react';

const MOODS = ['happy','sad','excited','peaceful','nostalgic','grateful','inspired','reflective'];
const MOOD_EMOJI = { happy:'😊',sad:'😢',excited:'🤩',peaceful:'😌',nostalgic:'🥹',grateful:'🙏',inspired:'✨',reflective:'🤔' };
const MOOD_GRADIENT = {
  happy:'from-yellow-400 to-orange-400', sad:'from-blue-400 to-indigo-400',
  excited:'from-orange-400 to-red-400', peaceful:'from-green-400 to-teal-400',
  nostalgic:'from-purple-400 to-violet-400', grateful:'from-pink-400 to-rose-400',
  inspired:'from-red-400 to-pink-400', reflective:'from-gray-400 to-slate-400',
};

const TYPE_OPTIONS = [
  { value: 'image', label: 'Photo',  emoji: '📷', gradient: 'from-blue-500 to-cyan-500' },
  { value: 'video', label: 'Video',  emoji: '🎥', gradient: 'from-purple-500 to-violet-500' },
  { value: 'text',  label: 'Note',   emoji: '📝', gradient: 'from-emerald-500 to-teal-500' },
];

export default function Upload() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    type: 'image', title: '', description: '',
    tags: '', mood: '', date: new Date().toISOString().split('T')[0], content: '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const handleFileChange = e => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (form.type !== 'text' && file) formData.append('file', file);
      await axios.post('/api/memories/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: e => setProgress(Math.round((e.loaded * 100) / e.total))
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    }
    setLoading(false);
    setProgress(0);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="section-header">Add a Memory</h1>
        <p className="text-gray-400 mt-1 text-sm font-medium">Capture a moment to remember forever ✨</p>
      </div>

      <div className="card-flat p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-2xl mb-5 text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type selector */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3 tracking-tight">Memory Type</label>
            <div className="grid grid-cols-3 gap-3">
              {TYPE_OPTIONS.map(({ value, label, emoji, gradient }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => { setForm({ ...form, type: value }); setFile(null); setPreview(null); }}
                  className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 transition-all duration-200 ${
                    form.type === value
                      ? 'border-transparent shadow-lg scale-105'
                      : 'border-gray-100 bg-gray-50 hover:border-gray-200 hover:bg-gray-100'
                  }`}
                  style={form.type === value ? { background: `linear-gradient(135deg, var(--tw-gradient-stops))` } : {}}
                >
                  {form.type === value ? (
                    <>
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-xl shadow-md`}>{emoji}</div>
                      <span className={`text-sm font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>{label}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-2xl">{emoji}</span>
                      <span className="text-sm font-semibold text-gray-500">{label}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* File or text */}
          {form.type === 'text' ? (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">Your Note ✍️</label>
              <textarea
                name="content"
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                className="input resize-none text-sm"
                rows={6}
                placeholder="Write your memory here..."
                required
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">
                {form.type === 'image' ? 'Upload Photo 📷' : 'Upload Video 🎥'}
              </label>
              {preview ? (
                <div className="relative rounded-2xl overflow-hidden bg-gray-100 group">
                  {form.type === 'image'
                    ? <img src={preview} alt="preview" className="w-full max-h-72 object-cover" />
                    : <video src={preview} className="w-full max-h-72" controls />
                  }
                  <button
                    type="button"
                    onClick={() => { setFile(null); setPreview(null); }}
                    className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm rounded-full p-1.5 text-white hover:bg-black/60 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-10 cursor-pointer hover:border-violet-400 hover:bg-violet-50/50 transition-all group">
                  <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center mb-3 shadow-lg group-hover:scale-105 transition-transform">
                    <UploadIcon className="w-7 h-7 text-white" />
                  </div>
                  <p className="font-bold text-gray-600 group-hover:text-violet-600 transition-colors text-sm">
                    Click to upload {form.type === 'image' ? 'an image' : 'a video'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Max 100MB</p>
                  <input
                    type="file"
                    accept={form.type === 'image' ? 'image/*' : 'video/*'}
                    onChange={handleFileChange}
                    className="hidden"
                    required
                  />
                </label>
              )}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="input text-sm"
              placeholder="Give this memory a name..."
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="input resize-none text-sm"
              rows={3}
              placeholder="What happened? How did you feel?"
              maxLength={1000}
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">Date 📅</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              className="input text-sm"
            />
          </div>

          {/* Mood */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3 tracking-tight">Mood (optional)</label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setForm({ ...form, mood: form.mood === m ? '' : m })}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold capitalize transition-all border-2 ${
                    form.mood === m
                      ? `border-transparent text-white bg-gradient-to-r ${MOOD_GRADIENT[m]} shadow-md`
                      : 'border-gray-100 text-gray-500 hover:border-gray-200 bg-gray-50'
                  }`}
                >
                  {MOOD_EMOJI[m]} {m}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">Tags (optional) 🏷️</label>
            <input
              type="text"
              value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })}
              className="input text-sm"
              placeholder="family, vacation, birthday (comma separated)"
            />
          </div>

          {/* Progress */}
          {loading && progress > 0 && (
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-500 mb-1.5">
                <span>Uploading to cloud...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full gradient-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/')} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 gap-2">
              {loading ? `Saving... ${progress > 0 ? `${progress}%` : ''}` : '✨ Save Memory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
