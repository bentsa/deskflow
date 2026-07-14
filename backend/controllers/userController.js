const User = require('../models/User');

// @desc    List users, optionally filtered by role (used to populate the
//          "assign ticket to" dropdown with IT staff/Admins)
// @route   GET /api/users?role=Admin
// @access  Admin
const listUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }
    const users = await User.find(filter).select('name email role').sort({ name: 1 });
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
};

module.exports = { listUsers };
