const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Post = require('../models/Post');

const run = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required for MongoDB seeding. Leave it empty to use in-memory sample content.');
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany(), Post.deleteMany()]);

  const users = await User.create([
    { name: 'Aarav Singh', username: 'aaravwrites', email: 'hello@socialsphere.dev', password: 'Social123', bio: 'Frontend engineer and product builder.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80' },
    { name: 'Maya Creator', username: 'mayacreates', email: 'creator@socialsphere.dev', password: 'Creator123', bio: 'Creator, photographer, community builder.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80' },
    { name: 'SocialSphere Admin', username: 'admin', email: 'admin@socialsphere.dev', password: 'Admin123', role: 'admin', bio: 'Platform operations.' }
  ]);

  await Post.create([
    { author: users[1]._id, content: 'Spent the morning shaping a new creator dashboard.', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80', tags: ['design', 'creator'] },
    { author: users[0]._id, content: 'Refined my profile and shared a new community concept for feedback.', image: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80', tags: ['social', 'launch'] }
  ]);

  console.log('Seeded SocialSphere users and posts');
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
