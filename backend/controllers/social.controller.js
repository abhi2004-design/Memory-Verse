import Memory from '../models/Memory.js';
import { Comment, Reaction } from '../models/Social.js';

export const shareMemory = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    if (!memory.shareToken) memory.generateShareToken();
    memory.isPublic = true;
    await memory.save();

    const shareUrl = `${process.env.FRONTEND_URL}/shared/${memory.shareToken}`;
    res.json({ message: 'Memory shared!', shareUrl, shareToken: memory.shareToken });
  } catch (error) { next(error); }
};

export const unshareMemory = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });
    memory.isPublic = false;
    memory.shareToken = null;
    await memory.save();
    res.json({ message: 'Memory is now private' });
  } catch (error) { next(error); }
};

export const getSharedMemory = async (req, res, next) => {
  try {
    const { token } = req.params;
    const memory = await Memory.findOne({ shareToken: token, isPublic: true })
      .populate('user', 'username avatar');
    if (!memory) return res.status(404).json({ message: 'Memory not found or is private' });

    const comments = await Comment.find({ memory: memory._id })
      .populate('user', 'username avatar').sort({ createdAt: -1 });
    const reactions = await Reaction.find({ memory: memory._id });

    const reactionCounts = {};
    reactions.forEach(r => { reactionCounts[r.emoji] = (reactionCounts[r.emoji] || 0) + 1; });

    res.json({ memory, comments, reactionCounts });
  } catch (error) { next(error); }
};

export const addComment = async (req, res, next) => {
  try {
    const { text, token } = req.body;
    const memory = await Memory.findOne({ shareToken: token, isPublic: true });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    const comment = await Comment.create({ memory: memory._id, user: req.user.id, text });
    await comment.populate('user', 'username avatar');
    res.status(201).json({ comment });
  } catch (error) { next(error); }
};

export const addReaction = async (req, res, next) => {
  try {
    const { emoji, token } = req.body;
    const memory = await Memory.findOne({ shareToken: token, isPublic: true });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    const existing = await Reaction.findOne({ memory: memory._id, user: req.user.id });
    if (existing) {
      if (existing.emoji === emoji) {
        await existing.deleteOne();
        return res.json({ message: 'Reaction removed' });
      }
      existing.emoji = emoji;
      await existing.save();
      return res.json({ message: 'Reaction updated' });
    }

    await Reaction.create({ memory: memory._id, user: req.user.id, emoji });
    res.status(201).json({ message: 'Reaction added' });
  } catch (error) { next(error); }
};

export const getMemoryComments = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    const comments = await Comment.find({ memory: memory._id })
      .populate('user', 'username avatar').sort({ createdAt: -1 });
    const reactions = await Reaction.find({ memory: memory._id });
    const reactionCounts = {};
    reactions.forEach(r => { reactionCounts[r.emoji] = (reactionCounts[r.emoji] || 0) + 1; });

    res.json({ comments, reactionCounts, isPublic: memory.isPublic, shareToken: memory.shareToken });
  } catch (error) { next(error); }
};
