import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import config from '../../../core/config/config';
import { ConflictError, UnauthorizedError, NotFoundError } from '../../../core/errors/appErrors';
import { AuthenticatedRequest } from '../../../core/middleware/authMiddleware';

function signToken(user: IUser): string {
  return jwt.sign({ id: user._id, role: user.role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  } as jwt.SignOptions);
}

export async function register(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const { name, email, password } = req.body;

  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new ConflictError('An account with that email already exists'));
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user);

    res.status(201).json({ token, user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

export async function login(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return next(new UnauthorizedError('Invalid email or password'));
    }

    const token = signToken(user);
    res.json({ token, user: user.toSafeObject() });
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
  try {
    const { name, address } = req.body;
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
