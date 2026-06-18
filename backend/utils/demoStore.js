const bcrypt = require('bcryptjs');

const isDemoMode = () => !process.env.MONGODB_URI;

const users = [
  {
    _id: 'user-demo',
    name: 'Aarav Singh',
    username: 'aaravwrites',
    email: 'hello@socialsphere.dev',
    password: bcrypt.hashSync('Social123', 8),
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    cover: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
    bio: 'Frontend engineer sharing product ideas, city notes, and thoughtful build logs.',
    location: 'Delhi, India',
    website: 'https://socialsphere.dev',
    role: 'user',
    followers: ['user-creator'],
    following: ['user-creator'],
    isBlocked: false
  },
  {
    _id: 'user-creator',
    name: 'Maya Creator',
    username: 'mayacreates',
    email: 'creator@socialsphere.dev',
    password: bcrypt.hashSync('Creator123', 8),
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    cover: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    bio: 'Creator, photographer, and community builder. Posting daily behind-the-scenes updates.',
    location: 'Mumbai, India',
    website: 'https://maya.example',
    role: 'user',
    followers: ['user-demo'],
    following: ['user-demo'],
    isBlocked: false
  },
  {
    _id: 'user-admin',
    name: 'SocialSphere Admin',
    username: 'admin',
    email: 'admin@socialsphere.dev',
    password: bcrypt.hashSync('Admin123', 8),
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    cover: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80',
    bio: 'Platform operations and moderation.',
    location: 'Remote',
    website: 'https://socialsphere.dev/admin',
    role: 'admin',
    followers: [],
    following: [],
    isBlocked: false
  }
];

const posts = [
  {
    _id: 'post-1',
    author: 'user-creator',
    content: 'Spent the morning shaping a new creator dashboard. The best interfaces stay quiet until you need them.',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
    tags: ['design', 'workspace', 'creator'],
    likes: ['user-demo'],
    comments: [
      { _id: 'comment-1', user: 'user-demo', text: 'This looks clean. Would love to see the analytics view.', createdAt: new Date(Date.now() - 2000000) }
    ],
    createdAt: new Date(Date.now() - 3600000)
  },
  {
    _id: 'post-2',
    author: 'user-demo',
    content: 'Spent the evening refining my profile and collecting feedback on a new community concept. Open to sharp notes.',
    image: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80',
    tags: ['social', 'launch', 'product'],
    likes: ['user-creator'],
    comments: [
      { _id: 'comment-2', user: 'user-creator', text: 'The profile direction feels focused. The next step is stronger onboarding.', createdAt: new Date(Date.now() - 1400000) }
    ],
    createdAt: new Date(Date.now() - 7200000)
  },
  {
    _id: 'post-3',
    author: 'user-creator',
    content: 'A useful social feed needs three things: fast discovery, clear identity, and low-friction conversation.',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    tags: ['community', 'product'],
    likes: ['user-demo', 'user-admin'],
    comments: [],
    createdAt: new Date(Date.now() - 10800000)
  }
];

const publicUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  cover: user.cover,
  bio: user.bio,
  location: user.location,
  website: user.website,
  role: user.role,
  followers: user.followers || [],
  following: user.following || []
});

const hydratePost = (post) => {
  const author = publicUser(users.find((user) => user._id === post.author) || users[0]);
  return {
    ...post,
    author,
    likeCount: post.likes.length,
    commentCount: post.comments.length,
    comments: post.comments.map((comment) => ({
      ...comment,
      user: publicUser(users.find((user) => user._id === comment.user) || users[0])
    }))
  };
};

const slugUsername = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || `user${Date.now()}`;

module.exports = { isDemoMode, users, posts, publicUser, hydratePost, slugUsername };
