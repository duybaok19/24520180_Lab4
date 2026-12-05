import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    min: 18,
  },
  bio: String,
  tags: [String],
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;