import mongoose from 'mongoose';

import app, { mountSwipeRoutes } from './app.js';
import Profile from './models/Profile.js';
import Swipe from './models/Swipe.js';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI missing');
}

await mongoose.connect(MONGODB_URI);

mountSwipeRoutes({ Profile, Swipe });

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});