import { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, Camera, Video, FileText, Smile, Calendar } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MOOD_COLORS = { good: '#22c55e', moderate: '#eab308', bad: '#ef4444', hectic: '#3b82f6' };
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function HeatmapCell({ data, date }) {
  const [tooltip, setTooltip] = useState(false);
  let bg = '#f3f4f6';
  if (data) {
    if (data.color) {
      const colors = { red: '#fca5a5', yellow: '#fde68a', green: '#86efac', blue: '#93c5fd' };
      bg = colors[data.color] || '#86efac';
    } else if (data.memoryCount > 0) {
      bg = data.memoryCount >= 3 ? '#0284c7' : data.memoryCount === 2 ? '#38bdf8' : '#bae6fd';
    }
  }

  return (
    <div className="relative" onMouseEnter={() => setTooltip(true)} onMouseLeave={() => setTooltip(false)}>
      <div
        className="w-3 h-3 rounded-sm cursor-pointer transition-transform hover:scale-125"
        style={{ backgroundColor: bg }}
      />
      {tooltip && data && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs rounded-lg px-2 py-1.5 whitespace-nowrap z-10 shadow-xl">
          <p className="font-medium">{date}</p>
          {data.memoryCount > 0 && <p>{data.memoryCount} memories</p>}
          {data.mood && <p>Mood: {data.mood}</p>}
        </div>
      )}
    </div>
  );
}

export default function Analytics() {
  const [heatmap, setHeatmap] = useState({});
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => { fetchData(); }, [year]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [heatRes, insightRes] = await Promise.all([
        axios.get(`/api/analytics/heatmap?year=${year}`),
        axios.get('/api/analytics/insights')
      ]);
      setHeatmap(heatRes.data.heatmap);
      setInsights(insightRes.data);
    } catch {}
    setLoading(false);
  };

  // Build calendar grid
  const buildCalendar = () => {
    const weeks = [];
    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);

    // Start from Sunday of the first week
    const start = new Date(startDate);
    start.setDate(start.getDate() - start.getDay());

    let current = new Date(start);
    let week = [];

    while (current <= endDate || week.length > 0) {
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
      const dateStr = current.toISOString().split('T')[0];
      const inYear = current.getFullYear() === year;
      week.push({ date: dateStr, data: inYear ? heatmap[dateStr] || null : null, inYear });
      current.setDate(current.getDate() + 1);
      if (current > endDate && week.length === 7) {
        weeks.push(week);
        break;
      }
    }
    if (week.length > 0 && week.length < 7) {
      while (week.length < 7) week.push({ date: null, data: null, inYear: false });
      weeks.push(week);
    }
    return weeks;
  };

  const weeks = buildCalendar();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics & Insights</h1>
        <p className="text-gray-500 mt-1">Your emotional journey and memory patterns</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          {/* Stats cards */}
          {insights && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Memories', value: insights.totalMemories, icon: Camera, color: 'primary' },
                { label: 'Photos', value: insights.photoCount, icon: Camera, color: 'blue' },
                { label: 'Videos', value: insights.videoCount, icon: Video, color: 'purple' },
                { label: 'Notes', value: insights.noteCount, icon: FileText, color: 'green' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card p-4 text-center">
                  <div className={`w-10 h-10 bg-${color}-100 rounded-xl flex items-center justify-center mx-auto mb-2`}>
                    <Icon className={`w-5 h-5 text-${color}-600`} />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Insights */}
          {insights?.insights?.length > 0 && (
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary-600" />
                <h2 className="font-semibold text-gray-900">Your Personal Insights</h2>
              </div>
              <div className="space-y-3">
                {insights.insights.map((insight, i) => (
                  <div key={i} className="flex items-center gap-3 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-3">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm text-lg">
                      {insight.split(' ')[0]}
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{insight.substring(insight.indexOf(' ') + 1)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Heatmap */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-600" />
                <h2 className="font-semibold text-gray-900">Activity Heatmap</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setYear(y => y - 1)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600">‹</button>
                <span className="font-semibold text-gray-800">{year}</span>
                <button onClick={() => setYear(y => y + 1)} disabled={year >= new Date().getFullYear()} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 disabled:opacity-30">›</button>
              </div>
            </div>

            {/* Day labels */}
            <div className="flex gap-1 mb-2 ml-8">
              {MONTHS.map(m => <div key={m} className="text-xs text-gray-400 flex-1 text-center">{m}</div>)}
            </div>

            <div className="overflow-x-auto">
              <div className="flex gap-1">
                {/* Day of week labels */}
                <div className="flex flex-col gap-1 mr-1">
                  {DAYS.map(d => (
                    <div key={d} className="text-xs text-gray-400 h-3 flex items-center w-6">{d[0]}</div>
                  ))}
                </div>

                {/* Weeks */}
                {weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1">
                    {week.map((day, di) => (
                      <div key={di}>
                        {day.inYear && day.date ? (
                          <HeatmapCell data={day.data} date={day.date} />
                        ) : (
                          <div className="w-3 h-3" />
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 flex-wrap">
              <span className="text-xs text-gray-500">Mood:</span>
              {[['green','Good'],['yellow','Moderate'],['red','Bad'],['blue','Hectic']].map(([c,l]) => (
                <div key={c} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: { green:'#86efac',yellow:'#fde68a',red:'#fca5a5',blue:'#93c5fd' }[c] }} />
                  <span className="text-xs text-gray-500">{l}</span>
                </div>
              ))}
              <span className="text-xs text-gray-500 ml-2">Memories:</span>
              {[['#bae6fd','1'],['#38bdf8','2'],['#0284c7','3+']].map(([c,l]) => (
                <div key={l} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} />
                  <span className="text-xs text-gray-500">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
