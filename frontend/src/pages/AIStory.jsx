import { useState } from 'react';
import axios from 'axios';
import { Sparkles, BookOpen, RefreshCw, Copy, Check } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const THEMES = [
  { value: 'My Journey', emoji: '🗺️' },
  { value: 'College Life', emoji: '🎓' },
  { value: 'Travel Adventures', emoji: '✈️' },
  { value: 'Family Memories', emoji: '👨‍👩‍👧' },
  { value: 'Growth & Change', emoji: '🌱' },
  { value: 'Happy Moments', emoji: '😊' },
  { value: 'Year in Review', emoji: '📅' },
  { value: 'Friendship', emoji: '🤝' },
];

export default function AIStory() {
  const [theme, setTheme] = useState('My Journey');
  const [year, setYear] = useState('');
  const [story, setStory] = useState('');
  const [memoriesUsed, setMemoriesUsed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const generateStory = async () => {
    setError('');
    setLoading(true);
    try {
      const params = { theme };
      if (year) params.year = year;
      const { data } = await axios.get('/api/ai/story', { params });
      setStory(data.story);
      setMemoriesUsed(data.memoriesUsed);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate story. Add more memories first!');
    }
    setLoading(false);
  };

  const copyStory = () => {
    navigator.clipboard.writeText(story);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center py-4">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          AI-Powered Story Generator
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Your Memory Story</h1>
        <p className="text-gray-500 mt-2">Let AI weave your memories into a beautiful personal story</p>
      </div>

      {/* Config */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Choose a Theme</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {THEMES.map(t => (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border-2 ${
                  theme === t.value
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-100 text-gray-600 hover:border-gray-200 bg-gray-50'
                }`}
              >
                <span>{t.emoji}</span>
                <span className="truncate">{t.value}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Year (optional)</label>
          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-purple-500 bg-gray-50"
          >
            <option value="">All years</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <button
          onClick={generateStory}
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 shadow-lg shadow-purple-200 flex items-center justify-center gap-2"
        >
          {loading ? (
            <><LoadingSpinner size="sm" /> Generating your story...</>
          ) : (
            <><Sparkles className="w-5 h-5" /> Generate My Story</>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Story output */}
      {story && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-600" />
              <h2 className="font-semibold text-gray-900">{theme}</h2>
              {year && <span className="text-sm text-gray-400">• {year}</span>}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">{memoriesUsed} memories used</span>
              <button
                onClick={generateStory}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Regenerate"
              >
                <RefreshCw className="w-4 h-4 text-gray-500" />
              </button>
              <button
                onClick={copyStory}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Copy"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-500" />}
              </button>
            </div>
          </div>

          <div className="prose prose-sm max-w-none">
            {story.split('\n\n').map((para, i) => (
              <p key={i} className="text-gray-700 leading-relaxed mb-4 last:mb-0">{para}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
