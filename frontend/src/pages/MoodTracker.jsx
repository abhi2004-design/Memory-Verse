import { useState, useEffect } from 'react';
import axios from 'axios';

const MOODS = [
  { value: 'good',     label: 'Very Good Day',     emoji: '😊', gradient: 'from-emerald-400 to-green-500',   light: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-300' },
  { value: 'moderate', label: 'Moderate Day',       emoji: '😐', gradient: 'from-yellow-400 to-amber-500',   light: 'bg-yellow-50',  text: 'text-yellow-700',  border: 'border-yellow-300' },
  { value: 'bad',      label: 'Bad Day',             emoji: '😔', gradient: 'from-red-400 to-rose-500',      light: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-300' },
  { value: 'hectic',   label: 'Hectic / Stressful', emoji: '😤', gradient: 'from-blue-400 to-indigo-500',   light: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-300' },
];

const MOTIVATIONAL = [
  "Don't forget to smile today 😊",
  "Capture today's best moment 📸",
  "Take a deep breath 💙",
  "You are doing amazing! ⭐",
  "One day at a time 🌱",
  "Every day is a new chapter ✨",
];

export default function MoodTracker() {
  const today = new Date().toISOString().split('T')[0];
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [streak, setStreak] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [last7, setLast7] = useState([]);
  const [loading, setLoading] = useState(false);
  const [quote] = useState(MOTIVATIONAL[new Date().getDay() % MOTIVATIONAL.length]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [streakRes, analyticsRes, moodsRes] = await Promise.all([
        axios.get('/api/moods/streak'),
        axios.get('/api/moods/analytics'),
        axios.get(`/api/moods?month=${new Date().getMonth()+1}&year=${new Date().getFullYear()}`)
      ]);
      setStreak(streakRes.data.streak);
      setAnalytics(analyticsRes.data.byMood);
      setLast7(analyticsRes.data.last7);
      const todayMood = moodsRes.data.moods.find(m => m.date === today);
      if (todayMood) { setSelected(todayMood.mood); setNote(todayMood.note || ''); setSaved(true); }
    } catch {}
  };

  const handleSave = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      await axios.post('/api/moods', { date: today, mood: selected, note });
      setSaved(true);
      fetchData();
    } catch {}
    setLoading(false);
  };

  const getMood = val => MOODS.find(m => m.value === val);

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="section-header">Mood Tracker</h1>
        <p className="text-gray-400 mt-1 text-sm font-medium">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Motivational quote */}
      <div
        className="rounded-3xl p-5 text-center"
        style={{ background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', border: '1px solid rgba(102,126,234,0.15)' }}
      >
        <p className="gradient-text font-semibold text-base">{quote}</p>
      </div>

      {/* Streak */}
      <div
        className="card-flat p-5 flex items-center gap-4"
        style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)', border: '1px solid #fed7aa' }}
      >
        <div className="text-5xl animate-bounce-soft">🔥</div>
        <div>
          <p className="text-3xl font-bold text-orange-600 tracking-tight">{streak} day streak!</p>
          <p className="text-orange-400 text-sm font-medium mt-0.5">Keep logging every day to maintain it</p>
        </div>
      </div>

      {/* Mood selector */}
      <div className="card-flat p-6">
        <h2 className="font-bold text-gray-800 mb-4 tracking-tight">How are you feeling today?</h2>
        <div className="grid grid-cols-2 gap-3">
          {MOODS.map(m => (
            <button
              key={m.value}
              onClick={() => { setSelected(m.value); setSaved(false); }}
              className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                selected === m.value
                  ? `${m.border} ${m.light} scale-[1.02] shadow-md`
                  : 'border-gray-100 bg-gray-50 hover:border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${m.gradient} flex items-center justify-center text-2xl shadow-sm`}>
                {m.emoji}
              </div>
              <div>
                <p className={`text-sm font-bold ${selected === m.value ? m.text : 'text-gray-700'}`}>{m.label}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4">
          <label className="block text-sm font-bold text-gray-700 mb-2 tracking-tight">Add a note (optional)</label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            className="input resize-none text-sm"
            rows={3}
            placeholder="How was your day? What made you feel this way?"
            maxLength={500}
          />
        </div>

        <button
          onClick={handleSave}
          disabled={!selected || loading}
          className="btn-primary w-full mt-4 py-3"
        >
          {loading ? 'Saving...' : saved ? '✅ Saved! Update mood' : 'Save Today\'s Mood'}
        </button>
      </div>

      {/* Last 7 days */}
      <div className="card-flat p-5">
        <h2 className="font-bold text-gray-800 mb-4 tracking-tight">Last 7 Days</h2>
        <div className="flex gap-2 justify-between">
          {last7.map((day, i) => {
            const info = day.mood ? getMood(day.mood) : null;
            return (
              <div key={i} className="flex flex-col items-center gap-2 flex-1">
                <div className={`w-full aspect-square rounded-2xl flex items-center justify-center text-xl transition-all ${
                  info
                    ? `bg-gradient-to-br ${info.gradient} shadow-sm`
                    : 'bg-gray-100'
                }`}>
                  {info ? info.emoji : <span className="text-gray-300 text-xs">•</span>}
                </div>
                <p className="text-xs text-gray-400 font-medium">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Analytics */}
      {analytics && (
        <div className="card-flat p-5">
          <h2 className="font-bold text-gray-800 mb-4 tracking-tight">Mood Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            {MOODS.map(m => (
              <div key={m.value} className={`${m.light} rounded-2xl p-4 flex items-center gap-3 border ${m.border}`}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.gradient} flex items-center justify-center text-xl shadow-sm`}>
                  {m.emoji}
                </div>
                <div>
                  <p className={`text-2xl font-bold ${m.text}`}>{analytics[m.value] || 0}</p>
                  <p className="text-xs text-gray-500 font-medium">{m.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
