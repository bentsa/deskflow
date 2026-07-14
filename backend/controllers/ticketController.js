const Ticket = require('../models/Ticket');
const User = require('../models/User');

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Employee
const createTicket = async (req, res, next) => {
  try {
    const { title, description, priority } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      priority,
      createdBy: req.user.id,
    });

    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
};

// @desc    Get tickets - Employees see only their own, Admins see all.
//          Paginated via ?page= & ?limit= (limit capped at 50 per page).
// @route   GET /api/tickets
// @access  Employee, Admin
const getTickets = async (req, res, next) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { createdBy: req.user.id };

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const [tickets, totalCount] = await Promise.all([
      Ticket.find(filter)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments(filter),
    ]);

    res.status(200).json({
      tickets,
      page,
      limit,
      totalCount,
      totalPages: Math.max(Math.ceil(totalCount / limit), 1),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a ticket's status
// @route   PUT /api/tickets/:id
// @access  Admin
const updateTicketStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.status = status;
    await ticket.save();
    await ticket.populate('createdBy', 'name email');
    await ticket.populate('assignedTo', 'name email');

    res.status(200).json(ticket);
  } catch (err) {
    next(err);
  }
};

// @desc    Assign a ticket to an Admin/IT staff member, or unassign (assignedTo: null)
// @route   PUT /api/tickets/:id/assign
// @access  Admin
const assignTicket = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (assignedTo) {
      const assignee = await User.findById(assignedTo);
      if (!assignee || assignee.role !== 'Admin') {
        return res.status(400).json({ message: 'Tickets can only be assigned to Admin/IT staff accounts' });
      }
      ticket.assignedTo = assignee._id;
    } else {
      ticket.assignedTo = null;
    }

    await ticket.save();
    await ticket.populate('createdBy', 'name email');
    await ticket.populate('assignedTo', 'name email');

    res.status(200).json(ticket);
  } catch (err) {
    next(err);
  }
};

module.exports = { createTicket, getTickets, updateTicketStatus, assignTicket };
