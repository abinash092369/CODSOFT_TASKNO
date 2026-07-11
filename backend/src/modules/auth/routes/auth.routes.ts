import express from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/auth.controller';
import { registerValidator, loginValidator } from '../validators/auth.validator';
import { protect } from '../../../core/middleware/authMiddleware';

const router = express.Router();

router.post('/register', registerValidator, register as any);
router.post('/login', loginValidator, login as any);
router.get('/me', protect as any, getProfile as any);
router.put('/me', protect as any, updateProfile as any);

export default router;
