const User = require('../models/User');
const Post = require('../models/Post');
const demo = require('../utils/demoStore');
const { publicMongoUser } = require('./authController');

const getProfile = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      const user = demo.users.find((entry) => entry.username === req.params.username || entry._id === req.params.username);
      if (!user) return res.status(404).json({ message: 'Profile not found' });
      const posts = demo.posts.filter((post) => post.author === user._id).map(demo.hydratePost);
      return res.json({ profile: demo.publicUser(user), posts });
    }
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 }).populate('author', 'name username avatar');
    res.json({ profile: publicMongoUser(user), posts });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'bio', 'location', 'website', 'avatar', 'cover'];
    if (demo.isDemoMode()) {
      const user = demo.users.find((entry) => entry._id === req.user.id);
      allowed.forEach((key) => {
        if (req.body[key] !== undefined) user[key] = req.body[key];
      });
      return res.json({ user: demo.publicUser(user) });
    }
    const updates = allowed.reduce((acc, key) => {
      if (req.body[key] !== undefined) acc[key] = req.body[key];
      return acc;
    }, {});
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ user: publicMongoUser(user) });
  } catch (error) {
    next(error);
  }
};

const toggleFollow = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      const current = demo.users.find((entry) => entry._id === req.user.id);
      const target = demo.users.find((entry) => entry.username === req.params.username);
      if (!target) return res.status(404).json({ message: 'Profile not found' });
      if (target._id === current._id) return res.status(400).json({ message: 'You cannot follow yourself' });
      const following = current.following.includes(target._id);
      current.following = following ? current.following.filter((id) => id !== target._id) : [...current.following, target._id];
      target.followers = following ? target.followers.filter((id) => id !== current._id) : [...target.followers, current._id];
      return res.json({ profile: demo.publicUser(target), following: !following });
    }
    res.json({ message: 'Follow toggle is available with the in-memory store and can be extended for MongoDB.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, toggleFollow };
