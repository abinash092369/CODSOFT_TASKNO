const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../../../core/config/config');
const { ConflictError, UnauthorizedError, NotFoundError } = require('../../../core/errors/appErrors');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });
}

async function register(req, res, next) {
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

async function login(req, res, next) {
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

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return next(new NotFoundError('User not found'));
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, address } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return next(new NotFoundError('User not found'));

    if (name) user.name = name;
    if (address) user.address = address;
    await user.save();

    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile
};
