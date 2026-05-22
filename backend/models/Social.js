import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  memory: { type: mongoose.Schema.Types.ObjectId, ref: 'Memory', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 500 },
}, { timestamps: true });

const reactionSchema = new mongoose.Schema({
  memory: { type: mongoose.Schema.Types.ObjectId, ref: 'Memory', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  emoji: { type: String, required: true, enum: ['❤️', '😂', '😢', '😮', '👏', '🔥'] },
}, { timestamps: true });

reactionSchema.index({ memory: 1, user: 1 }, { unique: true });

export const Comment = mongoose.model('Comment', commentSchema);
export const Reaction = mongoose.model('Reaction', reactionSchema);
