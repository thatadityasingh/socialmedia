const express = require('express');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const { registerRules, loginRules, register, login, logout, me } = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', logout);
router.get('/me', protect, me);

module.exports = router;
