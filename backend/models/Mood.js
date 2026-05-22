import mongoose from 'mongoose';

const moodSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: String, // stored as YYYY-MM-DD
    required: true
  },
  mood: {
    type: String,
    enum: ['bad', 'moderate', 'good', 'hectic'],
    required: true
  },
  color: {
    type: String,
    enum: ['red', 'yellow', 'green', 'blue'],
    required: true
  },
  note: {
    type: String,
    maxlength: 500,
    default: ''
  }
}, { timestamps: true });

moodSchema.index({ user: 1, date: 1 }, { unique: true });

const Mood = mongoose.model('Mood', moodSchema);
export default Mood;
