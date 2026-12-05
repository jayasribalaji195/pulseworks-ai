const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret, jwtExpiresIn, adminEmail } = require('../config');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });
}

function setCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!email || !EMAIL_RE.test(email)) return res.status(400).json({ message: 'A valid email is required' });
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    const normalized = email.toLowerCase().trim();
    if (await User.findOne({ email: normalized })) {
      return res.status(400).json({ message: 'Email is already registered' });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const role = normalized === adminEmail.toLowerCase() ? 'admin' : 'member';
    const user = await User.create({
      name: (name && name.trim()) || normalized.split('@')[0],
      email: normalized,
      passwordHash,
      role,
    });
    const token = signToken(user);
    setCookie(res, token);
    res.status(201).json({ token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Invalid email or password' });
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+passwordHash');
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' });
    const token = signToken(user);
    setCookie(res, token);
    res.status(200).json({ token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: 'Logged out' });
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    res.status(200).json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};
