const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const { listUsers } = require('../controllers/userController');

const router = express.Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: List users, optionally filtered by role (Admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [Employee, Admin] }
 *     responses:
 *       200: { description: List of users }
 *       403: { description: Forbidden, not an Admin }
 */
router.get('/', protect, requireRole('Admin'), listUsers);

module.exports = router;
