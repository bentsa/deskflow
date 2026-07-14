const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const ACCESS_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

// Access token: short-lived JWT carrying identity + role, verified on every request
const signAccessToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );

// Refresh token: longer-lived JWT with a random jti. Only the jti's hash is stored
// on the user document, so a refresh token can be individually revoked (logout,
// rotation) without needing a separate token blacklist collection.
const signRefreshToken = (user) => {
  const jti = crypto.randomBytes(32).toString('hex');
  const token = jwt.sign(
    { id: user._id, jti },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );
  return { token, jti };
};

const hashJti = (jti) => crypto.createHash('sha256').update(jti).digest('hex');

const msFromDuration = (duration) => {
  // Supports simple "15m" / "7d" / "8h" style strings used by jsonwebtoken
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) return 15 * 60 * 1000; // sane fallback
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return value * multipliers[unit];
};

const cookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: maxAgeMs,
  path: '/',
});

const setAuthCookies = (res, { accessToken, refreshToken }) => {
  res.cookie('access_token', accessToken, cookieOptions(msFromDuration(ACCESS_EXPIRES_IN)));
  res.cookie('refresh_token', refreshToken, cookieOptions(msFromDuration(REFRESH_EXPIRES_IN)));
};

const clearAuthCookies = (res) => {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  hashJti,
  setAuthCookies,
  clearAuthCookies,
};
