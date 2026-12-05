import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema(
  {
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    action: {
      type: String,
      enum: ['LIKE', 'NOPE', 'PASS'],
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
);

const Swipe = mongoose.model('Swipe', swipeSchema);

export default Swipe;