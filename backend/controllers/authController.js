const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  hashJti,
  setAuthCookies,
  clearAuthCookies,
} = require('../utils/tokens');

// Issues a fresh access + refresh token pair, stores the refresh token's hash on
// the user (so it can be individually revoked later), and sets both as cookies.
const issueSession = async (res, user) => {
  const accessToken = signAccessToken(user);
  const { token: refreshToken, jti } = signRefreshToken(user);

  user.refreshTokenHash = hashJti(jti);
  await user.save();

  setAuthCookies(res, { accessToken, refreshToken });
};

// @desc    Register a new account (always created as an Employee — Admin
//          accounts are provisioned separately, e.g. via seed.js, to prevent
//          self-service privilege escalation)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'An account with that email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: passwordHash,
      role: 'Employee',
    });

    await issueSession(res, user);

    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login (simulated auth) - validates against seeded/registered users
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    await issueSession(res, user);

    res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Exchange a valid refresh token for a new access + refresh token pair
//          (rotation: the old refresh token is invalidated the moment a new one
//          is issued, so a stolen-but-unused token can't be replayed later)
// @route   POST /api/auth/refresh
// @access  Public (requires refresh_token cookie)
const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refresh_token;
    if (!token) {
      return res.status(401).json({ message: 'No refresh token provided' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      clearAuthCookies(res);
      return res.status(401).json({ message: 'Refresh token invalid or expired' });
    }

    const user = await User.findById(decoded.id).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashJti(decoded.jti)) {
      clearAuthCookies(res);
      return res.status(401).json({ message: 'Refresh token has been revoked' });
    }

    await issueSession(res, user);

    res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Log out: revokes the refresh token server-side and clears cookies
// @route   POST /api/auth/logout
// @access  Public
const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refresh_token;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        await User.findByIdAndUpdate(decoded.id, { refreshTokenHash: null });
      } catch (err) {
        // Token already invalid/expired — nothing to revoke, just clear cookies
      }
    }
    clearAuthCookies(res);
    res.status(200).json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

// @desc    Return the currently authenticated user (used on app load to
//          rehydrate session state from the httpOnly cookie)
// @route   GET /api/auth/me
// @access  Private
const me = async (req, res) => {
  res.status(200).json({ user: { id: req.user.id, name: req.user.name, role: req.user.role } });
};

module.exports = { register, login, refresh, logout, me };
