import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { Video, FileText, Send } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const EMOJIS = ['❤️', '😂', '😢', '😮', '👏', '🔥'];
const MOOD_EMOJI = { happy:'😊',sad:'😢',excited:'🤩',peaceful:'😌',nostalgic:'🥹',grateful:'🙏',inspired:'✨',reflective:'🤔' };

export default function SharedMemory() {
  const { token } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchShared(); }, [token]);

  const fetchShared = async () => {
    try {
      const { data: res } = await axios.get(`/api/social/shared/${token}`);
      setData(res);
    } catch {
      setError('This memory is private or no longer shared.');
    }
    setLoading(false);
  };

  const handleReact = async (emoji) => {
    if (!user) return alert('Please login to react!');
    try {
      await axios.post('/api/social/react', { emoji, token });
      fetchShared();
    } catch {}
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login to comment!');
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await axios.post('/api/social/comment', { text: comment, token });
      setComment('');
      fetchShared();
    } catch {}
    setSubmitting(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-gray-900">Memory Not Found</h2>
        <p className="text-gray-500 mt-2">{error}</p>
      </div>
    </div>
  );

  const { memory, comments, reactionCounts } = data;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-1.5 text-sm text-gray-600 shadow-sm mb-4">
            <div className="w-6 h-6 bg-gradient-to-br from-primary-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {memory.user?.username?.[0]?.toUpperCase()}
            </div>
            Shared by <strong>{memory.user?.username}</strong>
          </div>
        </div>

        {/* Memory card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {memory.type === 'image' && (
            <img src={memory.content} alt={memory.title} className="w-full max-h-96 object-cover" />
          )}
          {memory.type === 'video' && (
            <video src={memory.content} controls className="w-full max-h-96" />
          )}
          {memory.type === 'text' && (
            <div className="bg-gradient-to-br from-primary-50 to-blue-50 p-8">
              <FileText className="w-6 h-6 text-primary-400 mb-3" />
              <p className="text-gray-700 leading-relaxed text-lg">{memory.content}</p>
            </div>
          )}

          <div className="p-5">
            {memory.title && <h1 className="text-xl font-bold text-gray-900">{memory.title}</h1>}
            <p className="text-sm text-gray-400 mt-1">{format(new Date(memory.date), 'MMMM d, yyyy')}</p>
            {memory.mood && <span className="text-lg mt-2 inline-block">{MOOD_EMOJI[memory.mood]} <span className="text-sm text-gray-500 capitalize">{memory.mood}</span></span>}
            {memory.description && <p className="text-gray-600 mt-3 leading-relaxed">{memory.description}</p>}
            {memory.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {memory.tags.map(t => <span key={t} className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">#{t}</span>)}
              </div>
            )}
          </div>
        </div>

        {/* Reactions */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Reactions</p>
          <div className="flex flex-wrap gap-2">
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-full text-sm transition-colors border border-gray-200"
              >
                <span>{emoji}</span>
                {reactionCounts[emoji] && <span className="font-semibold text-gray-700">{reactionCounts[emoji]}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <p className="text-sm font-semibold text-gray-700 mb-4">Comments ({comments.length})</p>

          {user && (
            <form onSubmit={handleComment} className="flex gap-3 mb-5">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mt-1">
                {user.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 px-4 py-2.5 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 bg-gray-50 focus:bg-white text-sm transition-colors"
                  maxLength={500}
                />
                <button type="submit" disabled={submitting || !comment.trim()} className="p-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {!user && (
            <div className="text-center py-4 bg-gray-50 rounded-xl mb-4">
              <p className="text-sm text-gray-500">
                <a href="/login" className="text-primary-600 font-medium hover:underline">Login</a> to leave a comment or reaction
              </p>
            </div>
          )}

          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-4">No comments yet. Be the first!</p>
            ) : (
              comments.map(c => (
                <div key={c._id} className="flex gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {c.user?.username?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-xl px-4 py-3">
                      <p className="text-xs font-semibold text-gray-700">{c.user?.username}</p>
                      <p className="text-sm text-gray-600 mt-0.5">{c.text}</p>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 ml-2">{format(new Date(c.createdAt), 'MMM d, h:mm a')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
