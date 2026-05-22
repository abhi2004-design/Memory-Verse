import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Clock, Image, Video, FileText } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MOOD_EMOJI = {
  happy: '😊', sad: '😢', excited: '🤩', peaceful: '😌',
  nostalgic: '🥹', grateful: '🙏', inspired: '✨', reflective: '🤔'
};

export default function OnThisDay() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const today = new Date();

  useEffect(() => {
    fetchOnThisDay();
  }, []);

  const fetchOnThisDay = async () => {
    try {
      const { data } = await axios.get('/api/journals/on-this-day');
      setMemories(data.memories || []);
    } catch {}
    setLoading(false);
  };

  const groupedByYear = memories.reduce((acc, m) => {
    const year = new Date(m.date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(m);
    return acc;
  }, {});

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">On This Day</h1>
        <p className="text-gray-500 mt-1">
          Memories from {today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} in previous years
        </p>
      </div>

      {/* Today's date display */}
      <div className="bg-gradient-to-r from-primary-500 to-blue-500 rounded-2xl p-6 text-white text-center">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-80" />
        <p className="text-4xl font-bold">{today.getDate()}</p>
        <p className="text-lg opacity-90">{today.toLocaleDateString('en-US', { month: 'long' })}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : memories.length === 0 ? (
        <div className="card p-10 text-center">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-700">No memories yet</h3>
          <p className="text-gray-500 text-sm mt-1">
            Keep adding memories and they'll show up here on this date next year!
          </p>
        </div>
      ) : (
        Object.entries(groupedByYear)
          .sort(([a], [b]) => b - a)
          .map(([year, mems]) => (
            <div key={year}>
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-primary-100 text-primary-700 font-bold px-3 py-1 rounded-full text-sm">
                  {today.getFullYear() - parseInt(year)} year{today.getFullYear() - parseInt(year) !== 1 ? 's' : ''} ago — {year}
                </div>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <div className="space-y-3">
                {mems.map(memory => (
                  <div key={memory._id} className="card overflow-hidden flex">
                    {/* Thumbnail */}
                    <div className="w-24 h-24 shrink-0 bg-gray-100">
                      {memory.type === 'image' && (
                        <img src={memory.content} alt="" className="w-full h-full object-cover" />
                      )}
                      {memory.type === 'video' && (
                        <div className="w-full h-full flex items-center justify-center bg-gray-800">
                          <Video className="w-6 h-6 text-white" />
                        </div>
                      )}
                      {memory.type === 'text' && (
                        <div className="w-full h-full flex items-center justify-center bg-primary-50">
                          <FileText className="w-6 h-6 text-primary-400" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="p-3 flex-1 min-w-0">
                      {memory.title && (
                        <p className="font-semibold text-gray-900 text-sm truncate">{memory.title}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-0.5">
                        {format(new Date(memory.date), 'MMMM d, yyyy')}
                      </p>
                      {memory.description && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{memory.description}</p>
                      )}
                      {memory.mood && (
                        <span className="text-sm mt-1 inline-block">{MOOD_EMOJI[memory.mood]}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
      )}
    </div>
  );
}
