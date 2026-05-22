import mongoose from 'mongoose';

const capsuleSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  message: {
    type: String,
    maxlength: 2000,
    default: ''
  },
  memories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Memory'
  }],
  openDate: {
    type: Date,
    required: true
  },
  isOpened: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Capsule = mongoose.model('Capsule', capsuleSchema);
export default Capsule;
