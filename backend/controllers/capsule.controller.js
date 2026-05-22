import Capsule from '../models/Capsule.js';

export const createCapsule = async (req, res, next) => {
  try {
    const { title, message, memories, openDate } = req.body;
    const capsule = await Capsule.create({
      user: req.user.id,
      title,
      message,
      memories: memories || [],
      openDate: new Date(openDate)
    });
    res.status(201).json({ message: 'Memory capsule created!', capsule });
  } catch (error) {
    next(error);
  }
};

export const getCapsules = async (req, res, next) => {
  try {
    const capsules = await Capsule.find({ user: req.user.id })
      .populate('memories', 'type content title thumbnail date')
      .sort({ openDate: 1 });

    const now = new Date();
    const result = capsules.map(c => ({
      ...c.toJSON(),
      canOpen: new Date(c.openDate) <= now,
      daysLeft: Math.max(0, Math.ceil((new Date(c.openDate) - now) / (1000 * 60 * 60 * 24)))
    }));

    res.json({ capsules: result });
  } catch (error) {
    next(error);
  }
};

export const openCapsule = async (req, res, next) => {
  try {
    const capsule = await Capsule.findOne({ _id: req.params.id, user: req.user.id })
      .populate('memories');

    if (!capsule) return res.status(404).json({ message: 'Capsule not found' });
    if (new Date(capsule.openDate) > new Date()) {
      return res.status(403).json({ message: 'This capsule is not ready to be opened yet!' });
    }

    capsule.isOpened = true;
    await capsule.save();

    res.json({ message: 'Capsule opened!', capsule });
  } catch (error) {
    next(error);
  }
};

export const deleteCapsule = async (req, res, next) => {
  try {
    await Capsule.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ message: 'Capsule deleted' });
  } catch (error) {
    next(error);
  }
};
