import Memory from '../models/Memory.js';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export const generateAITags = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    const prompt = memory.type === 'text'
      ? `Generate 5-8 relevant tags for this note: "${memory.content}". Return only comma-separated lowercase tags, nothing else.`
      : `Generate 5-8 relevant tags for a ${memory.type} memory with title "${memory.title || 'untitled'}" and description "${memory.description || 'no description'}". Return only comma-separated lowercase tags, nothing else.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 100,
      messages: [{ role: 'user', content: prompt }]
    });

    const tagsText = response.content[0].text.trim();
    const aiTags = tagsText.split(',').map(t => t.trim().toLowerCase()).filter(Boolean).slice(0, 8);

    memory.aiTags = aiTags;
    memory.tags = [...new Set([...memory.tags, ...aiTags])];
    await memory.save();

    res.json({ message: 'AI tags generated!', aiTags, allTags: memory.tags });
  } catch (error) { next(error); }
};

export const generateAICaption = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    const prompt = `Write a short, warm, personal caption (1-2 sentences, max 100 characters) for a memory. 
Type: ${memory.type}
Title: ${memory.title || 'untitled'}
Description: ${memory.description || 'none'}
Mood: ${memory.mood || 'none'}
Tags: ${memory.tags.join(', ') || 'none'}
Write only the caption, nothing else. Make it feel personal and heartfelt.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 150,
      messages: [{ role: 'user', content: prompt }]
    });

    const aiCaption = response.content[0].text.trim();
    memory.aiCaption = aiCaption;
    await memory.save();

    res.json({ message: 'AI caption generated!', aiCaption });
  } catch (error) { next(error); }
};

export const generateAIStory = async (req, res, next) => {
  try {
    const { theme, year } = req.query;
    const filter = { user: req.user.id };
    if (year) {
      filter.date = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      };
    }

    const memories = await Memory.find(filter).sort({ date: 1 }).limit(20);
    if (memories.length === 0) return res.status(400).json({ message: 'No memories found to create a story.' });

    const memorySummaries = memories.map(m =>
      `- ${new Date(m.date).toLocaleDateString()}: ${m.title || m.type} ${m.mood ? `(mood: ${m.mood})` : ''} ${m.description ? `- ${m.description.substring(0, 80)}` : ''}`
    ).join('\n');

    const prompt = `Based on these personal memories, write a beautiful, warm, personal story in 3-4 paragraphs. Make it feel like a heartfelt memoir entry. Theme: "${theme || 'My Journey'}".

Memories:
${memorySummaries}

Write a personal, emotional story that captures these moments. Use "you" to address the reader.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }]
    });

    const story = response.content[0].text.trim();
    res.json({ story, memoriesUsed: memories.length, theme: theme || 'My Journey' });
  } catch (error) { next(error); }
};

export const getDailyReflection = async (req, res, next) => {
  try {
    const questions = [
      "What made you smile today?",
      "What is one thing you're grateful for right now?",
      "What challenged you today, and what did you learn?",
      "Who made a positive impact on your day?",
      "What moment from today do you want to remember?",
      "What are you looking forward to tomorrow?",
      "What would you do differently today?",
      "What small win did you have today?",
      "How did you take care of yourself today?",
      "What emotion did you feel most strongly today?",
    ];

    const wellness = {
      bad: [
        "Take 5 deep breaths. Inhale for 4 counts, hold for 4, exhale for 4. 💙",
        "It's okay to have bad days. Look at your happiest memory to cheer up. 🌟",
        "Try a 10-minute walk outside. Fresh air helps. 🌿",
      ],
      hectic: [
        "You handled a tough day — that takes strength! 💪",
        "Try the 5-4-3-2-1 grounding technique: 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.",
        "Rest is productive. Give yourself permission to slow down tonight. 🌙",
      ],
      good: [
        "Amazing! Capture this good energy in a memory! 📸",
        "Share your positivity — write a gratitude note for someone today. 💛",
        "Keep the streak going! Log a memory while you're feeling great. ✨",
      ],
      moderate: [
        "Every day doesn't have to be extraordinary to be worthwhile. 🌱",
        "A moderate day is a stable day — that's something! 😊",
        "Try adding one small joyful thing to your evening routine. 🌸",
      ]
    };

    const today = new Date().getDay();
    const question = questions[today % questions.length];

    res.json({ question, wellness });
  } catch (error) { next(error); }
};

export const getWellnessSuggestion = async (req, res, next) => {
  try {
    const { mood } = req.query;
    const suggestions = {
      bad: [
        { emoji: '💙', title: 'Breathing Exercise', text: 'Try box breathing: 4 counts in, hold 4, out 4, hold 4. Repeat 4 times.' },
        { emoji: '📸', title: 'Happy Memory', text: 'Look back at your happiest memories to lift your spirits.' },
        { emoji: '🎵', title: 'Music Therapy', text: 'Listen to your favorite upbeat song right now.' },
        { emoji: '🚶', title: 'Take a Walk', text: 'A 10-minute walk outside can shift your mood significantly.' },
      ],
      hectic: [
        { emoji: '🧘', title: 'Ground Yourself', text: '5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.' },
        { emoji: '📝', title: 'Brain Dump', text: 'Write down everything on your mind to clear mental space.' },
        { emoji: '⏸️', title: 'Pause', text: 'Take a 5-minute break. Step away from everything.' },
      ],
      sad: [
        { emoji: '🤗', title: 'Self Compassion', text: 'Talk to yourself the way you would talk to a good friend.' },
        { emoji: '🌟', title: 'Memory Boost', text: 'Browse your happiest memories from the past year.' },
        { emoji: '☎️', title: 'Connect', text: 'Reach out to someone you love today.' },
      ],
      good: [
        { emoji: '📸', title: 'Capture It!', text: 'You are in a great mood — add a memory right now!' },
        { emoji: '🙏', title: 'Gratitude', text: 'Write 3 things you are grateful for while feeling good.' },
        { emoji: '💫', title: 'Share Joy', text: 'Do something kind for someone else today.' },
      ],
      peaceful: [
        { emoji: '📓', title: 'Journal', text: 'This calm moment is perfect for journaling your thoughts.' },
        { emoji: '🌿', title: 'Stay Present', text: 'Practice mindfulness — observe your surroundings for 2 minutes.' },
      ],
    };

    const moodSuggestions = suggestions[mood] || suggestions.good;
    const random = moodSuggestions[Math.floor(Math.random() * moodSuggestions.length)];
    res.json({ suggestion: random });
  } catch (error) { next(error); }
};
