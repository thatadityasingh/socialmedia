const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const User = require('../models/User');
const { signToken, setTokenCookie } = require('../middleware/authMiddleware');
const demo = require('../utils/demoStore');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const loginRules = [body('email').isEmail().normalizeEmail(), body('password').notEmpty()];

const publicMongoUser = (user) => ({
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
  followers: user.followers,
  following: user.following
});

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (demo.isDemoMode()) {
      if (demo.users.some((user) => user.email === email)) return res.status(409).json({ message: 'Email already registered' });
      let username = demo.slugUsername(req.body.username || name);
      if (demo.users.some((user) => user.username === username)) username = `${username}${Date.now().toString().slice(-4)}`;
      const user = {
        _id: `user-${Date.now()}`,
        name,
        username,
        email,
        password: await bcrypt.hash(password, 8),
        avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`,
        cover: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80',
        bio: 'New SocialSphere member.',
        location: '',
        website: '',
        role: 'user',
        followers: [],
        following: [],
        isBlocked: false
      };
      demo.users.push(user);
      const token = signToken(user._id);
      setTokenCookie(res, token);
      return res.status(201).json({ user: demo.publicUser(user), token });
    }

    const username = req.body.username || demo.slugUsername(name);
    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(409).json({ message: 'Email or username already exists' });
    const user = await User.create({ name, username, email, password, avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}` });
    const token = signToken(user._id);
    setTokenCookie(res, token);
    res.status(201).json({ user: publicMongoUser(user), token });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password, remember } = req.body;
    if (demo.isDemoMode()) {
      const user = demo.users.find((entry) => entry.email === email);
      if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid credentials' });
      const token = signToken(user._id);
      setTokenCookie(res, token, Boolean(remember));
      return res.json({ user: demo.publicUser(user), token });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken(user._id);
    setTokenCookie(res, token, Boolean(remember));
    res.json({ user: publicMongoUser(user), token });
  } catch (error) {
    next(error);
  }
};

const logout = (_req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
};

const me = (req, res) => res.json({ user: req.user });

module.exports = { registerRules, loginRules, register, login, logout, me, publicMongoUser };
