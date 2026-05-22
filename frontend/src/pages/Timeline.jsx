import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { Plus, Filter, Image, Video, FileText, Trash2, Search, X, Sparkles } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MOODS = ['happy','sad','excited','peaceful','nostalgic','grateful','inspired','reflective'];
const MOOD_EMOJI = { happy:'😊',sad:'😢',excited:'🤩',peaceful:'😌',nostalgic:'🥹',grateful:'🙏',inspired:'✨',reflective:'🤔' };
const MOOD_GRADIENT = {
  happy:      'from-yellow-400 to-orange-400',
  sad:        'from-blue-400 to-indigo-400',
  excited:    'from-orange-400 to-red-400',
  peaceful:   'from-green-400 to-teal-400',
  nostalgic:  'from-purple-400 to-violet-400',
  grateful:   'from-pink-400 to-rose-400',
  inspired:   'from-red-400 to-pink-400',
  reflective: 'from-gray-400 to-slate-400',
};

function MemoryCard({ memory, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Delete this memory?')) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/memories/${memory._id}`);
      onDelete(memory._id);
    } catch {
      alert('Failed to delete');
      setDeleting(false);
    }
  };

  return (
    <div
      className="bg-white rounded-3xl overflow-hidden transition-all duration-300 group animate-fade-in"
      style={{
        border: '1px solid rgba(0,0,0,0.06)',
        boxShadow: '0 2px 20px rgba(0,0,0,0.06)',
      }}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      {/* Media */}
      {memory.type === 'image' && (
        <div className="aspect-video overflow-hidden bg-gray-100 relative">
          <img
            src={memory.content}
            alt={memory.title || 'Memory'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {memory.mood && (
            <div className={`absolute top-3 left-3 bg-gradient-to-r ${MOOD_GRADIENT[memory.mood]} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}>
              {MOOD_EMOJI[memory.mood]} {memory.mood}
            </div>
          )}
        </div>
      )}

      {memory.type === 'video' && (
        <div className="aspect-video overflow-hidden bg-gray-900 relative">
          {memory.thumbnail
            ? <img src={memory.thumbnail} alt="" className="w-full h-full object-cover" />
            : null
          }
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
              <Video className="w-6 h-6 text-white ml-0.5" />
            </div>
          </div>
          {memory.mood && (
            <div className={`absolute top-3 left-3 bg-gradient-to-r ${MOOD_GRADIENT[memory.mood]} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}>
              {MOOD_EMOJI[memory.mood]} {memory.mood}
            </div>
          )}
        </div>
      )}

      {memory.type === 'text' && (
        <div
          className="p-6 min-h-[130px] flex flex-col justify-between relative"
          style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)' }}
        >
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <p className="text-gray-700 text-sm leading-relaxed line-clamp-4 flex-1">{memory.content}</p>
          </div>
          {memory.mood && (
            <div className={`mt-3 self-start bg-gradient-to-r ${MOOD_GRADIENT[memory.mood]} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}>
              {MOOD_EMOJI[memory.mood]} {memory.mood}
            </div>
          )}
        </div>
      )}

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {memory.title && (
              <h3 className="font-bold text-gray-900 text-sm truncate tracking-tight">{memory.title}</h3>
            )}
            <p className="text-xs text-gray-400 mt-0.5 font-medium">
              {format(new Date(memory.date), 'MMM d, yyyy')}
            </p>
          </div>
          {showDelete && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-gray-300 hover:text-red-400 transition-colors p-1.5 rounded-xl hover:bg-red-50 shrink-0"
            >
              {deleting ? <LoadingSpinner size="sm" /> : <Trash2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {memory.description && (
          <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">{memory.description}</p>
        )}

        {(memory.tags?.length > 0 || memory.aiTags?.length > 0) && (
          <div className="flex flex-wrap gap-1 mt-3">
            {[...(memory.tags || [])].slice(0, 3).map(tag => (
              <span key={tag} className="tag text-xs">#{tag}</span>
            ))}
            {memory.tags?.length > 3 && (
              <span className="text-xs text-gray-400 font-medium">+{memory.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Timeline() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', mood: '', search: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, hasMore: false });
  const [stats, setStats] = useState(null);

  const fetchMemories = useCallback(async (page = 1, replace = true) => {
    try {
      const params = { page, limit: 12 };
      if (filters.type) params.type = filters.type;
      if (filters.mood) params.mood = filters.mood;
      const { data } = await axios.get('/api/memories', { params });
      setMemories(prev => replace ? data.memories : [...prev, ...data.memories]);
      setPagination(data.pagination);
    } catch {}
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    setLoading(true);
    fetchMemories(1, true);
    axios.get('/api/memories/stats').then(({ data }) => setStats(data)).catch(() => {});
  }, [fetchMemories]);

  const handleDelete = id => {
    setMemories(prev => prev.filter(m => m._id !== id));
    if (stats) setStats(prev => ({ ...prev, total: Math.max(0, (prev.total || 1) - 1) }));
  };

  const displayed = filters.search
    ? memories.filter(m =>
        m.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
        m.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
        m.tags?.some(t => t.includes(filters.search.toLowerCase()))
      )
    : memories;

  const hasFilters = filters.type || filters.mood || filters.search;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="section-header">Your Timeline</h1>
          {stats && (
            <p className="text-sm text-gray-400 mt-1 font-medium">
              {stats.total} {stats.total === 1 ? 'memory' : 'memories'} captured ✨
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn text-sm gap-2 ${showFilters || hasFilters ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Filter className="w-4 h-4" />
            {hasFilters ? 'Filtering' : 'Filter'}
            {hasFilters && <span className="w-2 h-2 bg-white rounded-full" />}
          </button>
          <Link to="/upload" className="btn-primary text-sm gap-2">
            <Plus className="w-4 h-4" />
            Add Memory
          </Link>
        </div>
      </div>

      {/* Stats bar */}
      {stats && stats.total > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Photos', count: stats.byType?.image || 0, emoji: '📷', gradient: 'from-blue-500 to-cyan-500' },
            { label: 'Videos', count: stats.byType?.video || 0, emoji: '🎥', gradient: 'from-purple-500 to-violet-500' },
            { label: 'Notes',  count: stats.byType?.text  || 0, emoji: '📝', gradient: 'from-emerald-500 to-teal-500' },
          ].map(s => (
            <div key={s.label} className="card-flat p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${s.gradient} flex items-center justify-center text-lg`}>
                {s.emoji}
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900 leading-none">{s.count}</p>
                <p className="text-xs text-gray-400 font-medium mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <div className="card-flat p-4 animate-slide-up">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search memories..."
                value={filters.search}
                onChange={e => setFilters({ ...filters, search: e.target.value })}
                className="input text-sm pl-10"
              />
            </div>
            <select
              value={filters.type}
              onChange={e => setFilters({ ...filters, type: e.target.value })}
              className="input text-sm"
            >
              <option value="">All Types</option>
              <option value="image">📷 Photos</option>
              <option value="video">🎥 Videos</option>
              <option value="text">📝 Notes</option>
            </select>
            <select
              value={filters.mood}
              onChange={e => setFilters({ ...filters, mood: e.target.value })}
              className="input text-sm"
            >
              <option value="">All Moods</option>
              {MOODS.map(m => <option key={m} value={m}>{MOOD_EMOJI[m]} {m}</option>)}
            </select>
          </div>
          {hasFilters && (
            <button
              onClick={() => setFilters({ type: '', mood: '', search: '' })}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 mt-3 font-medium transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-gray-400 font-medium">Loading your memories...</p>
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-24 card-flat">
          <div
            className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-5"
            style={{ opacity: 0.8 }}
          >
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 tracking-tight">No memories yet</h3>
          <p className="text-gray-400 text-sm mt-2 max-w-xs mx-auto">
            {hasFilters ? 'No memories match your filters.' : 'Start capturing your beautiful moments!'}
          </p>
          {!hasFilters && (
            <Link to="/upload" className="btn-primary mt-6 inline-flex gap-2">
              <Plus className="w-4 h-4" />
              Add your first memory
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {displayed.map(memory => (
              <MemoryCard key={memory._id} memory={memory} onDelete={handleDelete} />
            ))}
          </div>
          {pagination.hasMore && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => fetchMemories(pagination.current + 1, false)}
                className="btn-secondary px-8"
              >
                Load more memories
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
