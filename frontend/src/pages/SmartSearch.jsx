import { useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Search, Sparkles, Image, Video, FileText, Mic } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MOOD_EMOJI = { happy:'😊',sad:'😢',excited:'🤩',peaceful:'😌',nostalgic:'🥹',grateful:'🙏',inspired:'✨',reflective:'🤔' };
const SUGGESTIONS = [
  'Show my happiest memories',
  'Photos from 2024',
  'Peaceful moments',
  'Excited memories',
  'Videos from January',
  'Grateful notes',
];

export default function SmartSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await axios.get(`/api/search?q=${encodeURIComponent(q)}`);
      setResults(data.memories);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center py-4">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          AI-Powered Smart Search
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Find Your Memories</h1>
        <p className="text-gray-500 mt-2">Search naturally — "happiest memories from 2024" or "peaceful photos"</p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          className="w-full pl-12 pr-24 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-primary-500 transition-colors shadow-sm"
          placeholder="Try: 'happiest memories from 2024'..."
        />
        <button
          onClick={() => handleSearch()}
          disabled={loading}
          className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary px-5 py-2 rounded-xl"
        >
          {loading ? <LoadingSpinner size="sm" /> : 'Search'}
        </button>
      </div>

      {/* Suggestions */}
      {!searched && (
        <div>
          <p className="text-sm text-gray-500 mb-3 font-medium">Try searching for:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => { setQuery(s); handleSearch(s); }}
                className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-all shadow-sm"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : searched && results.length === 0 ? (
        <div className="text-center py-16 card">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-700">No memories found</h3>
          <p className="text-gray-500 text-sm mt-1">Try a different search like "happy photos" or "2024 memories"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {results.map(memory => (
            <div key={memory._id} className="card hover:shadow-md transition-shadow group">
              {memory.type === 'image' && (
                <div className="aspect-video overflow-hidden">
                  <img src={memory.content} alt={memory.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
              )}
              {memory.type === 'video' && (
                <div className="aspect-video bg-gray-900 flex items-center justify-center">
                  <Video className="w-8 h-8 text-white opacity-70" />
                </div>
              )}
              {memory.type === 'text' && (
                <div className="bg-gradient-to-br from-primary-50 to-purple-50 p-5 min-h-[100px]">
                  <FileText className="w-5 h-5 text-primary-400 mb-2" />
                  <p className="text-gray-700 text-sm line-clamp-3">{memory.content}</p>
                </div>
              )}
              <div className="p-4">
                {memory.title && <p className="font-semibold text-gray-900 truncate">{memory.title}</p>}
                <p className="text-sm text-gray-500 mt-0.5">{format(new Date(memory.date), 'MMMM d, yyyy')}</p>
                {memory.mood && <span className="text-lg mt-1 inline-block">{MOOD_EMOJI[memory.mood]}</span>}
                {memory.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {memory.tags.slice(0, 3).map(t => (
                      <span key={t} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">#{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
