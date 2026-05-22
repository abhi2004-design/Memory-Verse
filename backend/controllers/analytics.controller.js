import Memory from '../models/Memory.js';
import Mood from '../models/Mood.js';

export const getHeatmap = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const [memories, moods] = await Promise.all([
      Memory.find({
        user: userId,
        date: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) }
      }).select('date type mood'),
      Mood.find({
        user: userId,
        date: { $regex: `^${year}` }
      }).select('date mood color')
    ]);

    // Build heatmap data: date -> { memoryCount, mood, color }
    const heatmap = {};

    memories.forEach(m => {
      const d = new Date(m.date).toISOString().split('T')[0];
      if (!heatmap[d]) heatmap[d] = { memoryCount: 0, mood: null, color: null };
      heatmap[d].memoryCount++;
      if (m.mood) heatmap[d].mood = m.mood;
    });

    moods.forEach(m => {
      if (!heatmap[m.date]) heatmap[m.date] = { memoryCount: 0, mood: null, color: null };
      heatmap[m.date].mood = m.mood;
      heatmap[m.date].color = m.color;
    });

    res.json({ heatmap, year });
  } catch (error) {
    next(error);
  }
};

export const getInsights = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [memories, moods] = await Promise.all([
      Memory.find({ user: userId }),
      Mood.find({ user: userId })
    ]);

    // Best month
    const monthCounts = {};
    memories.forEach(m => {
      const month = new Date(m.date).getMonth();
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });
    const bestMonthIndex = Object.entries(monthCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const bestMonth = bestMonthIndex !== undefined ? monthNames[bestMonthIndex] : null;

    // Happiest month (most good moods)
    const happyByMonth = {};
    moods.filter(m => m.mood === 'good').forEach(m => {
      const month = new Date(m.date + 'T00:00:00').getMonth();
      happyByMonth[month] = (happyByMonth[month] || 0) + 1;
    });
    const happiestMonthIndex = Object.entries(happyByMonth).sort((a, b) => b[1] - a[1])[0]?.[0];
    const happiestMonth = happiestMonthIndex !== undefined ? monthNames[happiestMonthIndex] : null;

    // Most common mood
    const moodCounts = {};
    moods.forEach(m => { moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1; });
    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

    // Total stats
    const totalMemories = memories.length;
    const totalMoodDays = moods.length;
    const photoCount = memories.filter(m => m.type === 'image').length;
    const videoCount = memories.filter(m => m.type === 'video').length;
    const noteCount = memories.filter(m => m.type === 'text').length;

    res.json({
      bestMonth,
      happiestMonth,
      topMood,
      totalMemories,
      totalMoodDays,
      photoCount,
      videoCount,
      noteCount,
      insights: [
        bestMonth ? `📅 ${bestMonth} is your most active memory month` : null,
        happiestMonth ? `😊 ${happiestMonth} is your happiest month` : null,
        topMood ? `💭 Your most common mood is "${topMood}"` : null,
        totalMemories > 0 ? `📸 You have captured ${totalMemories} memories so far` : null,
      ].filter(Boolean)
    });
  } catch (error) {
    next(error);
  }
};
