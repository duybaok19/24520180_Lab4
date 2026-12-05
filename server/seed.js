import mongoose from 'mongoose';
import Profile from './models/Profile.js';

const profiles = [
  {
    name: 'Minh Anh',
    age: 22,
    bio: 'Thích khám phá những quán cà phê mới.',
    tags: ['coffee', 'travel', 'music'],
  },
  {
    name: 'Gia Huy',
    age: 24,
    bio: 'Đam mê công nghệ và nhiếp ảnh.',
    tags: ['technology', 'photography'],
  },
  {
    name: 'Thảo Vy',
    age: 21,
    bio: 'Yêu sách và những chuyến đi ngắn.',
    tags: ['reading', 'travel'],
  },
  {
    name: 'Đức Minh',
    age: 25,
    bio: 'Thích thể thao và nấu ăn.',
    tags: ['sports', 'cooking'],
  },
  {
    name: 'Khánh Linh',
    age: 23,
    bio: 'Quan tâm đến nghệ thuật và thiết kế.',
    tags: ['art', 'design'],
  },
  {
    name: 'Hoàng Nam',
    age: 26,
    bio: 'Thích âm nhạc và chạy bộ.',
    tags: ['music', 'running'],
  },
  {
    name: 'Ngọc Hà',
    age: 22,
    bio: 'Thích cây xanh và du lịch.',
    tags: ['plants', 'travel'],
  },
  {
    name: 'Tuấn Kiệt',
    age: 27,
    bio: 'Yêu phim ảnh và trò chơi điện tử.',
    tags: ['movies', 'gaming'],
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI missing');
  }

  try {
    await mongoose.connect(uri);

    const count = await Profile.countDocuments();

    if (count === 0) {
      await Profile.insertMany(profiles);
      console.log('Inserted 8 fictional profiles.');
    } else {
      console.log('Profiles already exist. Skipped seeding.');
    }

    const total = await Profile.countDocuments();

    console.log(`Total profiles: ${total}`);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

await seed();