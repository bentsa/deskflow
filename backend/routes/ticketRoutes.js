const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect, requireRole } = require('../middleware/auth');
const {
  createTicket,
  getTickets,
  updateTicketStatus,
  assignTicket,
} = require('../controllers/ticketController');

const router = express.Router();

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

const validateCreateTicket = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('priority').isIn(['Low', 'Medium', 'High']).withMessage('Priority must be Low, Medium, or High'),
  handleValidation,
];

const validateStatusUpdate = [
  body('status')
    .isIn(['Open', 'In Progress', 'Resolved'])
    .withMessage('Status must be Open, In Progress, or Resolved'),
  handleValidation,
];

const validateAssign = [
  body('assignedTo')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('assignedTo must be a valid user id or null'),
  handleValidation,
];

/**
 * @swagger
 * /api/tickets:
 *   post:
 *     summary: Create a new IT ticket (Employee)
 *     tags: [Tickets]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, priority]
 *             properties:
 *               title: { type: string, example: "Laptop won't boot" }
 *               description: { type: string, example: "Black screen after Windows update" }
 *               priority: { type: string, enum: [Low, Medium, High] }
 *     responses:
 *       201: { description: Ticket created }
 *       400: { description: Validation error }
 *       401: { description: Not authenticated }
 *   get:
 *     summary: Get tickets (Employees see own, Admins see all)
 *     tags: [Tickets]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of tickets }
 *       401: { description: Not authenticated }
 */
router.post('/', protect, requireRole('Employee'), validateCreateTicket, createTicket);
router.get('/', protect, getTickets);

/**
 * @swagger
 * /api/tickets/{id}:
 *   put:
 *     summary: Update a ticket's status (Admin only)
 *     tags: [Tickets]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [Open, In Progress, Resolved] }
 *     responses:
 *       200: { description: Ticket updated }
 *       400: { description: Validation error }
 *       403: { description: Forbidden, not an Admin }
 *       404: { description: Ticket not found }
 */
router.put('/:id', protect, requireRole('Admin'), validateStatusUpdate, updateTicketStatus);

/**
 * @swagger
 * /api/tickets/{id}/assign:
 *   put:
 *     summary: Assign a ticket to an Admin/IT staff member, or unassign (Admin only)
 *     tags: [Tickets]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               assignedTo: { type: string, nullable: true, description: "User id to assign to, or null to unassign" }
 *     responses:
 *       200: { description: Ticket updated }
 *       400: { description: Validation error }
 *       403: { description: Forbidden, not an Admin }
 *       404: { description: Ticket not found }
 */
router.put('/:id/assign', protect, requireRole('Admin'), validateAssign, assignTicket);

module.exports = router;
