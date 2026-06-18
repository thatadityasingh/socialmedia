const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getProfile, updateProfile, toggleFollow } = require('../controllers/profileController');

const router = express.Router();

router.get('/:username', getProfile);
router.put('/me/update', protect, updateProfile);
router.post('/:username/follow', protect, toggleFollow);

module.exports = router;
