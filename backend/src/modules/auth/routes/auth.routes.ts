import express from 'express';
import {
  register,
  login,
  googleLogin,
  refresh,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  uploadAvatar,
  deactivateAccount,
  deleteAccount,
  getSessions
} from '../controllers/auth.controller';
import {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator
} from '../validators/auth.validator';
import { protect } from '../../../core/middleware/authMiddleware';
import { avatarUploadMiddleware } from '../../../core/middleware/upload.middleware';

const router = express.Router();

// Public routes
router.post('/register', registerValidator, register as any);
router.post('/login', loginValidator, login as any);
router.post('/google', googleLogin as any);
router.post('/refresh', refresh as any);
router.post('/logout', logout as any);
router.post('/verify-email', verifyEmail as any);
router.post('/forgot-password', forgotPasswordValidator, forgotPassword as any);
router.post('/reset-password', resetPasswordValidator, resetPassword as any);

// Protected routes (require valid access token)
router.get('/me', protect as any, getProfile as any);
router.put('/me', protect as any, updateProfile as any);
router.put('/change-password', protect as any, changePasswordValidator, changePassword as any);
router.put('/profile/avatar', protect as any, avatarUploadMiddleware as any, uploadAvatar as any);
router.post('/deactivate', protect as any, deactivateAccount as any);
router.delete('/delete-account', protect as any, deleteAccount as any);
router.get('/sessions', protect as any, getSessions as any);

export default router;
