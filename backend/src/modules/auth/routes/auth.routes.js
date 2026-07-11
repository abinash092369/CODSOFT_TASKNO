const express = require('express');
const { register, login, getProfile, updateProfile } = require('../controllers/auth.controller');
const { registerValidator, loginValidator } = require('../validators/auth.validator');
const { protect } = require('../../../core/middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);

module.exports = router;
