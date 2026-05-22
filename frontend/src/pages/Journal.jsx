import { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Heart, Star, ChevronLeft, ChevronRight } from 'lucide-react';

const PROMPTS = {
  journal: [
    "What happened today?",
    "How did you spend your time?",
    "What challenged you today?",
    "What did you learn today?",
  ],
  gratitude: [
    "One thing I'm grateful for today...",
    "Someone who made my day better...",
    "A small moment that made me smile...",
    "Something I take for granted but shouldn't...",
  ],
  reflection: [
    "What could I have done better?",
    "What made me proud today?",
    "What will I do differently tomorrow?",
    "What is one goal I'm working towards?",
  ]
};

export default function Journal() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [form, setForm] = useState({ journal: '', gratitude: '', reflection: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('journal');
  const [promptIndex, setPromptIndex] = useState(0);

  useEffect(() => {
    fetchJournal();
  }, [date]);

  const fetchJournal = async () => {
    try {
      const { data } = await axios.get(`/api/journals/${date}`);
      if (data.journal) {
        setForm({
          journal: data.journal.journal || '',
          gratitude: data.journal.gratitude || '',
          reflection: data.journal.reflection || '',
        });
      } else {
        setForm({ journal: '', gratitude: '', reflection: '' });
      }
      setSaved(false);
    } catch {}
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.post('/api/journals', { date, ...form });
      setSaved(true);
    } catch {}
    setSaving(false);
  };

  const changeDate = (days) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    const newDate = d.toISOString().split('T')[0];
    if (newDate <= today) setDate(newDate);
  };

  const tabs = [
    { key: 'journal', label: 'Journal', icon: BookOpen, color: 'primary' },
    { key: 'gratitude', label: 'Gratitude', icon: Heart, color: 'pink' },
    { key: 'reflection', label: 'Reflection', icon: Star, color: 'yellow' },
  ];

  const prompt = PROMPTS[activeTab][promptIndex % PROMPTS[activeTab].length];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Daily Journal</h1>
        <p className="text-gray-500 mt-1">Write your thoughts, gratitude, and reflections</p>
      </div>

      {/* Date navigator */}
      <div className="card p-4 flex items-center justify-between">
        <button onClick={() => changeDate(-1)} className="p-2 hover:bg-gray-100 rounded-lg">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-semibold text-gray-900">
            {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          {date === today && <span className="text-xs text-primary-600 font-medium">Today</span>}
        </div>
        <button
          onClick={() => changeDate(1)}
          disabled={date >= today}
          className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setActiveTab(key); setPromptIndex(0); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-1 justify-center ${
              activeTab === key
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Writing area */}
      <div className="card p-6">
        {/* Prompt */}
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-gray-500 italic">💡 {prompt}</p>
          <button
            onClick={() => setPromptIndex(i => i + 1)}
            className="text-xs text-primary-600 hover:underline"
          >
            New prompt
          </button>
        </div>

        <textarea
          value={form[activeTab]}
          onChange={e => { setForm({ ...form, [activeTab]: e.target.value }); setSaved(false); }}
          className="input resize-none w-full"
          rows={10}
          placeholder={`Start writing your ${activeTab}...`}
          maxLength={activeTab === 'journal' ? 5000 : 1000}
        />

        <div className="flex items-center justify-between mt-3">
          <p className="text-xs text-gray-400">
            {form[activeTab].length} / {activeTab === 'journal' ? 5000 : 1000} characters
          </p>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? 'Saving...' : saved ? '✅ Saved!' : 'Save Entry'}
          </button>
        </div>
      </div>

      {/* All three previews */}
      {(form.journal || form.gratitude || form.reflection) && (
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Today's Entry Summary</h2>
          {form.journal && (
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs font-medium text-blue-600 mb-1">📓 Journal</p>
              <p className="text-sm text-gray-700 line-clamp-3">{form.journal}</p>
            </div>
          )}
          {form.gratitude && (
            <div className="bg-pink-50 rounded-lg p-3">
              <p className="text-xs font-medium text-pink-600 mb-1">❤️ Gratitude</p>
              <p className="text-sm text-gray-700 line-clamp-3">{form.gratitude}</p>
            </div>
          )}
          {form.reflection && (
            <div className="bg-yellow-50 rounded-lg p-3">
              <p className="text-xs font-medium text-yellow-600 mb-1">⭐ Reflection</p>
              <p className="text-sm text-gray-700 line-clamp-3">{form.reflection}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
