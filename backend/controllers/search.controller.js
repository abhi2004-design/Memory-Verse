import Memory from '../models/Memory.js';

export const smartSearch = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ memories: [] });

    const query = q.toLowerCase();
    const userId = req.user.id;

    // Parse natural language queries
    const moodKeywords = {
      happy: ['happy', 'happiness', 'joy', 'joyful', 'great', 'best'],
      sad: ['sad', 'sadness', 'unhappy', 'bad', 'worst', 'cry'],
      excited: ['excited', 'excitement', 'amazing', 'awesome', 'thrilled'],
      peaceful: ['peaceful', 'calm', 'relaxed', 'serene', 'quiet'],
      nostalgic: ['nostalgic', 'nostalgia', 'miss', 'old', 'remember'],
      grateful: ['grateful', 'gratitude', 'thankful', 'blessed'],
      inspired: ['inspired', 'inspiration', 'motivated', 'creative'],
      reflective: ['reflective', 'thinking', 'thoughtful', 'deep'],
    };

    const typeKeywords = {
      image: ['photo', 'image', 'picture', 'pic'],
      video: ['video', 'clip', 'recording', 'film'],
      text: ['note', 'text', 'write', 'journal', 'written'],
    };

    const yearMatch = query.match(/\b(20\d{2})\b/);
    const monthNames = ['january','february','march','april','may','june','july','august','september','october','november','december'];
    const monthMatch = monthNames.findIndex(m => query.includes(m));

    let filter = { user: userId };

    // Detect mood
    for (const [mood, keywords] of Object.entries(moodKeywords)) {
      if (keywords.some(k => query.includes(k))) {
        filter.mood = mood;
        break;
      }
    }

    // Detect type
    for (const [type, keywords] of Object.entries(typeKeywords)) {
      if (keywords.some(k => query.includes(k))) {
        filter.type = type;
        break;
      }
    }

    // Detect year
    if (yearMatch) {
      const year = parseInt(yearMatch[1]);
      filter.date = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      };
    }

    // Detect month
    if (monthMatch !== -1 && !yearMatch) {
      const now = new Date();
      filter.date = {
        $gte: new Date(`${now.getFullYear()}-${String(monthMatch + 1).padStart(2, '0')}-01`),
        $lte: new Date(`${now.getFullYear()}-${String(monthMatch + 1).padStart(2, '0')}-31`)
      };
    }

    let memories = await Memory.find(filter).sort({ date: -1 }).limit(20);

    // Also do text search on title, description, tags
    if (memories.length === 0 || Object.keys(filter).length === 1) {
      memories = await Memory.find({
        user: userId,
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { tags: { $in: [new RegExp(q, 'i')] } }
        ]
      }).sort({ date: -1 }).limit(20);
    }

    res.json({ memories, query: q });
  } catch (error) {
    next(error);
  }
};
