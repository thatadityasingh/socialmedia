const express = require('express');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const { listPosts, getPost, createPost, toggleLike, addComment } = require('../controllers/postController');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '-')}`)
});
const upload = multer({ storage, limits: { fileSize: 3 * 1024 * 1024 } });

const router = express.Router();

router.get('/', listPosts);
router.post('/', protect, body('content').trim().notEmpty(), validate, createPost);
router.post('/upload/image', protect, upload.single('image'), (req, res) => res.status(201).json({ url: `/uploads/${req.file.filename}` }));
router.get('/:id', getPost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, body('text').trim().notEmpty(), validate, addComment);

module.exports = router;
