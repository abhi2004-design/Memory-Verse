import mongoose from 'mongoose';

const journalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true
  },
  journal: {
    type: String,
    maxlength: 5000,
    default: ''
  },
  gratitude: {
    type: String,
    maxlength: 1000,
    default: ''
  },
  reflection: {
    type: String,
    maxlength: 1000,
    default: ''
  }
}, { timestamps: true });

journalSchema.index({ user: 1, date: 1 }, { unique: true });

const Journal = mongoose.model('Journal', journalSchema);
export default Journal;
