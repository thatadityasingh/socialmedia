const Post = require('../models/Post');
const demo = require('../utils/demoStore');

const listPosts = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      let posts = demo.posts;
      if (req.query.search) {
        const search = req.query.search.toLowerCase();
        posts = posts.filter((post) => post.content.toLowerCase().includes(search) || post.tags.some((tag) => tag.includes(search)));
      }
      return res.json({ posts: posts.slice().sort((a, b) => b.createdAt - a.createdAt).map(demo.hydratePost) });
    }
    const query = req.query.search ? { $text: { $search: req.query.search } } : {};
    const posts = await Post.find(query).sort({ createdAt: -1 }).populate('author', 'name username avatar bio').populate('comments.user', 'name username avatar');
    res.json({ posts: posts.map((post) => ({ ...post.toObject(), likeCount: post.likes.length, commentCount: post.comments.length })) });
  } catch (error) {
    next(error);
  }
};

const getPost = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      const post = demo.posts.find((entry) => entry._id === req.params.id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      return res.json({ post: demo.hydratePost(post) });
    }
    const post = await Post.findById(req.params.id).populate('author', 'name username avatar bio').populate('comments.user', 'name username avatar');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ post: { ...post.toObject(), likeCount: post.likes.length, commentCount: post.comments.length } });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      const post = {
        _id: `post-${Date.now()}`,
        author: req.user.id,
        content: req.body.content,
        image: req.body.image || '',
        tags: (req.body.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
        likes: [],
        comments: [],
        createdAt: new Date()
      };
      demo.posts.unshift(post);
      return res.status(201).json({ post: demo.hydratePost(post) });
    }
    const post = await Post.create({ author: req.user._id, content: req.body.content, image: req.body.image, tags: req.body.tags || [] });
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
};

const toggleLike = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      const post = demo.posts.find((entry) => entry._id === req.params.id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      post.likes = post.likes.includes(req.user.id) ? post.likes.filter((id) => id !== req.user.id) : [...post.likes, req.user.id];
      return res.json({ post: demo.hydratePost(post) });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const liked = post.likes.some((id) => id.toString() === req.user._id.toString());
    post.likes = liked ? post.likes.filter((id) => id.toString() !== req.user._id.toString()) : [...post.likes, req.user._id];
    await post.save();
    res.json({ likeCount: post.likes.length });
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    if (demo.isDemoMode()) {
      const post = demo.posts.find((entry) => entry._id === req.params.id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      post.comments.push({ _id: `comment-${Date.now()}`, user: req.user.id, text: req.body.text, createdAt: new Date() });
      return res.status(201).json({ post: demo.hydratePost(post) });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    post.comments.push({ user: req.user._id, text: req.body.text });
    await post.save();
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
};

module.exports = { listPosts, getPost, createPost, toggleLike, addComment };
