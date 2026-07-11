import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User, { IUser } from '../models/User';
import config from '../../../core/config/config';
import emailService from '../services/email.service';
import { verifyGoogleToken } from '../services/oauth.service';
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  BadRequestError
} from '../../../core/errors/appErrors';
import { AuthenticatedRequest } from '../../../core/middleware/authMiddleware';

const ACCESS_TOKEN_SECRET = config.jwt.secret;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'super-refresh-secret-12345';

// JWT helper creators
function generateAccessToken(user: IUser): string {
  return jwt.sign({ id: user._id, role: user.role }, ACCESS_TOKEN_SECRET, {
    expiresIn: '15m' // Short access token expiry
  });
}

function generateRefreshToken(user: IUser): string {
  return jwt.sign({ id: user._id }, REFRESH_TOKEN_SECRET, {
    expiresIn: '7d' // Long refresh token expiry
  });
}

function setRefreshTokenCookie(res: Response, token: string) {
  res.cookie('novacart_refresh', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', // Use lax for local dev compatibility, strict for production
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { name, email, password } = req.body;

  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new ConflictError('An account with that email already exists'));
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await User.create({
      name,
      email,
      password,
      verificationToken,
      verificationTokenExpires
    });

    await emailService.sendVerification(user.email, verificationToken);
    await emailService.sendWelcome(user.email, user.name);

    res.status(201).json({
      message: 'Registration successful. Please check your email to verify your account.',
      user: user.toSafeObject()
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { token } = req.body;

  try {
    if (!token) return next(new BadRequestError('Token is required'));

    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      return next(new BadRequestError('Verification token is invalid or has expired'));
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return next(new UnauthorizedError('Invalid email or password'));
    }

    // Check account lockout status
    if (user.lockUntil && user.lockUntil > new Date()) {
      const remainingTime = Math.ceil((user.lockUntil.getTime() - Date.now()) / 1000 / 60);
      return next(new ForbiddenError(`Account locked due to multiple failed attempts. Try again in ${remainingTime} minutes.`));
    }

    if (!(await user.comparePassword(password))) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes lock
        await user.save();
        return next(new ForbiddenError('Account locked due to multiple failed attempts. Please try again in 30 minutes.'));
      }
      await user.save();
      return next(new UnauthorizedError('Invalid email or password'));
    }

    // Login successful: reset lockout status
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();

    // Session log
    const sessionLog = {
      ip: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      timestamp: new Date()
    };
    user.loginHistory.unshift(sessionLog);
    if (user.loginHistory.length > 10) user.loginHistory.pop(); // Keep last 10 sessions

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens.push(refreshToken);
    await user.save();

    setRefreshTokenCookie(res, refreshToken);

    res.json({
      accessToken,
      user: user.toSafeObject()
    });
  } catch (err) {
    next(err);
  }
}

export async function googleLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { idToken } = req.body;

  try {
    if (!idToken) return next(new BadRequestError('idToken is required'));

    const googlePayload = await verifyGoogleToken(idToken);
    let user = await User.findOne({ email: googlePayload.email.toLowerCase() });

    if (user) {
      // Connect Google account if user already registered via local credentials
      if (!user.googleId) {
        user.googleId = googlePayload.googleId;
      }
      if (googlePayload.avatar && !user.avatar) {
        user.avatar = googlePayload.avatar;
      }
      user.isVerified = true; // Google accounts are pre-verified
    } else {
      // New user auto-registration
      user = new User({
        name: googlePayload.name,
        email: googlePayload.email,
        googleId: googlePayload.googleId,
        avatar: googlePayload.avatar,
        isVerified: true
      });
    }

    user.lastLogin = new Date();
    const sessionLog = {
      ip: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      timestamp: new Date()
    };
    user.loginHistory.unshift(sessionLog);
    if (user.loginHistory.length > 10) user.loginHistory.pop();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens.push(refreshToken);
    await user.save();

    setRefreshTokenCookie(res, refreshToken);

    res.json({
      accessToken,
      user: user.toSafeObject()
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cookieToken = req.cookies.novacart_refresh;

  if (!cookieToken) {
    return next(new UnauthorizedError('No refresh token provided'));
  }

  res.clearCookie('novacart_refresh');

  try {
    const user = await User.findOne({ refreshTokens: cookieToken });

    // Reuse detection (Token theft attempt!)
    if (!user) {
      try {
        const decoded = jwt.verify(cookieToken, REFRESH_TOKEN_SECRET) as { id: string };
        const hackedUser = await User.findById(decoded.id);
        if (hackedUser) {
          hackedUser.refreshTokens = []; // Clear all sessions
          await hackedUser.save();
        }
      } catch (err) {
        // Token was invalid anyway, nothing to clear
      }
      return next(new ForbiddenError('Invalid token usage detected. Revoking all sessions.'));
    }

    // Verify token signature
    const decoded = jwt.verify(cookieToken, REFRESH_TOKEN_SECRET) as { id: string };
    if (decoded.id !== user._id.toString()) {
      return next(new ForbiddenError('Token owner mismatch'));
    }

    // Generate rotated tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Rotate token in database
    user.refreshTokens = user.refreshTokens.filter((t) => t !== cookieToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    setRefreshTokenCookie(res, newRefreshToken);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    next(new UnauthorizedError('Invalid or expired refresh token'));
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cookieToken = req.cookies.novacart_refresh;

  if (cookieToken) {
    try {
      const user = await User.findOne({ refreshTokens: cookieToken });
      if (user) {
        user.refreshTokens = user.refreshTokens.filter((t) => t !== cookieToken);
        await user.save();
      }
    } catch (err) {
      // Proceed to clear cookie even if DB update fails
    }
  }

  res.clearCookie('novacart_refresh');
  res.json({ message: 'Logged out successfully' });
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Silent success response for security (prevents user enumeration)
      res.json({ message: 'If an account exists with that email, a password reset link has been sent.' });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await emailService.sendPasswordReset(user.email, resetToken);

    res.json({ message: 'If an account exists with that email, a password reset link has been sent.' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { token, password } = req.body;

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      return next(new BadRequestError('Password reset token is invalid or has expired'));
    }

    user.password = password; // Pre-save hook hashes this
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokens = []; // Log out from all devices for security
    await user.save();

    await emailService.sendPasswordChangedNotification(user.email);

    res.json({ message: 'Password has been reset successfully. Please log in with your new password.' });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const { oldPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));

    if (!(await user.comparePassword(oldPassword))) {
      return next(new UnauthorizedError('Current password is incorrect'));
    }

    user.password = newPassword;
    user.refreshTokens = []; // Revoke other sessions
    await user.save();

    await emailService.sendPasswordChangedNotification(user.email);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const { name, address } = req.body;

  try {
    const user = await User.findById(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));

    if (name) user.name = name;
    if (address) user.address = address;
    await user.save();

    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const file = req.file as any;
    if (!file || !file.path) {
      return next(new BadRequestError('No image uploaded'));
    }

    const user = await User.findById(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));

    user.avatar = file.path; // Cloudinary secure URL
    await user.save();

    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

export async function deactivateAccount(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));

    user.isActive = false;
    user.refreshTokens = []; // Log out everywhere
    await user.save();

    res.clearCookie('novacart_refresh');
    res.json({ message: 'Account deactivated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findByIdAndDelete(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));

    res.clearCookie('novacart_refresh');
    res.json({ message: 'Account permanently deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getSessions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) return next(new NotFoundError('User not found'));

    res.json({ sessions: user.loginHistory });
  } catch (err) {
    next(err);
  }
}
