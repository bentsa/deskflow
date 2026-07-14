const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true }, // stored hashed
    role: {
      type: String,
      enum: ['Employee', 'Admin'],
      default: 'Employee',
    },
    // Hash of the currently-valid refresh token's jti. Rotated on every refresh
    // and cleared on logout, so old/replayed refresh tokens stop working even
    // though they're still cryptographically valid JWTs.
    refreshTokenHash: { type: String, default: null, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
