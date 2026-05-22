import mongoose from 'mongoose';
import crypto from 'crypto';

const memorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['image', 'video', 'text'], required: true },
  content: { type: String, required: true },
  cloudinaryPublicId: { type: String, default: null },
  thumbnail: { type: String, default: null },
  title: { type: String, trim: true, maxlength: [100, 'Title cannot exceed 100 characters'], default: '' },
  description: { type: String, trim: true, maxlength: [1000, 'Description cannot exceed 1000 characters'], default: '' },
  tags: [{ type: String, trim: true, lowercase: true }],
  mood: {
    type: String,
    enum: ['happy', 'sad', 'excited', 'peaceful', 'nostalgic', 'grateful', 'inspired', 'reflective', null],
    default: null
  },
  date: { type: Date, default: Date.now, index: true },
  isPrivate: { type: Boolean, default: true },
  isPublic: { type: Boolean, default: false },
  shareToken: { type: String, default: null },
  aiTags: [{ type: String }],
  aiCaption: { type: String, default: '' },
  location: {
    name: { type: String, default: '' },
    lat: { type: Number },
    lng: { type: Number }
  }
}, { timestamps: true });

memorySchema.index({ user: 1, date: -1 });
memorySchema.index({ user: 1, tags: 1 });
memorySchema.index({ user: 1, mood: 1 });
memorySchema.index({ shareToken: 1 });

memorySchema.methods.generateShareToken = function () {
  this.shareToken = crypto.randomBytes(20).toString('hex');
  this.isPublic = true;
  return this.shareToken;
};

memorySchema.virtual('formattedDate').get(function () {
  return this.date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
});

memorySchema.set('toJSON', { virtuals: true });
memorySchema.set('toObject', { virtuals: true });

const Memory = mongoose.model('Memory', memorySchema);
export default Memory;
