import Mood from '../models/Mood.js';

const MOOD_COLORS = {
  bad: 'red',
  moderate: 'yellow',
  good: 'green',
  hectic: 'blue'
};

export const saveMood = async (req, res, next) => {
  try {
    const { date, mood, note } = req.body;
    const color = MOOD_COLORS[mood];

    const existing = await Mood.findOne({ user: req.user.id, date });
    if (existing) {
      existing.mood = mood;
      existing.color = color;
      existing.note = note || '';
      await existing.save();
      return res.json({ message: 'Mood updated', mood: existing });
    }

    const newMood = await Mood.create({
      user: req.user.id,
      date,
      mood,
      color,
      note: note || ''
    });

    res.status(201).json({ message: 'Mood saved', mood: newMood });
  } catch (error) {
    next(error);
  }
};

export const getMoods = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const filter = { user: req.user.id };

    if (month && year) {
      filter.date = { $regex: `^${year}-${month.padStart(2, '0')}` };
    }

    const moods = await Mood.find(filter).sort({ date: -1 });
    res.json({ moods });
  } catch (error) {
    next(error);
  }
};

export const getStreak = async (req, res, next) => {
  try {
    const moods = await Mood.find({ user: req.user.id }).sort({ date: -1 });

    if (moods.length === 0) return res.json({ streak: 0, totalDays: 0 });

    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    let checkDate = new Date(today);

    for (let i = 0; i < moods.length; i++) {
      const moodDate = moods[i].date;
      const expected = checkDate.toISOString().split('T')[0];
      if (moodDate === expected) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    res.json({ streak, totalDays: moods.length });
  } catch (error) {
    next(error);
  }
};

export const getMoodAnalytics = async (req, res, next) => {
  try {
    const moods = await Mood.find({ user: req.user.id });

    const byMood = { bad: 0, moderate: 0, good: 0, hectic: 0 };
    moods.forEach(m => { byMood[m.mood]++; });

    // Last 7 days
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const found = moods.find(m => m.date === dateStr);
      last7.push({ date: dateStr, mood: found?.mood || null, color: found?.color || null });
    }

    res.json({ byMood, last7, totalDays: moods.length });
  } catch (error) {
    next(error);
  }
};
