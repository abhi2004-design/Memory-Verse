import Journal from '../models/Journal.js';

export const saveJournal = async (req, res, next) => {
  try {
    const { date, journal, gratitude, reflection } = req.body;

    const existing = await Journal.findOne({ user: req.user.id, date });
    if (existing) {
      if (journal !== undefined) existing.journal = journal;
      if (gratitude !== undefined) existing.gratitude = gratitude;
      if (reflection !== undefined) existing.reflection = reflection;
      await existing.save();
      return res.json({ message: 'Journal updated', journal: existing });
    }

    const newJournal = await Journal.create({
      user: req.user.id,
      date,
      journal: journal || '',
      gratitude: gratitude || '',
      reflection: reflection || ''
    });

    res.status(201).json({ message: 'Journal saved', journal: newJournal });
  } catch (error) {
    next(error);
  }
};

export const getJournal = async (req, res, next) => {
  try {
    const { date } = req.params;
    const journal = await Journal.findOne({ user: req.user.id, date });
    res.json({ journal: journal || null });
  } catch (error) {
    next(error);
  }
};

export const getJournals = async (req, res, next) => {
  try {
    const journals = await Journal.find({ user: req.user.id }).sort({ date: -1 }).limit(30);
    res.json({ journals });
  } catch (error) {
    next(error);
  }
};

export const getOnThisDay = async (req, res, next) => {
  try {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const pattern = `-${month}-${day}`;

    const Memory = (await import('../models/Memory.js')).default;
    const memories = await Memory.find({
      user: req.user.id,
      $expr: {
        $and: [
          { $eq: [{ $month: '$date' }, today.getMonth() + 1] },
          { $eq: [{ $dayOfMonth: '$date' }, today.getDate()] }
        ]
      }
    }).sort({ date: -1 });

    const thisYear = today.getFullYear();
    const filtered = memories.filter(m => new Date(m.date).getFullYear() < thisYear);

    res.json({ memories: filtered, date: `${month}-${day}` });
  } catch (error) {
    next(error);
  }
};
